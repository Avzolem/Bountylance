const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const mxnCents = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const compact = new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("es-MX");

export const money = (n: number) => (Number.isInteger(n) ? mxn.format(n) : mxnCents.format(n));
export const views = (n: number) => (n >= 10000 ? compact.format(n) : full.format(n));
export const count = (n: number) => full.format(n);

export function timeLeft(closesAt: string, now = Date.now()): string {
  const ms = new Date(closesAt).getTime() - now;
  if (ms <= 0) return "Cerró";
  const hours = Math.floor(ms / 3600000);
  if (hours < 1) return "Cierra en menos de 1 hora";
  if (hours < 24) return `Cierra en ${hours} h`;
  const days = Math.ceil(hours / 24);
  return `Cierra en ${days} ${days === 1 ? "día" : "días"}`;
}

export async function api<T>(path: string, body?: unknown, method?: string): Promise<T> {
  const res = await fetch(path, {
    method: method ?? (body === undefined ? "GET" : "POST"),
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // respuesta sin JSON
  }
  if (!res.ok) {
    const message = (data as { error?: string } | null)?.error;
    throw new Error(message || "No se pudo completar la acción. Intenta de nuevo.");
  }
  return data as T;
}
