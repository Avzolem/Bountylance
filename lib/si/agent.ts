import { callModel, type JsonSchema } from "./client";
import { SiError } from "./normalize";
import { parseJsonReply } from "./parse";

export type ContentBlock = {
  type: string;
  text?: string;
  id?: string;
  name?: string;
  input?: unknown;
  [key: string]: unknown;
};

export type ModelReply = { stop_reason?: string; content?: ContentBlock[] };

export type AgentTool = {
  name: string;
  description: string;
  /** Texto que se muestra a las personas cuando la SI usa esta herramienta. */
  label: string;
  run: () => Promise<string>;
};

type AgentOptions = {
  system: string;
  user: string;
  schema: JsonSchema;
  tools: AgentTool[];
  maxTurns?: number;
  call?: (body: Record<string, unknown>) => Promise<ModelReply>;
};

const NO_INPUT = { type: "object", properties: {}, additionalProperties: false };

/**
 * Agente de la Super Intelligence: el modelo decide qué herramientas usar,
 * recibe sus resultados y termina con una respuesta JSON.
 */
export async function runAgent(options: AgentOptions): Promise<{ output: Record<string, unknown>; steps: string[] }> {
  const { system, user, schema, tools, maxTurns = 3, call = callModel } = options;
  const messages: { role: "user" | "assistant"; content: unknown }[] = [{ role: "user", content: user }];
  const steps: string[] = [];
  const definitions = tools.map((t) => ({ name: t.name, description: t.description, input_schema: NO_INPUT }));

  for (let turn = 0; turn <= maxTurns; turn++) {
    const lastChance = turn === maxTurns;
    const reply = await call({
      system,
      messages,
      ...(definitions.length ? { tools: definitions } : {}),
      // En la última vuelta ya no puede pedir más lecturas: tiene que responder.
      ...(lastChance && definitions.length ? { tool_choice: { type: "none" } } : {}),
      output_config: { effort: "low", format: { type: "json_schema", schema } },
    });

    if (reply.stop_reason === "refusal") throw new SiError();
    const content = reply.content ?? [];
    const requests = content.filter((b) => b.type === "tool_use");

    if (reply.stop_reason !== "tool_use" || requests.length === 0 || lastChance) {
      const text = content
        .filter((b) => b.type === "text")
        .map((b) => b.text ?? "")
        .join("");
      return { output: parseJsonReply(text), steps };
    }

    // El turno del modelo se devuelve tal cual, y todos los resultados van en un solo mensaje.
    messages.push({ role: "assistant", content });
    const results = await Promise.all(
      requests.map(async (request) => {
        const tool = tools.find((t) => t.name === request.name);
        if (!tool) {
          return { type: "tool_result", tool_use_id: request.id, content: "Herramienta no disponible.", is_error: true };
        }
        try {
          const result = await tool.run();
          if (!steps.includes(tool.label)) steps.push(tool.label);
          return { type: "tool_result", tool_use_id: request.id, content: result };
        } catch {
          return { type: "tool_result", tool_use_id: request.id, content: "No se pudo leer en este momento.", is_error: true };
        }
      }),
    );
    messages.push({ role: "user", content: results });
  }
  throw new SiError();
}
