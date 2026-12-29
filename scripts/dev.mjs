import net from "node:net";
import { spawn } from "node:child_process";

const API_HOST = process.env.HOST || "127.0.0.1";
const API_PORT = Number(process.env.PORT) || 3001;

function isPortInUse(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(600);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(false);
    });
  });
}

if (await isPortInUse(API_HOST, API_PORT)) {
  console.error(
    `[novara-dev] Port ${API_HOST}:${API_PORT} is already in use by an existing process. Stop the older server before running "npm run dev" so frontend requests never hit stale backend code.`
  );
  process.exit(1);
}

const api = spawn(
  process.execPath,
  ["--watch-path=server.js", "--watch-path=api", "--watch-path=lib", "server.js"],
  {
    stdio: "inherit",
    env: process.env,
  }
);

const vite = spawn(process.execPath, ["./node_modules/vite/bin/vite.js"], {
  stdio: "inherit",
  env: process.env,
});

let shuttingDown = false;
function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  if (!api.killed) api.kill("SIGTERM");
  if (!vite.killed) vite.kill("SIGTERM");
  setTimeout(() => {
    if (!api.killed) api.kill("SIGKILL");
    if (!vite.killed) vite.kill("SIGKILL");
    process.exit(code);
  }, 400).unref();
}

process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));

api.on("exit", (code) => {
  if (!shuttingDown) {
    console.error(`[novara-dev] API server exited (code ${code ?? 0}). Stopping Vite...`);
    shutdown(code ?? 1);
  }
});

vite.on("exit", (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0);
  }
});
