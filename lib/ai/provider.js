import { AIError } from "./errors.js";

const DEFAULT_MODEL = "@cf/meta/llama-3.1-8b-fast-v2";
const TIMEOUT_MS = 24_000;
const FIRST_ATTEMPT_TIMEOUT_MS = 15_000;
const MAX_RESPONSE_BYTES = 256 * 1024;

// Read env lazily so load order (dotenv) never matters.
function config() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  const model = (process.env.CLOUDFLARE_AI_MODEL || DEFAULT_MODEL).trim();

  if (!accountId || !apiToken) {
    throw new AIError("UPSTREAM", "AI provider is not configured.", 500);
  }
  // Prevent URL/path/header injection through misconfigured env values.
  if (
    !/^[a-f0-9]{32}$/i.test(accountId) ||
    !/^@cf\/[\w.\-/]+$/.test(model) ||
    /[\u0000-\u001f\u007f]/.test(apiToken)
  ) {
    throw new AIError("UPSTREAM", "AI provider is misconfigured.", 500);
  }
  return { accountId, apiToken, model };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runSingleCloudflareCall(endpoint, apiToken, bodyPayload, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" },
      body: JSON.stringify(bodyPayload),
    });
  } catch (err) {
    const error = new AIError("UPSTREAM", "AI provider request failed.", 502);
    error.retryable = err?.name !== "AbortError";
    throw error;
  } finally {
    clearTimeout(timer);
  }

  let data;
  try {
    if (typeof response.text === "function") {
      const text = await response.text();
      if (Buffer.byteLength(text, "utf8") > MAX_RESPONSE_BYTES) {
        throw new Error("Upstream payload exceeded limit.");
      }
      data = JSON.parse(text);
    } else {
      data = await response.json();
    }
  } catch {
    throw new AIError("UPSTREAM", "AI provider returned an invalid response.", 502);
  }

  if (!response.ok || data?.success === false) {
    // Log details server-side only; never send provider errors to the browser.
    console.error("Cloudflare error:", response.status, data?.errors?.[0]?.message);
    const error = new AIError("UPSTREAM", "AI provider request failed.", 502);
    error.httpStatus = response.status;
    error.retryable = response.status >= 500;
    throw error;
  }

  return data;
}

export async function callCloudflareAI(
  messages,
  { maxTokens = 950, temperature = 0.5, jsonMode = true } = {}
) {
  const { accountId, apiToken, model } = config();
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
  const safeMaxTokens =
    typeof maxTokens === "number" && Number.isFinite(maxTokens)
      ? Math.min(1400, Math.max(200, Math.round(maxTokens)))
      : 950;
  const safeTemp =
    typeof temperature === "number" && Number.isFinite(temperature)
      ? Math.min(1, Math.max(0, temperature))
      : 0.5;

  let bodyPayload = {
    messages,
    max_tokens: safeMaxTokens,
    temperature: safeTemp,
    ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
  };

  const deadline = Date.now() + TIMEOUT_MS;
  let data;
  try {
    data = await runSingleCloudflareCall(endpoint, apiToken, bodyPayload, FIRST_ATTEMPT_TIMEOUT_MS);
  } catch (err) {
    const remainingMs = deadline - Date.now();
    // Retry once without response_format if a custom model rejects json_object schema (400),
    // or retry once briefly on transient network / 5xx errors within bounded budget.
    if (jsonMode && err?.httpStatus === 400 && remainingMs > 2000) {
      const { response_format: _unused, ...fallbackPayload } = bodyPayload;
      data = await runSingleCloudflareCall(endpoint, apiToken, fallbackPayload, remainingMs);
    } else if (err?.retryable && remainingMs > 3000) {
      await sleep(250);
      data = await runSingleCloudflareCall(endpoint, apiToken, bodyPayload, Math.max(3000, deadline - Date.now()));
    } else {
      throw err;
    }
  }

  return { data, model, provider: "cloudflare" };
}
