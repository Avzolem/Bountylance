import type { Payout } from "./payouts";
import type { Platform } from "./views/types";

export type CampaignStatus = "abierta" | "cerrada";
export type ReviewStatus = "aprobado" | "rechazado" | "pendiente";

export type CampaignDraft = {
  title: string;
  brief: string;
  hooks: string[];
  rules: string[];
  budget: number;
  days: number;
};

export type CheckStatus = "cumple" | "no_cumple" | "no_verificable";
/** Resultado de verificar una regla de la campaña contra lo que la SI leyó del clip. */
export type RuleCheck = { rule: string; status: CheckStatus; evidence: string };

export type Review = { approved: boolean; reason: string; checks: RuleCheck[] };

export type Campaign = {
  _id: string;
  business: string;
  product: string;
  title: string;
  brief: string;
  hooks: string[];
  rules: string[];
  budget: number;
  closesAt: string;
  createdAt: string;
  status: CampaignStatus;
  /** Usuario de Clerk que publicó la campaña. Ausente en las campañas de ejemplo. */
  ownerId?: string;
  finalPayouts?: Payout[];
};

export type Submission = {
  _id: string;
  campaignId: string;
  creator: string;
  url: string;
  platform: Platform;
  videoId: string;
  views: number;
  likes: number;
  title: string;
  author: string;
  thumbnail: string;
  review: ReviewStatus;
  reason: string;
  /** Verificación regla por regla y qué leyó la SI para hacerla. Ausentes en envíos antiguos. */
  checks?: RuleCheck[];
  steps?: string[];
  coupon: string;
  orders: number;
  createdAt: string;
  lastReadAt: string;
};
