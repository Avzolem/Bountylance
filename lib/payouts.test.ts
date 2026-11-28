import { describe, expect, test } from "vitest";
import { complianceOf, computePayouts } from "./payouts";

const sub = (id: string, views: number, orders: number, approved = true) => ({ id, views, orders, approved });
const byId = (list: ReturnType<typeof computePayouts>, id: string) => list.find((p) => p.id === id)!;

describe("computePayouts", () => {
  test("reparte 70 % por vistas y 30 % por pedidos", () => {
    const r = computePayouts(1000, [sub("A", 3000, 1), sub("B", 1000, 3)]);
    expect(byId(r, "A")).toEqual({ id: "A", byViews: 525, byOrders: 75, total: 600 });
    expect(byId(r, "B")).toEqual({ id: "B", byViews: 175, byOrders: 225, total: 400 });
  });

  test("sin pedidos reparte el 100 % por vistas", () => {
    const r = computePayouts(1000, [sub("A", 3000, 0), sub("B", 1000, 0)]);
    expect(byId(r, "A").total).toBe(750);
    expect(byId(r, "B").total).toBe(250);
    expect(byId(r, "A").byOrders).toBe(0);
  });

  test("los no aprobados reciben 0 y no cuentan en los totales", () => {
    const r = computePayouts(1000, [sub("A", 1000, 0), sub("X", 9000, 5, false)]);
    expect(byId(r, "X")).toEqual({ id: "X", byViews: 0, byOrders: 0, total: 0 });
    expect(byId(r, "A").total).toBe(1000);
  });

  test("lista vacía devuelve lista vacía", () => {
    expect(computePayouts(1000, [])).toEqual([]);
  });

  test("cero vistas totales deja todo en 0 sin NaN", () => {
    const r = computePayouts(1000, [sub("A", 0, 0), sub("B", 0, 0)]);
    expect(r.map((p) => p.total)).toEqual([0, 0]);
  });

  test("con pedidos pero cero vistas solo se reparte la parte de pedidos", () => {
    const r = computePayouts(1000, [sub("A", 0, 2), sub("B", 0, 0)]);
    expect(byId(r, "A")).toEqual({ id: "A", byViews: 0, byOrders: 300, total: 300 });
  });

  test("la suma nunca supera el presupuesto", () => {
    const r = computePayouts(100, [sub("A", 1, 1), sub("B", 1, 1), sub("C", 1, 1)]);
    const sum = r.reduce((s, p) => s + p.total, 0);
    expect(sum).toBeLessThanOrEqual(100);
    expect(byId(r, "A").byViews).toBe(23.33);
  });

  test("presupuesto negativo o inválido se trata como 0", () => {
    expect(computePayouts(-50, [sub("A", 10, 0)])[0].total).toBe(0);
    expect(computePayouts(Number.NaN, [sub("A", 10, 0)])[0].total).toBe(0);
  });
});

describe("reparto según cumplimiento de reglas", () => {
  test("las vistas cuentan multiplicadas por el cumplimiento", () => {
    const r = computePayouts(1000, [
      { id: "A", views: 4977, orders: 0, approved: true, compliance: 1 },
      { id: "M", views: 8445, orders: 0, approved: true, compliance: 0.5 },
    ]);
    expect(byId(r, "A").total).toBeGreaterThan(byId(r, "M").total);
    expect(byId(r, "A").total).toBe(541);
  });

  test("cumplimiento 0 cobra 0 aunque tenga vistas y pedidos", () => {
    const r = computePayouts(1000, [
      { id: "A", views: 100, orders: 1, approved: true, compliance: 1 },
      { id: "X", views: 9000, orders: 5, approved: true, compliance: 0 },
    ]);
    expect(byId(r, "X").total).toBe(0);
    expect(byId(r, "A").total).toBe(1000);
  });

  test("sin cumplimiento indicado cuenta como completo", () => {
    const r = computePayouts(1000, [sub("A", 3000, 0), sub("B", 1000, 0)]);
    expect(byId(r, "A").total).toBe(750);
  });
});

describe("complianceOf", () => {
  const check = (status: "cumple" | "no_cumple" | "no_verificable") => ({ rule: "r", status, evidence: "" });

  test("todas cumplidas valen 1", () => {
    expect(complianceOf([check("cumple"), check("cumple")])).toBe(1);
  });

  test("las no verificables valen la mitad", () => {
    expect(complianceOf([check("no_verificable"), check("no_verificable")])).toBe(0.5);
    expect(complianceOf([check("cumple"), check("no_verificable")])).toBe(0.75);
  });

  test("una regla incumplida deja el clip en 0", () => {
    expect(complianceOf([check("cumple"), check("no_cumple"), check("cumple")])).toBe(0);
  });

  test("sin verificaciones cuenta como completo", () => {
    expect(complianceOf([])).toBe(1);
    expect(complianceOf(undefined)).toBe(1);
  });
});
