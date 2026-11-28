import { SiError } from "./normalize";

/** Extrae el objeto JSON de la respuesta de la Super Intelligence. */
export function parseJsonReply<T extends Record<string, unknown>>(text: string): T {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new SiError();
  try {
    const value: unknown = JSON.parse(text.slice(start, end + 1));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new SiError();
    return value as T;
  } catch {
    throw new SiError();
  }
}
