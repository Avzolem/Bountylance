import { SiError } from "./normalize";
import { parseJsonReply } from "./parse";

const ENDPOINT = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-opus-5-5";

export type JsonSchema = {
  type: "object";
  properties: Record<string, unknown>;
  required: string[];
  additionalProperties: false;
};

type Reply = { stop_reason?: string; content?: { type: string; text?: string; [key: string]: unknown }[] };

/** Una llamada a Claude por HTTP. `body` lleva system, messages y lo demás; aquí se agregan modelo y límites. */
export async function callModel(body: Record<string, unknown>): Promise<Reply> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error("SI: falta ANTHROPIC_API_KEY");
    throw new SiError();
  }

  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: MODEL, max_tokens: 4000, ...body }),
      cache: "no-store",
      // Debe caber, junto con la lectura de vistas, en los 60 s que dura una ruta.
      signal: AbortSignal.timeout(22_000),
    });
  } catch (error) {
    console.error("SI: sin respuesta", error);
    throw new SiError();
  }

  if (res.status === 429 || res.status === 529) {
    throw new SiError("La Super Intelligence está saturada. Intenta de nuevo en un minuto.");
  }
  if (!res.ok) {
    console.error(`SI: error ${res.status}`, (await res.text().catch(() => "")).slice(0, 500));
    throw new SiError();
  }
  return (await res.json()) as Reply;
}

/** Pide a la Super Intelligence una respuesta JSON con la forma del esquema dado. */
export async function askSi<T extends Record<string, unknown>>(
  schema: JsonSchema,
  system: string,
  user: string,
): Promise<T> {
  const data = await callModel({
    system,
    messages: [{ role: "user", content: user }],
    output_config: { effort: "low", format: { type: "json_schema", schema } },
  });
  if (data.stop_reason === "refusal") throw new SiError();
  const text = (data.content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text ?? "")
    .join("");
  return parseJsonReply<T>(text);
}
