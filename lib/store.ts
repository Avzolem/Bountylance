import { ObjectId, type Document, type WithId } from "mongodb";
import { makeCoupon } from "./coupon";
import { getDb } from "./db";
import { complianceOf, computePayouts, type Payout } from "./payouts";
import { reviewSimple, reviewSubmission } from "./si";
import { UserError, isOpen, validateSubmission } from "./submit";
import type { Campaign, CampaignDraft, ReviewStatus, Submission } from "./types";
import { fetchVideoStats, parseVideoUrl } from "./views";

export type CampaignSummary = Campaign & { submissions: number; views: number; orders: number; open: boolean };
export type CampaignDetail = {
  campaign: Campaign & { open: boolean };
  submissions: Submission[];
  payouts: Payout[];
  totals: { views: number; orders: number; approved: number };
};

const serialize = <T>(doc: WithId<Document>): T => ({ ...doc, _id: doc._id.toString() }) as T;

const oid = (id: string) => {
  if (!ObjectId.isValid(id)) throw new UserError("No encontramos esa campaña.", 404);
  return new ObjectId(id);
};

let indexes: Promise<unknown> | null = null;

const collections = async () => {
  const db = await getDb();
  const submissions = db.collection("submissions");
  // Un mismo video solo puede existir una vez por campaña, aunque lleguen dos envíos a la vez.
  indexes ??= submissions
    .createIndex({ campaignId: 1, platform: 1, videoId: 1 }, { unique: true })
    .catch(() => (indexes = null));
  await indexes;
  return { campaigns: db.collection("campaigns"), submissions, usage: db.collection("usage") };
};

const SI_DAILY_LIMIT = 400;

