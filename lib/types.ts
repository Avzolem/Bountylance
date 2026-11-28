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

export type Review = { approved: boolean; reason: string };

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
  coupon: string;
  orders: number;
  createdAt: string;
  lastReadAt: string;
};
