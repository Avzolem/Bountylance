export type PayoutInput = { id: string; views: number; orders: number; approved: boolean };
export type Payout = { id: string; byViews: number; byOrders: number; total: number };

export const VIEWS_SHARE = 0.7;
export const ORDERS_SHARE = 0.3;

const floor2 = (n: number) => Math.floor(n * 100 + 1e-6) / 100;
const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Reparte el presupuesto: 70 % por vistas y 30 % por pedidos; sin pedidos, 100 % por vistas. */
export function computePayouts(budget: number, subs: PayoutInput[]): Payout[] {
  const total = clean(budget);
  const eligible = subs.filter((s) => s.approved);
  const totalViews = eligible.reduce((sum, s) => sum + clean(s.views), 0);
  const totalOrders = eligible.reduce((sum, s) => sum + clean(s.orders), 0);
  const viewsPool = totalOrders > 0 ? total * VIEWS_SHARE : total;
  const ordersPool = totalOrders > 0 ? total * ORDERS_SHARE : 0;

  return subs.map((s) => {
    if (!s.approved) return { id: s.id, byViews: 0, byOrders: 0, total: 0 };
    const byViews = totalViews > 0 ? floor2((viewsPool * clean(s.views)) / totalViews) : 0;
    const byOrders = totalOrders > 0 ? floor2((ordersPool * clean(s.orders)) / totalOrders) : 0;
    return { id: s.id, byViews, byOrders, total: Math.round((byViews + byOrders) * 100) / 100 };
  });
}
