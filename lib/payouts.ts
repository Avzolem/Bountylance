import type { RuleCheck } from "./types";

export type PayoutInput = {
  id: string;
  views: number;
  orders: number;
  approved: boolean;
  /** Qué tanto cumple las reglas de la campaña, de 0 a 1. Sin indicar cuenta como 1. */
  compliance?: number;
};
export type Payout = { id: string; byViews: number; byOrders: number; total: number };

export const VIEWS_SHARE = 0.7;
export const ORDERS_SHARE = 0.3;

const floor2 = (n: number) => Math.floor(n * 100 + 1e-6) / 100;
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const factor = (c: number | undefined) => (c === undefined ? 1 : Math.min(1, clean(c)));

/**
 * Cumplimiento de un clip según la verificación del agente: una regla incumplida lo deja en 0;
 * si no, cada regla cumplida vale 1 y cada una que no se pudo verificar vale 0.5.
 */
export function complianceOf(checks: Pick<RuleCheck, "status">[] | undefined): number {
  if (!checks || checks.length === 0) return 1;
  if (checks.some((c) => c.status === "no_cumple")) return 0;
  return checks.reduce((sum, c) => sum + (c.status === "cumple" ? 1 : 0.5), 0) / checks.length;
}

/**
 * Reparte el presupuesto: 70 % por vistas y 30 % por pedidos; sin pedidos, 100 % por vistas.
 * Las vistas y los pedidos de cada clip cuentan multiplicados por su cumplimiento de las reglas.
 */
export function computePayouts(budget: number, subs: PayoutInput[]): Payout[] {
  const total = clean(budget);
  const weighted = subs.map((s) => {
    const f = s.approved ? factor(s.compliance) : 0;
    return { id: s.id, views: clean(s.views) * f, orders: clean(s.orders) * f };
  });
  const totalViews = weighted.reduce((sum, s) => sum + s.views, 0);
  const totalOrders = weighted.reduce((sum, s) => sum + s.orders, 0);
  const viewsPool = totalOrders > 0 ? total * VIEWS_SHARE : total;
  const ordersPool = totalOrders > 0 ? total * ORDERS_SHARE : 0;

  return weighted.map((s) => {
    const byViews = totalViews > 0 ? floor2((viewsPool * s.views) / totalViews) : 0;
    const byOrders = totalOrders > 0 ? floor2((ordersPool * s.orders) / totalOrders) : 0;
    return { id: s.id, byViews, byOrders, total: Math.round((byViews + byOrders) * 100) / 100 };
  });
}
