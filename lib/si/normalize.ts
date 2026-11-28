import type { CampaignDraft, CheckStatus, Review, RuleCheck } from "../types";

export class SiError extends Error {
  constructor(message = "La Super Intelligence no pudo responder. Intenta de nuevo o llena los campos a mano.") {
    super(message);
    this.name = "SiError";
  }
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown) => (Array.isArray(v) ? v.map(text).filter(Boolean) : []);
const clamp = (n: unknown, min: number, max: number) => {
  const x = Math.round(Number(n));
  return Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : min;
};

export function normalizeDraft(raw: unknown): CampaignDraft {
  if (!raw || typeof raw !== "object") throw new SiError();
  const r = raw as Record<string, unknown>;
  const title = text(r.title);
  const brief = text(r.brief);
  if (!title || !brief) throw new SiError();
  return {
    title,
    brief,
    hooks: list(r.hooks).slice(0, 3),
    rules: list(r.rules).slice(0, 6),
    budget: clamp(r.budget, 100, 100000),
    days: clamp(r.days, 1, 30),
  };
}

export function normalizeReview(raw: unknown): Review {
  if (!raw || typeof raw !== "object") throw new SiError();
  const r = raw as Record<string, unknown>;
  const approved = r.approved === true;
  const reason =
    text(r.reason).slice(0, 140) ||
    (approved ? "Cumple con el brief de la campaña." : "No cumple con el brief de la campaña.");
  return { approved, reason, checks: normalizeChecks(r.checks) };
}

const STATUSES: CheckStatus[] = ["cumple", "no_cumple", "no_verificable"];

function normalizeChecks(raw: unknown): RuleCheck[] {
  if (!Array.isArray(raw)) return [];
  const checks: RuleCheck[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const c = item as Record<string, unknown>;
    const rule = text(c.rule).slice(0, 200);
    if (!rule) continue;
    const status = STATUSES.includes(c.status as CheckStatus) ? (c.status as CheckStatus) : "no_verificable";
    checks.push({ rule, status, evidence: text(c.evidence).slice(0, 160) });
    if (checks.length === 6) break;
  }
  return checks;
}
