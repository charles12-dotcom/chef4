// Structured JSON logs: Vercel, Cloud Run and Cloud Logging all understand `severity`.
type Severity = "DEBUG" | "INFO" | "WARNING" | "ERROR";
const SECRET = /pass|token|secret|authorization|cookie|pin|key/i;

export function log(severity: Severity, message: string, fields: Record<string, unknown> = {}) {
  const safe = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, SECRET.test(k) ? "[redacted]" : v]));
  const line = JSON.stringify({ severity, message, time: new Date().toISOString(), ...safe });
  (severity === "ERROR" ? console.error : console.log)(line);
}

export const errFields = (e: unknown) =>
  e instanceof Error ? { error: e.message, stack: e.stack } : { error: String(e) };
