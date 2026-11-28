"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CampaignCard from "@/components/CampaignCard";
import { api } from "@/lib/format";
import { useSession, type Role } from "@/lib/session";
import type { CampaignSummary } from "@/lib/store";

export default function CampaignList({ role }: { role: Role }) {
  const session = useSession();
  const [items, setItems] = useState<CampaignSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session.ready) return;
    const query = role === "negocio" && session.name ? `?business=${encodeURIComponent(session.name)}` : "";
    let alive = true;
    api<CampaignSummary[]>(`/api/campaigns${query}`)
      .then((list) => alive && setItems(role === "creador" ? list.filter((c) => c.open) : list))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [role, session.ready, session.name]);

  if (session.ready && !session.name) {
    return (
      <div className="sticker mt-8 p-6">
        <p className="text-lg font-semibold">
          {role === "negocio" ? "Primero dinos cómo se llama tu negocio." : "Primero dinos tu nombre."}
        </p>
        <Link href="/#entrar" className="btn btn-pink mt-4">
          Entrar
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <p className="sticker-flat mt-8 p-5 font-semibold" role="alert">
        No pudimos cargar las campañas. {error}
      </p>
    );
  }

  if (!items) {
    return (
      <p className="mt-8 flex items-center gap-2 text-ink-soft" role="status">
        <span className="spinner" aria-hidden /> Cargando campañas
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="sticker mt-8 p-6">
        {role === "negocio" ? (
          <>
            <p className="text-lg font-semibold">Todavía no tienes campañas.</p>
            <p className="mt-1 text-ink-soft">Describe tu producto y la SI arma la primera en menos de un minuto.</p>
            <Link href="/negocio/nueva" className="btn btn-pink mt-4">
              Armar mi primera campaña
            </Link>
          </>
        ) : (
          <>
            <p className="text-lg font-semibold">No hay bounties abiertos ahora.</p>
            <p className="mt-1 text-ink-soft">Vuelve pronto: los negocios publican campañas nuevas cada semana.</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((c) => (
        <CampaignCard
          key={c._id}
          campaign={c}
          href={`/${role}/${c._id}`}
          cta={role === "negocio" ? "Ver tablero" : c.open ? "Participar" : "Ver resultados"}
        />
      ))}
    </div>
  );
}
