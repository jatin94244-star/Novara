export class AIError extends Error {
  constructor(code, message, status = 500) {
    super(message);
    this.name = "AIError";
    this.code = code;
    this.status = status;
  }
}

export function errorResponse(code, message) {
  return {
    ok: false,
    code,
    error: message,
  };
}