import { validateRequest } from "../lib/ai/contracts.js";
import { callCloudflareAI } from "../lib/ai/provider.js";
import { buildMessages } from "../lib/ai/prompts.js";
import { normalizeResponse } from "../lib/ai/normalize.js";
import { AIError, errorResponse } from "../lib/ai/errors.js";
import { guard } from "../lib/security.js";

export default async function handler(req, res) {
  if (guard(req, res)) return;

  try {
    const request = validateRequest(req.body);
    const messages = buildMessages(request);
    let providerResult = await callCloudflareAI(messages);
    let data;

    try {
      data = normalizeResponse(providerResult.data, request.mode, request.message);
    } catch (parseErr) {
      if (!(parseErr instanceof AIError) || parseErr.code !== "PARSE") {
        throw parseErr;
      }
      // Graceful 1-shot JSON repair retry before rejecting as 502 PARSE.
      const repairMessages = [
        ...messages,
        {
          role: "system",
          content:
            "Previous output was invalid or incomplete JSON. Respond ONLY with a single raw JSON object matching the exact schema, starting with { and ending with }.",
        },
      ];
      providerResult = await callCloudflareAI(repairMessages, { temperature: 0.2 });
      data = normalizeResponse(providerResult.data, request.mode, request.message);
    }

    return res.status(200).json({
      ok: true,
      mode: request.mode,
      provider: providerResult.provider,
      model: providerResult.model,
      data,
    });
  } catch (error) {
    if (error instanceof AIError) {
      return res.status(error.status).json(errorResponse(error.code, error.message));
    }
    console.error("NOVARA /api/ai error:", error?.message || error);
    return res.status(500).json(errorResponse("UPSTREAM", "AI request failed."));
  }
}
