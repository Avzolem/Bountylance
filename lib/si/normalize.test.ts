import { describe, expect, test } from "vitest";
import { SiError, normalizeDraft, normalizeReview } from "./normalize";

const base = {
  title: "  Reto Salsa Macha  ",
  brief: "Muestra cómo usas la salsa en tu comida favorita.",
  hooks: ["Uno", "Dos", "Tres", "Cuatro"],
  rules: ["Menciona la marca", "  ", "Etiqueta a @salsa"],
  budget: 1500.6,
  days: 7,
};

describe("normalizeDraft", () => {
  test("recorta textos, deja 3 ganchos y quita reglas vacías", () => {
    const d = normalizeDraft(base);
    expect(d.title).toBe("Reto Salsa Macha");
    expect(d.hooks).toEqual(["Uno", "Dos", "Tres"]);
    expect(d.rules).toEqual(["Menciona la marca", "Etiqueta a @salsa"]);
  });

  test("presupuesto entero entre 100 y 100000 y duración entre 1 y 30 días", () => {
    expect(normalizeDraft(base).budget).toBe(1501);
    expect(normalizeDraft({ ...base, budget: 5, days: 0 })).toMatchObject({ budget: 100, days: 1 });
    expect(normalizeDraft({ ...base, budget: 9e9, days: 400 })).toMatchObject({ budget: 100000, days: 30 });
  });

  test("respuesta vacía o sin título ni brief lanza SiError", () => {
    expect(() => normalizeDraft(null)).toThrow(SiError);
    expect(() => normalizeDraft({ ...base, title: " ", brief: "" })).toThrow(SiError);
  });
});

describe("normalizeReview", () => {
  test("conserva la decisión y limita la razón a 140 caracteres", () => {
    const r = normalizeReview({ approved: true, reason: "x".repeat(300) });
    expect(r.approved).toBe(true);
    expect(r.reason).toHaveLength(140);
  });

  test("sin razón usa un texto por defecto según la decisión", () => {
    expect(normalizeReview({ approved: false, reason: "" }).reason).toBe("No cumple con el brief de la campaña.");
    expect(normalizeReview({ approved: true, reason: " " }).reason).toBe("Cumple con el brief de la campaña.");
  });

  test("respuesta vacía lanza SiError", () => {
    expect(() => normalizeReview(null)).toThrow(SiError);
  });
});
