import Link from "next/link";
import { money, timeLeft, views } from "@/lib/format";
import type { CampaignSummary } from "@/lib/store";

/** Cartel de "se buscan clips": la recompensa al frente, como en un bounty. */
export default function CampaignCard({ campaign, href, cta }: { campaign: CampaignSummary; href: string; cta: string }) {
  const c = campaign;
  return (
    <article className="ticket flex flex-col overflow-hidden">
      <div className={`flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-2 ${c.open ? "bg-sun" : "bg-lila-deep"}`}>
        <span className="flex items-center gap-2 font-display text-sm font-extrabold">
          <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
            <path d="M2 1v10l9-5-9-5Z" fill="currentColor" />
          </svg>
          {c.open ? "Se buscan clips" : "Bounty cerrado"}
        </span>
        <span className="text-sm font-semibold">{c.open ? timeLeft(c.closesAt) : "Reparto final"}</span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-sm font-semibold text-ink-soft">{c.business}</p>
        <h3 className="text-2xl font-bold">{c.title}</h3>
        <p className="line-clamp-3 text-ink-soft">{c.brief}</p>
        <p className="mt-auto flex flex-wrap gap-2 pt-2">
          <span className="chip">Shorts</span>
          <span className="chip">TikTok</span>
        </p>
      </div>

      <div className="ticket-stub flex items-end justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-semibold text-ink-soft">Recompensa</p>
          <p className="money text-4xl">{money(c.budget)}</p>
          <p className="num mt-1 text-sm text-ink-soft">
            {c.submissions} {c.submissions === 1 ? "clip" : "clips"}
            {c.views > 0 ? `, ${views(c.views)} vistas` : ""}
          </p>
        </div>
        <Link href={href} className="btn btn-ink btn-small">
          {cta}
        </Link>
      </div>
    </article>
  );
}
