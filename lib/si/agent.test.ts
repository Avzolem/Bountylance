import { describe, expect, test } from "vitest";
import { runAgent, type AgentTool, type ModelReply } from "./agent";
import { SiError, normalizeReview } from "./normalize";

const schema = { type: "object" as const, properties: {}, required: [], additionalProperties: false as const };

const tool = (name: string, run: AgentTool["run"]): AgentTool => ({
  name,
  description: name,
  label: `Leyó ${name}`,
  run,
});

const text = (t: string): ModelReply => ({ stop_reason: "end_turn", content: [{ type: "text", text: t }] });
const pide = (...names: string[]): ModelReply => ({
  stop_reason: "tool_use",
  content: names.map((name, i) => ({ type: "tool_use", id: `t${i}`, name, input: {} })),
});

describe("runAgent", () => {
  test("ejecuta las herramientas que pide el modelo y le devuelve los resultados", async () => {
    const bodies: Record<string, unknown>[] = [];
    const replies = [pide("transcripcion"), text('{"approved":true,"reason":"ok"}')];
    const result = await runAgent({
      system: "s",
      user: "u",
      schema,
      tools: [tool("transcripcion", async () => "hoy hago salsa macha")],
      call: async (body) => {
        bodies.push(structuredClone(body));
        return replies.shift()!;
      },
    });

    expect(result.output).toEqual({ approved: true, reason: "ok" });
    expect(result.steps).toEqual(["Leyó transcripcion"]);
    const second = bodies[1].messages as { role: string; content: { type: string; content?: string; tool_use_id?: string }[] }[];
    expect(second[1].role).toBe("assistant");
    expect(second[2].content[0]).toMatchObject({ type: "tool_result", tool_use_id: "t0", content: "hoy hago salsa macha" });
  });

  test("una herramienta que falla se reporta como error y el agente continúa", async () => {
    const bodies: Record<string, unknown>[] = [];
    const replies = [pide("transcripcion"), text('{"approved":false,"reason":"sin datos"}')];
    const result = await runAgent({
      system: "s",
      user: "u",
      schema,
      tools: [
        tool("transcripcion", async () => {
          throw new Error("bloqueo");
        }),
      ],
      call: async (body) => {
        bodies.push(structuredClone(body));
        return replies.shift()!;
      },
    });
    const second = bodies[1].messages as { content: { is_error?: boolean }[] }[];
    expect(second[2].content[0].is_error).toBe(true);
    expect(result.output.approved).toBe(false);
    expect(result.steps).toEqual([]);
  });

  test("al llegar al máximo de vueltas pide la respuesta final sin herramientas", async () => {
    const bodies: Record<string, unknown>[] = [];
    const result = await runAgent({
      system: "s",
      user: "u",
      schema,
      maxTurns: 2,
      tools: [tool("a", async () => "x")],
      call: async (body) => {
        bodies.push(structuredClone(body));
        return bodies.length <= 2 ? pide("a") : text('{"approved":true,"reason":"fin"}');
      },
    });
    expect(bodies).toHaveLength(3);
    expect(bodies[2].tool_choice).toEqual({ type: "none" });
    expect(result.output.reason).toBe("fin");
  });

  test("una herramienta desconocida no rompe el ciclo", async () => {
    const replies = [pide("inventada"), text('{"approved":true,"reason":"ok"}')];
    const result = await runAgent({ system: "s", user: "u", schema, tools: [], call: async () => replies.shift()! });
    expect(result.output.approved).toBe(true);
  });

  test("un rechazo del modelo lanza SiError", async () => {
    await expect(
      runAgent({ system: "s", user: "u", schema, tools: [], call: async () => ({ stop_reason: "refusal", content: [] }) }),
    ).rejects.toBeInstanceOf(SiError);
  });
});

describe("normalizeReview con verificaciones", () => {
  test("conserva hasta 6 verificaciones válidas y descarta estados desconocidos", () => {
    const r = normalizeReview({
      approved: true,
      reason: "ok",
      checks: [
        { rule: "Menciona la marca", status: "cumple", evidence: "«salsa macha Doña Mary»" },
        { rule: "Di tu cupón", status: "no_cumple", evidence: "" },
        { rule: "Otra", status: "raro", evidence: "x" },
        { rule: "", status: "cumple", evidence: "x" },
      ],
    });
    expect(r.checks).toEqual([
      { rule: "Menciona la marca", status: "cumple", evidence: "«salsa macha Doña Mary»" },
      { rule: "Di tu cupón", status: "no_cumple", evidence: "" },
      { rule: "Otra", status: "no_verificable", evidence: "x" },
    ]);
  });

  test("sin verificaciones devuelve lista vacía", () => {
    expect(normalizeReview({ approved: true, reason: "ok" }).checks).toEqual([]);
  });
});
