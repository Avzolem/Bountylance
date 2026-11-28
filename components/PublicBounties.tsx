"use client";

import { useEffect, useState } from "react";
import CampaignCard from "@/components/CampaignCard";
import { api, money } from "@/lib/format";
import type { CampaignSummary } from "@/lib/store";

/** Todos los bounties publicados, sin necesidad de entrar: abiertos primero, luego los cerrados. */
export default function PublicBounties() {
  const [items, setItems] = useState<CampaignSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<CampaignSummary[]>("/api/campaigns")
      .then((list) => setItems([...list].sort((a, b) => Number(b.open) - Number(a.open))))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <p className="sticker-flat mt-8 p-5 font-semibold" role="alert">
        No pudimos cargar los bounties. {error}
      </p>
    );
  }

  if (!items) {
    return (
      <p className="mt-8 flex items-center gap-2 text-ink-soft" role="status">
        <span className="spinner" aria-hidden /> Cargando bounties
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="sticker mt-8 p-6">
        <p className="text-lg font-semibold">Todavía no hay bounties publicados.</p>
      </div>
    );
  }

  const open = items.filter((c) => c.open);
  const total = open.reduce((sum, c) => sum + c.budget, 0);

  return (
    <>
      <p className="mt-4 text-ink-soft">
        {open.length} {open.length === 1 ? "bounty abierto" : "bounties abiertos"} con{" "}
        <strong className="text-ink">{money(total)}</strong> en recompensas.
      </p>
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <CampaignCard
            key={c._id}
            campaign={c}
            href={`/creador/${c._id}`}
            cta={c.open ? "Ver bounty" : "Ver resultados"}
          />
        ))}
      </div>
    </>
  );
}
