"use client";

import { useEffect, useState } from "react";
import { computePayouts } from "@/lib/payouts";
import { money, views } from "@/lib/format";

const BUDGET = 3000;
const START = [
  { id: "a", handle: "@ana.cocina", platform: "TikTok", bg: "linear-gradient(160deg,#ff2e7e,#ff7ab0)", ink: "#fff", views: 18400, orders: 6, pace: 420, tilt: "-rotate-3", lift: "translate-y-6", played: 62 },
  { id: "b", handle: "@luis.antojos", platform: "Shorts", bg: "linear-gradient(160deg,#3d5afe,#7d92ff)", ink: "#fff", views: 9200, orders: 9, pace: 690, tilt: "rotate-1", lift: "-translate-y-2", played: 38 },
  { id: "c", handle: "@mafer.foodie", platform: "TikTok", bg: "linear-gradient(160deg,#ffd60a,#ffe873)", ink: "#1b1033", views: 4100, orders: 2, pace: 240, tilt: "rotate-3", lift: "translate-y-10", played: 81 },
];

/** Esquinas de visor de cámara. */
function Corners({ color }: { color: string }) {
  const base = "absolute h-4 w-4";
  const style = { borderColor: color };
  return (
    <span aria-hidden>
      <span className={`${base} left-2 top-2 rounded-tl-md border-l-[3px] border-t-[3px]`} style={style} />
      <span className={`${base} right-2 top-2 rounded-tr-md border-r-[3px] border-t-[3px]`} style={style} />
      <span className={`${base} bottom-2 left-2 rounded-bl-md border-b-[3px] border-l-[3px]`} style={style} />
      <span className={`${base} bottom-2 right-2 rounded-br-md border-b-[3px] border-r-[3px]`} style={style} />
    </span>
  );
}

/** Ejemplo animado de la portada: tres clips y lo que cobra cada uno, con el cálculo real de reparto. */
export default function ClipStack() {
  const [rows, setRows] = useState(START);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      setRows((prev) =>
        prev.map((r) => ({
          ...r,
          views: r.views + Math.round(r.pace * (0.4 + Math.random())),
          orders: r.orders + (Math.random() < (r.id === "b" ? 0.35 : 0.12) ? 1 : 0),
        })),
      );
    }, 1600);
    return () => clearInterval(timer);
  }, []);

  const payouts = computePayouts(
    BUDGET,
    rows.map((r) => ({ id: r.id, views: r.views, orders: r.orders, approved: true })),
  );

  return (
    <figure aria-label="Ejemplo: tres clips compiten por un bounty de 3,000 pesos">
      <div className="flex items-start justify-center gap-3 px-2 pb-10 pt-6 sm:gap-4">
        {rows.map((r) => {
          const pay = payouts.find((p) => p.id === r.id)!.total;
          return (
            <div key={r.id} className={`relative w-1/3 max-w-[10.5rem] ${r.tilt} ${r.lift}`}>
              <div
                className="relative aspect-[9/16] overflow-hidden rounded-2xl border-2 border-ink shadow-[5px_5px_0_#1b1033]"
                style={{ background: r.bg, color: r.ink }}
              >
                <Corners color={r.ink} />
                <span className="absolute left-3 top-8 text-xs font-bold">{r.platform}</span>
                <svg viewBox="0 0 40 40" className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2" aria-hidden>
                  <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M16 12.5v15l12.5-7.5L16 12.5Z" fill="currentColor" />
                </svg>
                <div className="absolute inset-x-3 bottom-3">
                  <p className="truncate text-sm font-bold">{r.handle}</p>
                  <p className="num text-xs font-semibold opacity-90">
                    {views(r.views)} vistas
                    <br />
                    {r.orders} pedidos
                  </p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full" style={{ background: `${r.ink}55` }}>
                    <div className="h-full rounded-full" style={{ width: `${r.played}%`, background: r.ink }} />
                  </div>
                </div>
              </div>
              <span className="money absolute -right-2 -top-4 rotate-6 rounded-xl border-2 border-ink bg-white px-2.5 py-1 text-lg shadow-[3px_3px_0_#1b1033] sm:text-xl">
                {money(Math.round(pay))}
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="mx-auto max-w-md text-center text-sm text-ink-soft">
        Ejemplo: un bounty de {money(BUDGET)} repartido entre tres clips. 70 % por vistas y 30 % por pedidos con cupón.
      </figcaption>
    </figure>
  );
}