/** Tope diario de llamadas a la SI, para que un abuso del sitio público no agote el crédito. */
export async function spendSi(): Promise<void> {
  const { usage } = await collections();
  const day = new Date().toISOString().slice(0, 10);
  const doc = await usage.findOneAndUpdate(
    { day },
    { $inc: { calls: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  if ((doc?.calls ?? 0) > SI_DAILY_LIMIT) {
    throw new UserError("La Super Intelligence alcanzó su límite de hoy. Llena la campaña a mano o intenta mañana.", 429);
  }
}

const cleanList = (v: unknown, max: number) =>
  (Array.isArray(v) ? v : [])
    .map((x) => String(x ?? "").trim().slice(0, 200))
    .filter(Boolean)
    .slice(0, max);

export async function listCampaigns(filter: { business?: string } = {}): Promise<CampaignSummary[]> {
  const { campaigns, submissions } = await collections();
  const query = filter.business ? { business: filter.business } : {};
  const docs = await campaigns.find(query).sort({ createdAt: -1 }).limit(100).toArray();
  const stats = await submissions
    .aggregate([
      { $match: { campaignId: { $in: docs.map((d) => d._id.toString()) } } },
      {
        $group: {
          _id: "$campaignId",
          submissions: { $sum: 1 },
          views: { $sum: { $cond: [{ $eq: ["$review", "aprobado"] }, "$views", 0] } },
          orders: { $sum: "$orders" },
        },
      },
    ])
    .toArray();
  const byId = new Map(stats.map((s) => [String(s._id), s]));
  return docs.map((d) => {
    const c = serialize<Campaign>(d);
    const s = byId.get(c._id);
    return { ...c, submissions: s?.submissions ?? 0, views: s?.views ?? 0, orders: s?.orders ?? 0, open: isOpen(c) };
  });
}

/** Las campañas creadas con una cuenta solo las administra su dueño. Las de ejemplo, cualquiera. */
export function assertOwner(campaign: Pick<Campaign, "ownerId">, userId: string): void {
  if (campaign.ownerId && userId !== "demo" && campaign.ownerId !== userId) {
    throw new UserError("Solo el negocio que publicó esta campaña puede administrarla.", 403);
  }
}

export async function getCampaign(id: string): Promise<Campaign> {
  const { campaigns } = await collections();
  const doc = await campaigns.findOne({ _id: oid(id) });
  if (!doc) throw new UserError("No encontramos esa campaña.", 404);
  return serialize<Campaign>(doc);
}

async function listSubmissions(campaignId: string): Promise<Submission[]> {
  const { submissions } = await collections();
  const docs = await submissions.find({ campaignId }).sort({ views: -1 }).toArray();
  return docs.map((d) => serialize<Submission>(d));
}

const payoutsFor = (campaign: Campaign, subs: Submission[]) =>
  computePayouts(
    campaign.budget,
    subs.map((s) => ({
      id: s._id,
      views: s.views,
      orders: s.orders,
      approved: s.review === "aprobado",
      compliance: complianceOf(s.checks),
    })),
  );

export async function getCampaignDetail(id: string): Promise<CampaignDetail> {
  const campaign = await getCampaign(id);
  const subs = await listSubmissions(id);
  const approved = subs.filter((s) => s.review === "aprobado");
  return {
    campaign: { ...campaign, open: isOpen(campaign) },
    submissions: subs,
    payouts: campaign.status === "cerrada" && campaign.finalPayouts ? campaign.finalPayouts : payoutsFor(campaign, subs),
    totals: {
      views: approved.reduce((n, s) => n + s.views, 0),
      orders: approved.reduce((n, s) => n + s.orders, 0),
      approved: approved.length,
    },
  };
}

export async function createCampaign(input: {
  ownerId?: string;
  business?: unknown;
  product?: unknown;
  draft?: Partial<Record<keyof CampaignDraft, unknown>>;
}): Promise<Campaign> {
  const business = String(input.business ?? "").trim().slice(0, 80);
  const product = String(input.product ?? "").trim().slice(0, 2000);
  const d = input.draft ?? {};
  const title = String(d.title ?? "").trim().slice(0, 80);
  const brief = String(d.brief ?? "").trim().slice(0, 1200);
  const budget = Math.round(Number(d.budget));
  const days = Math.round(Number(d.days));

  if (!business) throw new UserError("Escribe el nombre de tu negocio.");
  if (!title) throw new UserError("La campaña necesita un título.");
  if (!brief) throw new UserError("La campaña necesita un brief.");
  if (!Number.isFinite(budget) || budget < 100 || budget > 100000) {
    throw new UserError("El presupuesto debe estar entre $100 y $100,000 MXN.");
  }
  if (!Number.isFinite(days) || days < 1 || days > 30) {
    throw new UserError("La duración debe estar entre 1 y 30 días.");
  }

  const now = new Date();
  const doc = {
    business,
    product: product || title,
    title,
    brief,
    hooks: cleanList(d.hooks, 3),
    rules: cleanList(d.rules, 6),
    budget,
    createdAt: now.toISOString(),
    closesAt: new Date(now.getTime() + days * 86400000).toISOString(),
    status: "abierta" as const,
    ...(input.ownerId && input.ownerId !== "demo" ? { ownerId: input.ownerId } : {}),
  };
  const { campaigns } = await collections();
  const res = await campaigns.insertOne(doc);
  return { ...doc, _id: res.insertedId.toString() };
}

export async function createSubmission(
  campaignId: string,
  creatorRaw: unknown,
  rawUrl: unknown,
  options: { agent?: boolean } = {},
): Promise<Submission> {
  const creator = String(creatorRaw ?? "").trim().slice(0, 60);
  const campaign = await getCampaign(campaignId);
  const parsed = parseVideoUrl(String(rawUrl ?? ""));
  const existing = await listSubmissions(campaignId);
  const previous = validateSubmission(campaign, existing, parsed, creator);

  const stats = await fetchVideoStats(parsed.url);

  let review: ReviewStatus = "pendiente";
  let reason = "La revisión de la SI quedó pendiente. Vuelve a enviar el enlace en un minuto para revisarlo de nuevo.";
  let checks: Submission["checks"] = [];
  let steps: string[] = [];
  try {
    await spendSi();
    // El agente es la revisión principal; si falla, se usa la revisión sencilla para no dejar el clip pendiente.
    const r = options.agent
      ? await reviewSubmission(campaign, stats).catch(() => reviewSimple(campaign, stats))
      : await reviewSimple(campaign, stats);
    review = r.approved ? "aprobado" : "rechazado";
    reason = r.reason;
    checks = r.checks;
    steps = r.steps;
  } catch {
    // La revisión queda pendiente; el envío no se pierde.
  }

  const now = new Date().toISOString();
  const doc = {
    campaignId,
    creator,
    url: stats.url,
    platform: stats.platform,
    videoId: stats.videoId,
    views: stats.views,
    likes: stats.likes,
    title: stats.title.slice(0, 200),
    author: stats.author,
    thumbnail: stats.thumbnail,
    review,
    reason,
    checks,
    steps,
    coupon: makeCoupon(creator, campaignId),
    orders: 0,
    createdAt: now,
    lastReadAt: now,
  };
  const { submissions } = await collections();

  // La lectura de vistas y la revisión tardan segundos: la campaña pudo cerrarse mientras tanto.
  if (!isOpen(await getCampaign(campaignId))) throw new UserError("La campaña ya cerró.");

  if (previous) {
    await submissions.updateOne({ _id: new ObjectId(previous._id) }, { $set: doc });
    return { ...doc, _id: previous._id };
  }
  try {
    const res = await submissions.insertOne(doc);
    return { ...doc, _id: res.insertedId.toString() };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new UserError("Ese video ya participa en esta campaña.");
    throw error;
  }
}

export async function addOrder(submissionId: string, userId: string): Promise<void> {
  const { submissions } = await collections();
  const sub = await submissions.findOne({ _id: oid(submissionId) });
  if (!sub) throw new UserError("No encontramos ese clip.", 404);
  const campaign = await getCampaign(String(sub.campaignId));
  assertOwner(campaign, userId);
  if (campaign.status === "cerrada") throw new UserError("La campaña ya cerró.");
  if (sub.review !== "aprobado") throw new UserError("Solo los clips aprobados pueden registrar pedidos.");
  await submissions.updateOne({ _id: sub._id }, { $inc: { orders: 1 } });
}

/** Vuelve a leer las vistas de cada video. Devuelve cuántos no se pudieron leer. */
export async function refreshViews(campaignId: string, userId: string): Promise<{ updated: number; failed: number }> {
  const campaign = await getCampaign(campaignId);
  assertOwner(campaign, userId);
  if (campaign.status === "cerrada") throw new UserError("La campaña ya cerró.");
  return refreshAll(campaignId);
}

async function refreshAll(campaignId: string) {
  const { submissions } = await collections();
  const subs = await listSubmissions(campaignId);
  const results = await Promise.allSettled(
    subs.map(async (s) => {
      const stats = await fetchVideoStats(s.url);
      await submissions.updateOne(
        { _id: new ObjectId(s._id) },
        { $set: { views: stats.views, likes: stats.likes, lastReadAt: new Date().toISOString() } },
      );
    }),
  );
  const failed = results.filter((r) => r.status === "rejected").length;
  return { updated: results.length - failed, failed };
}

export async function closeCampaign(campaignId: string, userId: string): Promise<CampaignDetail> {
  const campaign = await getCampaign(campaignId);
  assertOwner(campaign, userId);
  if (campaign.status === "cerrada") throw new UserError("La campaña ya cerró.");
  await refreshAll(campaignId);
  const subs = await listSubmissions(campaignId);
  const { campaigns } = await collections();
  await campaigns.updateOne(
    { _id: oid(campaignId) },
    { $set: { status: "cerrada", finalPayouts: payoutsFor(campaign, subs), closedAt: new Date().toISOString() } },
  );
  return getCampaignDetail(campaignId);
}

export async function seedIfEmpty(): Promise<number> {
  const { campaigns } = await collections();
  if ((await campaigns.estimatedDocumentCount()) > 0) return 0;
  const { SEED_CAMPAIGNS } = await import("./seed");
  for (const c of SEED_CAMPAIGNS) await createCampaign(c);
  return SEED_CAMPAIGNS.length;
}
