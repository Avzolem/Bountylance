import { describe, expect, test } from "vitest";
import { makeCoupon } from "./coupon";
import { validateSubmission } from "./submit";
import type { Campaign, Submission } from "./types";

const campaign = (over: Partial<Campaign> = {}): Campaign => ({
  _id: "c1",
  business: "Salsas Doña Mary",
  product: "Salsa macha artesanal",
  title: "Reto Salsa Macha",
  brief: "Muestra la salsa.",
  hooks: [],
  rules: [],
  budget: 1000,
  closesAt: "2999-01-01T00:00:00.000Z",
  createdAt: "2026-11-28T00:00:00.000Z",
  status: "abierta",
  ...over,
});

const existing = (over: Partial<Submission> = {}) =>
  ({ platform: "youtube", videoId: "GGProxIvLkk", creator: "ana", review: "aprobado", ...over }) as Submission;

describe("makeCoupon", () => {
  test("tiene formato NOMBRE-XXXX en mayúsculas y sin acentos", () => {
    const c = makeCoupon("José Pérez", "abc");
    expect(c).toMatch(/^[A-Z]{2,8}-[A-Z0-9]{4}$/);
    expect(c.startsWith("JOSE-")).toBe(true);
  });

  test("es estable para el mismo creador y campaña", () => {
    expect(makeCoupon("Ana", "c1")).toBe(makeCoupon("Ana", "c1"));
  });

  test("cambia entre campañas", () => {
    expect(makeCoupon("Ana", "c1")).not.toBe(makeCoupon("Ana", "c2"));
  });

  test("nombre sin letras usa un prefijo genérico", () => {
    expect(makeCoupon("123 !!", "c1")).toMatch(/^CREADOR-[A-Z0-9]{4}$/);
  });
});

describe("validateSubmission", () => {
  const parsed = { platform: "youtube" as const, videoId: "GGProxIvLkk" };
  const now = new Date("2026-11-28T12:00:00.000Z");

  test("acepta un video nuevo en campaña abierta", () => {
    expect(() => validateSubmission(campaign(), [], parsed, "Ana", now)).not.toThrow();
  });

  test("campaña cerrada rechaza el envío", () => {
    expect(() => validateSubmission(campaign({ status: "cerrada" }), [], parsed, "Ana", now)).toThrow(
      "La campaña ya cerró",
    );
  });

  test("campaña con fecha de cierre vencida rechaza el envío", () => {
    expect(() =>
      validateSubmission(campaign({ closesAt: "2026-11-01T00:00:00.000Z" }), [], parsed, "Ana", now),
    ).toThrow("La campaña ya cerró");
  });

  test("el mismo video dos veces se rechaza", () => {
    expect(() => validateSubmission(campaign(), [existing()], parsed, "Luis", now)).toThrow("Ese video ya participa");
  });

  test("mismo id en otra plataforma no cuenta como duplicado", () => {
    expect(() =>
      validateSubmission(campaign(), [existing({ platform: "tiktok" })], parsed, "Ana", now),
    ).not.toThrow();
  });

  test("un video rechazado o pendiente se puede reenviar y devuelve el envío a revisar de nuevo", () => {
    const rechazado = existing({ review: "rechazado" });
    const pendiente = existing({ review: "pendiente" });
    expect(validateSubmission(campaign(), [rechazado], parsed, "Ana", now)).toBe(rechazado);
    expect(validateSubmission(campaign(), [pendiente], parsed, "Ana", now)).toBe(pendiente);
  });

  test("un video nuevo no devuelve envío previo", () => {
    expect(validateSubmission(campaign(), [], parsed, "Ana", now)).toBeNull();
  });

  test("creador sin nombre se rechaza", () => {
    expect(() => validateSubmission(campaign(), [], parsed, "  ", now)).toThrow("Escribe tu nombre");
  });
});
