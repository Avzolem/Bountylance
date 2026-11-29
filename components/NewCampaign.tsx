"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import SignInFirst from "@/components/SignInFirst";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, money } from "@/lib/format";
import { saveSession, useSession } from "@/lib/session";
import type { Campaign, CampaignDraft } from "@/lib/types";

type Form = {
  title: string;
  brief: string;
  hooks: string[];
  rules: string;
  budget: string;
  days: string;
};

const EMPTY: Form = {
  title: "",
  brief: "",
  hooks: ["", "", ""],
  rules: "",
  budget: "1500",
  days: "7",
};

const toForm = (d: CampaignDraft): Form => ({
  title: d.title,
  brief: d.brief,
  hooks: [0, 1, 2].map((i) => d.hooks[i] ?? ""),
  rules: d.rules.join("\n"),
  budget: String(d.budget),
  days: String(d.days),
});

export default function NewCampaign() {
  const router = useRouter();
  const from = useSearchParams().get("desde");
  const session = useSession();
  const { isSignedIn } = useUser();
  const [business, setBusiness] = useState("");
  const [product, setProduct] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [fromSi, setFromSi] = useState(false);
  const [busy, setBusy] = useState<"" | "draft" | "next" | "publish">("");
  const [error, setError] = useState("");
  const started = useRef(false);

  const prefilled = useRef(false);

  useEffect(() => {
    if (!session.ready || prefilled.current) return;
    prefilled.current = true;
    if (session.name) setBusiness((b) => b || session.name);
  }, [session.ready, session.name]);

  useEffect(() => {
    if (!from || started.current) return;
    started.current = true;
    setBusy("next");
    api<{ draft: CampaignDraft; product: string; business: string }>(
      `/api/campaigns/${from}/next`,
      {},
    )
      .then((r) => {
        setProduct(r.product);
        setBusiness(r.business);
        setForm(toForm(r.draft));
        setFromSi(true);
      })
      .catch(async (e: Error) => {
        // Sin propuesta de la SI, se deja el formulario listo para llenarlo a mano.
        setError(`${e.message} Puedes llenar la campaña a mano aquí abajo.`);
        try {
          const d = await api<{
            campaign: { product: string; business: string };
          }>(`/api/campaigns/${from}`);
          setProduct(d.campaign.product);
          setBusiness(d.campaign.business);
        } catch {
          // Se conserva el nombre de la sesión.
        }
        setForm(EMPTY);
      })
      .finally(() => setBusy(""));
  }, [from]);

  const draft = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("draft");
    setError("");
    try {
      setForm(
        toForm(await api<CampaignDraft>("/api/campaigns/draft", { product })),
      );
      setFromSi(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy("");
    }
  };

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setBusy("publish");
    setError("");
    try {
      const created = await api<Campaign>("/api/campaigns", {
        business,
        product,
        draft: {
          title: form.title,
          brief: form.brief,
          hooks: form.hooks,
          rules: form.rules.split("\n"),
          budget: Number(form.budget),
          days: Number(form.days),
        },
      });
      saveSession("negocio", business);
      router.push(`/negocio/${created._id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy("");
    }
  };

  const set = (patch: Partial<Form>) =>
    setForm((f) => (f ? { ...f, ...patch } : f));

  return (
    <div className="mx-auto max-w-3xl space-y-8 pt-6">
      <div>
        <Link
          href="/negocio"
          className="text-sm font-semibold underline underline-offset-4"
        >
          Mis campañas
        </Link>
        <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">
          {from ? "Tu campaña de la próxima semana" : "Nueva campaña"}
        </h1>
      </div>

      {busy === "next" && (
        <p
          className="sticker flex items-center gap-3 p-6 text-lg font-semibold"
          role="status"
        >
          <span className="spinner" aria-hidden /> La SI está revisando los
          resultados de la semana pasada
        </p>
      )}

      {!from && (
        <form onSubmit={draft} className="sticker space-y-4 p-5 sm:p-7">
          <div>
            <label className="label" htmlFor="business">
              Nombre de tu negocio
            </label>
            <input
              id="business"
              className="field"
              value={business}
              maxLength={80}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="Salsas Doña Mary"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="product">
              ¿Qué vendes?
            </label>
            <textarea
              id="product"
              className="field min-h-32"
              value={product}
              maxLength={2000}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Vendo galletas de avena sin azúcar hechas en casa en Monterrey. Caja de 12 a $150, pedidos por WhatsApp, entrego los sábados."
              required
            />
            <p className="mt-1 text-sm text-ink-soft">
              Incluye producto, precio, a quién le vendes y cómo te piden.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isSignedIn ? (
              <SignInFirst
                label="Inicia sesión para armar tu campaña"
                className="btn btn-pink"
              />
            ) : (
              <button className="btn btn-pink" disabled={!!busy}>
                {busy === "draft" ? (
                  <>
                    <span className="spinner" aria-hidden /> La SI está armando
                    tu campaña
                  </>
                ) : form ? (
                  "Volver a armar con SI"
                ) : (
                  "Armar campaña con SI"
                )}
              </button>
            )}
            {!form && (
              <button
                type="button"
                className="text-sm font-semibold underline underline-offset-4"
                onClick={() => setForm(EMPTY)}
              >
                Prefiero llenarla a mano
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <p
          className="sticker-flat border-pink p-4 font-semibold text-pink"
          role="alert"
        >
          {error}
        </p>
      )}

      {form && (
        <form onSubmit={publish} className="ticket">
          <div className="space-y-4 p-5 sm:p-7">
            {fromSi && (
              <p className="chip bg-sun">
                Propuesta de la Super Intelligence. Cambia lo que quieras.
              </p>
            )}
            <div>
              <label className="label" htmlFor="title">
                Título del reto
              </label>
              <input
                id="title"
                className="field font-display text-xl font-bold"
                value={form.title}
                maxLength={80}
                onChange={(e) => set({ title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="brief">
                Brief para los creadores
              </label>
              <textarea
                id="brief"
                className="field min-h-28"
                value={form.brief}
                maxLength={1200}
                onChange={(e) => set({ brief: e.target.value })}
                required
              />
            </div>
            <fieldset>
              <legend className="label">Ideas para abrir el clip</legend>
              <div className="space-y-2">
                {form.hooks.map((h, i) => (
                  <input
                    key={i}
                    className="field"
                    aria-label={`Idea ${i + 1}`}
                    value={h}
                    maxLength={140}
                    onChange={(e) =>
                      set({
                        hooks: form.hooks.map((x, j) =>
                          j === i ? e.target.value : x,
                        ),
                      })
                    }
                  />
                ))}
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="rules">
                Reglas, una por línea
              </label>
              <textarea
                id="rules"
                className="field min-h-28"
                value={form.rules}
                onChange={(e) => set({ rules: e.target.value })}
              />
            </div>
          </div>

          <div className="ticket-stub grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-7">
            <div>
              <label className="label" htmlFor="budget">
                Bounty en pesos
              </label>
              <input
                id="budget"
                className="field money text-2xl"
                type="number"
                min={100}
                max={100000}
                step={50}
                value={form.budget}
                onChange={(e) => set({ budget: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="days">
                Días que dura
              </label>
              <input
                id="days"
                className="field money text-2xl"
                type="number"
                min={1}
                max={30}
                value={form.days}
                onChange={(e) => set({ days: e.target.value })}
                required
              />
            </div>
            <button className="btn btn-ink" disabled={!!busy}>
              {busy === "publish" ? (
                <>
                  <span className="spinner" aria-hidden /> Publicando
                </>
              ) : (
                `Publicar bounty de ${money(Number(form.budget) || 0)}`
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
