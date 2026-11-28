import { describe, expect, test } from "vitest";
import { computePayouts } from "./payouts";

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
