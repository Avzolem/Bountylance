import { describe, expect, test } from "vitest";
import { SiError } from "./normalize";
import { parseJsonReply } from "./parse";

describe("parseJsonReply", () => {
  test("lee JSON limpio", () => {
    expect(parseJsonReply('{"approved":true,"reason":"ok"}')).toEqual({ approved: true, reason: "ok" });
  });

  test("lee JSON dentro de un bloque de código", () => {
    expect(parseJsonReply('```json\n{"title":"Reto"}\n```')).toEqual({ title: "Reto" });
  });

  test("lee JSON rodeado de texto", () => {
    expect(parseJsonReply('Aquí va:\n{"title":"Reto {1}"}\nListo.')).toEqual({ title: "Reto {1}" });
  });

  test("texto sin JSON lanza SiError", () => {
    expect(() => parseJsonReply("No puedo ayudar con eso.")).toThrow(SiError);
    expect(() => parseJsonReply("")).toThrow(SiError);
  });

  test("un arreglo o un valor suelto no cuenta como respuesta", () => {
    expect(() => parseJsonReply("[1,2]")).toThrow(SiError);
    expect(() => parseJsonReply("42")).toThrow(SiError);
  });
});
