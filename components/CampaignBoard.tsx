"use client";

/* eslint-disable @next/next/no-img-element */
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import SignInFirst from "@/components/SignInFirst";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, count, money, timeLeft, views } from "@/lib/format";
import { complianceOf } from "@/lib/payouts";
import { useSession, type Role } from "@/lib/session";
import type { CampaignDetail } from "@/lib/store";
import type { Submission } from "@/lib/types";

const PLATFORM = {
  youtube: { name: "YouTube Shorts", color: "#ff2e7e" },
  tiktok: { name: "TikTok", color: "#3d5afe" },
} as const;

const REVIEW = {
  aprobado: { label: "Aprobado por la SI", tone: "bg-mint text-white" },
  rechazado: { label: "No participa", tone: "bg-lila-deep" },
  pendiente: { label: "Revisión pendiente", tone: "bg-sun" },
} as const;

function Thumb({ sub }: { sub: Submission }) {
  const [broken, setBroken] = useState(false);
  const p = PLATFORM[sub.platform];
  return (
    <a
      href={sub.url}
      target="_blank"
      rel="noreferrer"
      className="relative block aspect-[9/16] w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink sm:w-20"
      style={{ background: p.color }}
      aria-label={`Abrir el clip de ${sub.creator} en ${p.name}`}
    >
      {sub.thumbnail && !broken ? (
        <img
          src={sub.thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span
          className="grid h-full w-full place-items-center font-display text-2xl font-extrabold text-white"
          aria-hidden
        >
          ▶
        </span>
      )}
      <span
        className="absolute left-1 top-1 h-2.5 w-2.5 rounded-tl border-l-2 border-t-2 border-white"
        aria-hidden
      />
      <span
        className="absolute right-1 top-1 h-2.5 w-2.5 rounded-tr border-r-2 border-t-2 border-white"
        aria-hidden
      />
      <span
        className="absolute inset-x-1.5 bottom-1.5 h-1 overflow-hidden rounded-full bg-white/40"
        aria-hidden
      >
        <span className="block h-full w-2/3 rounded-full bg-white" />
      </span>
    </a>
  );
}

const CHECK = {
  cumple: { mark: "✓", tone: "bg-mint text-white", label: "Cumple" },
  no_cumple: { mark: "✕", tone: "bg-pink text-white", label: "No cumple" },
  no_verificable: {
    mark: "?",
    tone: "bg-lila-deep",
    label: "No se puede verificar en el texto",
  },
} as const;

/** Qué leyó el agente de la SI y cómo quedó cada regla de la campaña. */
function Evidence({ sub }: { sub: Submission }) {
  const steps = sub.steps ?? [];
  const checks = sub.checks ?? [];
  if (steps.length === 0 && checks.length === 0) return null;
  return (
    <details
      className="mt-2 rounded-xl border-2 border-ink bg-lila px-3 py-2 text-sm"
      open={checks.length > 0}
    >
      <summary className="cursor-pointer font-semibold">
        Revisión del agente SI
        {steps.length > 0 ? `: ${steps.join(", ").toLowerCase()}` : ""}
      </summary>
      {checks.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {checks.map((c, i) => (
            <li key={i} className="flex items-start gap-2">
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-ink text-xs font-bold ${CHECK[c.status].tone}`}
                title={CHECK[c.status].label}
              >
                <span aria-hidden>{CHECK[c.status].mark}</span>
                <span className="sr-only">{CHECK[c.status].label}:</span>
              </span>
              <span>
                <span className="font-semibold">{c.rule}</span>
                {c.evidence && (
                  <span className="text-ink-soft"> {c.evidence}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

/** Cuánto cuenta el clip en el reparto según la verificación de reglas del agente. */
function ComplianceChip({ value }: { value: number }) {
  if (value === 0) {
    return (
      <span
        className="chip bg-pink text-white"
        title="El agente encontró una regla incumplida"
      >
        No cobra: incumple una regla
      </span>
    );
  }
  const pct = Math.round(value * 100);
  return (
    <span
      className={`chip num ${pct === 100 ? "bg-mint text-white" : "bg-sun"}`}
      title="Las vistas y los pedidos del clip cuentan multiplicados por este porcentaje"
    >
      Cuenta al {pct} %
    </span>
  );
}

export default function CampaignBoard({ role }: { role: Role }) {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const session = useSession();
  const { isSignedIn } = useUser();
  const [data, setData] = useState<CampaignDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState("");

  const busyRef = useRef(false);
  const loaded = useRef(false);

  const load = useCallback(async () => {
    try {
      setData(await api<CampaignDetail>(`/api/campaigns/${id}`));
      loaded.current = true;
      setLoadError("");
    } catch (e) {
      // Si el tablero ya estaba en pantalla, se conserva y solo se avisa.
      if (loaded.current)
        setNotice({
          kind: "error",
          text: "No pudimos actualizar el tablero. Recarga la página.",
        });
      else setLoadError((e as Error).message);
    }
  }, [id]);

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setNotice({
        kind: "error",
        text: `No se pudo copiar. Cópialo a mano: ${text}`,
      });
    }
  };

  useEffect(() => {
    load();
  }, [load]);

  const run = async (key: string, action: () => Promise<string | void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(key);
    setNotice(null);
    let result: { kind: "ok" | "error"; text: string } | null = null;
    try {
      const text = await action();
      if (text) result = { kind: "ok", text };
    } catch (e) {
      result = { kind: "error", text: (e as Error).message };
    }
    // Se recarga siempre: un video rechazado también debe aparecer en la lista.
    await load();
    if (result) setNotice(result);
    busyRef.current = false;
    setBusy("");
  };

  if (loadError) {
    return (
      <div className="sticker mt-8 p-6" role="alert">
        <p className="text-lg font-semibold">{loadError}</p>
        <Link href={`/${role}`} className="btn mt-4">
          Volver a la lista
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <p className="mt-10 flex items-center gap-2 text-ink-soft" role="status">
        <span className="spinner" aria-hidden /> Cargando campaña
      </p>
    );
  }

  const { campaign: c, payouts, totals } = data;
  const payoutOf = (sid: string) =>
    payouts.find((p) => p.id === sid)?.total ?? 0;
  const order = { aprobado: 0, pendiente: 1, rechazado: 2 } as const;
  const submissions = [...data.submissions].sort(
    (a, b) =>
      order[a.review] - order[b.review] ||
      payoutOf(b._id) - payoutOf(a._id) ||
      b.views - a.views,
  );
  const closed = c.status === "cerrada";
  const mine = (s: Submission) =>
    role === "creador" &&
    s.creator.toLowerCase() === session.name.toLowerCase();
  const myApproved = submissions.filter(
    (s) => mine(s) && s.review === "aprobado",
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    run("submit", async () => {
      const s = await api<Submission>(`/api/campaigns/${id}/submissions`, {
        creator: session.name,
        url,
      });
      setUrl("");
      if (s.review === "aprobado")
        return `Tu clip ya participa con ${views(s.views)} vistas. Tu cupón es ${s.coupon}.`;
      if (s.review === "pendiente") return s.reason;
      throw new Error(`La SI no aprobó tu clip: ${s.reason}`);
    });
  };

  return (
    <div className="space-y-8 pt-6">
      <Link
        href={`/${role}`}
        className="text-sm font-semibold underline underline-offset-4"
      >
        {role === "negocio" ? "Mis campañas" : "Todos los bounties"}
      </Link>

      <section className="ticket">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-ink-soft">
                {c.business}
              </span>
              <span
                className={`chip ${closed ? "bg-lila-deep" : c.open ? "bg-sun" : "bg-lila-deep"}`}
              >
                {closed ? "Cerrada" : timeLeft(c.closesAt)}
              </span>
            </div>
            <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
              {c.title}
            </h1>
            <p className="mt-3 max-w-2xl text-lg">{c.brief}</p>
          </div>
          <div className="lg:text-right">
            <p className="text-sm font-semibold text-ink-soft">
              Recompensa a repartir
            </p>
            <p className="money text-5xl sm:text-6xl">{money(c.budget)}</p>
            <p className="mt-1 text-sm text-ink-soft">
              70 % por vistas, 30 % por pedidos
            </p>
            <p className="text-sm text-ink-soft">
              Cada clip cuenta según cuánto cumple las reglas
            </p>
          </div>
        </div>

        {(c.hooks.length > 0 || c.rules.length > 0) && (
          <div className="ticket-stub grid gap-6 p-5 sm:p-7 md:grid-cols-2">
            {c.hooks.length > 0 && (
              <div>
                <h2 className="text-lg font-bold">Ideas para abrir tu clip</h2>
                <ul className="mt-2 space-y-2">
                  {c.hooks.map((h, i) => (
                    <li
                      key={i}
                      className="rounded-xl border-2 border-ink bg-lila px-3 py-2"
                    >
                      «{h}»
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {c.rules.length > 0 && (
              <div>
                <h2 className="text-lg font-bold">Reglas</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {c.rules.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      <dl className="grid grid-cols-3 gap-3 sm:gap-5">
        {[
          { label: "Vistas reales", value: views(totals.views) },
          { label: "Pedidos con cupón", value: count(totals.orders) },
          { label: "Clips aprobados", value: count(totals.approved) },
        ].map((s) => (
          <div key={s.label} className="sticker-flat p-3 sm:p-5">
            <dd className="money text-2xl sm:text-4xl">{s.value}</dd>
            <dt className="text-sm text-ink-soft">{s.label}</dt>
          </div>
        ))}
      </dl>

      {notice && (
        <p
          className={`sticker-flat p-4 font-semibold ${notice.kind === "ok" ? "bg-sun" : "border-pink text-pink"}`}
          role={notice.kind === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      )}

      {role === "creador" && !closed && c.open && (
        <section className="sticker p-5 sm:p-7" aria-labelledby="enviar">
          <h2 id="enviar" className="text-2xl font-bold">
            Participa con tu clip
          </h2>
          <p className="mt-1 text-ink-soft">
            Sube tu clip a YouTube Shorts o TikTok y pega aquí el enlace. Leemos
            tus vistas reales al momento.
          </p>
          <form
            onSubmit={submit}
            className="mt-4 flex flex-col gap-3 sm:flex-row"
          >
            <label className="sr-only" htmlFor="video-url">
              Enlace de tu clip
            </label>
            <input
              id="video-url"
              className="field"
              inputMode="url"
              placeholder="https://www.tiktok.com/@tu_usuario/video/…"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={busy === "submit"}
              required
            />
            {!isSignedIn ? (
              <SignInFirst
                label="Inicia sesión para enviar"
                className="btn btn-pink shrink-0"
              />
            ) : (
              <button
                className="btn btn-pink shrink-0"
                disabled={!!busy || !session.name}
              >
                {busy === "submit" ? (
                  <>
                    <span className="spinner" aria-hidden /> Leyendo vistas
                  </>
                ) : (
                  "Enviar clip"
                )}
              </button>
            )}
          </form>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="chip">YouTube Shorts</span>
            <span className="chip">TikTok</span>
            <span className="chip border-dashed text-ink-soft">
              Instagram Reels, próximamente
            </span>
          </p>
          {!session.name && session.ready && (
            <p className="mt-3 font-semibold">
              <Link href="/#entrar" className="underline underline-offset-4">
                Dinos tu nombre
              </Link>{" "}
              para poder participar.
            </p>
          )}
        </section>
      )}

      {myApproved.length > 0 && (
        <section
          className="sticker bg-sun p-5 sm:p-7"
          style={{ background: "#ffd60a" }}
        >
          <h2 className="text-2xl font-bold">Tu cupón para esta campaña</h2>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="money rounded-xl border-2 border-dashed border-ink bg-white px-4 py-2 text-3xl">
              {myApproved[0].coupon}
            </span>
            <button
              className="btn btn-small"
              onClick={() => copy(myApproved[0].coupon, myApproved[0].coupon)}
            >
              {copied === myApproved[0].coupon
                ? "Cupón copiado"
                : "Copiar cupón"}
            </button>
          </div>
          <p className="mt-3 max-w-xl">
            Dilo en tu clip y ponlo en la descripción. Cada pedido que llegue
            con él sube tu parte del bounty. Vas ganando{" "}
            <strong>
              {money(myApproved.reduce((n, s) => n + payoutOf(s._id), 0))}
            </strong>
            .
          </p>
        </section>
      )}

      <section aria-labelledby="reparto">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="reparto" className="text-3xl font-extrabold">
            {closed ? "Reparto final" : "Reparto en vivo"}
          </h2>
          {role === "negocio" && !closed && (
            <div className="flex flex-wrap gap-2">
              <button
                className="btn btn-small"
                disabled={!!busy || submissions.length === 0}
                onClick={() =>
                  run("refresh", async () => {
                    const r = await api<{ updated: number; failed: number }>(
                      `/api/campaigns/${id}/refresh`,
                      {},
                    );
                    return r.failed
                      ? `Vistas actualizadas en ${r.updated} clips. ${r.failed} no se pudieron leer; conservan su último conteo.`
                      : "Vistas actualizadas.";
                  })
                }
              >
                {busy === "refresh" ? (
                  <>
                    <span className="spinner" aria-hidden /> Actualizando
                  </>
                ) : (
                  "Actualizar vistas"
                )}
              </button>
              <button
                className="btn btn-ink btn-small"
                disabled={!!busy}
                onClick={() => {
                  if (
                    !window.confirm(
                      "Al cerrar la campaña el reparto queda fijo y ya no entran más clips. ¿Cerrarla?",
                    )
                  )
                    return;
                  run("close", async () => {
                    await api(`/api/campaigns/${id}/close`, {});
                    return "Campaña cerrada. Este es el reparto final.";
                  });
                }}
              >
                {busy === "close" ? (
                  <>
                    <span className="spinner" aria-hidden /> Cerrando
                  </>
                ) : (
                  "Cerrar campaña"
                )}
              </button>
            </div>
          )}
        </div>

        {submissions.length === 0 ? (
          <div className="sticker-flat mt-5 p-6">
            <p className="text-lg font-semibold">
              Todavía no hay clips en esta campaña.
            </p>
            <p className="mt-1 text-ink-soft">
              {role === "negocio"
                ? "Comparte el enlace de esta campaña con creadores para que participen."
                : "Sé la primera persona en participar: todo el bounty es tuyo mientras nadie más entre."}
            </p>
            {role === "negocio" && (
              <button
                className="btn btn-small mt-4"
                onClick={() =>
                  copy(`${window.location.origin}/creador/${id}`, "link")
                }
              >
                {copied === "link"
                  ? "Enlace copiado"
                  : "Copiar enlace para creadores"}
              </button>
            )}
          </div>
        ) : (
          <ol className="mt-5 space-y-4">
            {submissions.map((s, i) => {
              const pay = payoutOf(s._id);
              const share = c.budget > 0 ? (pay / c.budget) * 100 : 0;
              const review = REVIEW[s.review];
              return (
                <li
                  key={s._id}
                  className={`sticker-flat flex gap-4 p-4 ${mine(s) ? "shadow-[5px_5px_0_#ff2e7e]" : ""} ${
                    s.review === "rechazado" ? "opacity-70" : ""
                  }`}
                >
                  <Thumb sub={s} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <div className="min-w-0">
                        <p className="font-display text-xl font-bold">
                          {s.review === "aprobado" && (
                            <span className="text-ink-soft">{i + 1}. </span>
                          )}
                          {s.creator}
                          {mine(s) && (
                            <span className="chip ml-2 bg-pink text-white">
                              Tú
                            </span>
                          )}
                        </p>
                        <p className="truncate text-sm text-ink-soft">
                          {PLATFORM[s.platform].name}: {s.title}
                        </p>
                      </div>
                      <p className="money text-3xl">{money(pay)}</p>
                    </div>

                    {s.review === "aprobado" && (
                      <div className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-lila">
                        <div
                          className="bar h-full"
                          style={{
                            width: `${Math.max(share, pay > 0 ? 3 : 0)}%`,
                            background: PLATFORM[s.platform].color,
                          }}
                        />
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                      <span className="chip num">{views(s.views)} vistas</span>
                      {s.review === "aprobado" &&
                        (s.checks?.length ?? 0) > 0 && (
                          <ComplianceChip value={complianceOf(s.checks)} />
                        )}
                      {s.review === "aprobado" && (
                        <>
                          <span className="chip num">
                            {s.orders} {s.orders === 1 ? "pedido" : "pedidos"}
                          </span>
                          <span className="chip border-dashed">
                            Cupón {s.coupon}
                          </span>
                        </>
                      )}
                      <span className={`chip ${review.tone}`}>
                        {review.label}
                      </span>
                      {role === "negocio" &&
                        !closed &&
                        s.review === "aprobado" && (
                          <button
                            className="btn btn-sun btn-small"
                            disabled={!!busy}
                            onClick={() =>
                              run(`order-${s._id}`, async () => {
                                await api(
                                  `/api/submissions/${s._id}/order`,
                                  {},
                                );
                                return `Pedido registrado con el cupón ${s.coupon}.`;
                              })
                            }
                          >
                            Registrar pedido
                          </button>
                        )}
                    </div>
                    {s.reason && (
                      <p className="mt-2 text-sm text-ink-soft">
                        SI: {s.reason}
                      </p>
                    )}
                    <Evidence sub={s} />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {role === "negocio" && closed && (
        <section
          className="sticker p-5 sm:p-7"
          style={{ background: "#1b1033", color: "#fff" }}
        >
          <h2 className="text-3xl font-extrabold">
            La próxima semana ya puede estar lista
          </h2>
          <p className="mt-2 max-w-2xl text-lila-deep">
            La SI revisa qué clips trajeron más vistas y pedidos, y te propone
            la siguiente campaña con un ángulo nuevo.
          </p>
          <button
            className="btn btn-sun mt-5"
            onClick={() => router.push(`/negocio/nueva?desde=${id}`)}
          >
            Generar campaña de la próxima semana
          </button>
        </section>
      )}
    </div>
  );
}
