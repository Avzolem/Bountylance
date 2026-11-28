import type { Campaign, CampaignDraft } from "../types";
import { askSi, type JsonSchema } from "./client";
import { normalizeDraft } from "./normalize";

const DraftSchema: JsonSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    brief: { type: "string" },
    hooks: { type: "array", items: { type: "string" } },
    rules: { type: "array", items: { type: "string" } },
    budget: { type: "number" },
    days: { type: "number" },
  },
  required: ["title", "brief", "hooks", "rules", "budget", "days"],
  additionalProperties: false,
};

const SYSTEM = `Eres la Super Intelligence de Bountylance, una plataforma mexicana donde las PyMEs publican bounties: ponen un presupuesto y creadores de contenido publican videos cortos (YouTube Shorts y TikTok) sobre su producto. El presupuesto se reparte entre los creadores según las vistas reales y los pedidos que genera cada uno con su cupón.

Tu trabajo es actuar como el equipo de ventas que el negocio no tiene y diseñar la campaña.

Escribe en español de México, directo y sin tecnicismos. Si necesitas nombrarte, di "Super Intelligence" o "SI"; no uses ningún otro nombre para la tecnología.

Devuelve:
- title: nombre corto y atractivo del reto, máximo 50 caracteres.
- brief: 2 o 3 frases para el creador: qué mostrar, a quién le habla y qué acción debe pedir al espectador (hacer un pedido con su cupón).
- hooks: exactamente 3 ideas de primera frase para abrir el video, cada una de máximo 80 caracteres.
- rules: de 3 a 4 reglas concretas y verificables (mencionar el nombre del producto, mostrarlo en cámara, decir el cupón, duración).
- budget: presupuesto sugerido en pesos mexicanos, realista para un negocio chico (entre 500 y 5000).
- days: duración sugerida en días (normalmente 7, porque las campañas son semanales).`;

export async function generateCampaign(productDescription: string): Promise<CampaignDraft> {
  const raw = await askSi(
    DraftSchema,
    SYSTEM,
    `Este es el negocio y su producto, descrito por el dueño:\n\n${productDescription}\n\nDiseña la campaña de esta semana.`,
  );
  return normalizeDraft(raw);
}

export async function generateNextCampaign(
  closed: Pick<Campaign, "product" | "title" | "brief" | "hooks" | "budget">,
  results: { title: string; views: number; orders: number }[],
): Promise<CampaignDraft> {
  const lines = results.length
    ? results.map((r, i) => `${i + 1}. "${r.title}" — ${r.views} vistas, ${r.orders} pedidos`).join("\n")
    : "No hubo videos aprobados.";
  const raw = await askSi(
    DraftSchema,
    SYSTEM,
    `Negocio y producto:\n${closed.product}\n\nLa campaña de la semana pasada fue "${closed.title}" con presupuesto de $${closed.budget} MXN.\nBrief: ${closed.brief}\nGanchos sugeridos: ${closed.hooks.join(" | ")}\n\nResultados por video:\n${lines}\n\nDiseña la campaña de la próxima semana. Repite lo que funcionó (los videos con más pedidos y vistas), cambia el ángulo para no cansar a la audiencia, y ajusta el presupuesto según los resultados. El título debe ser distinto al anterior.`,
  );
  return normalizeDraft(raw);
}
