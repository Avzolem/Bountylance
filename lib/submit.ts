import type { Campaign, Submission } from "./types";
import type { Platform } from "./views/types";

/** Error con un mensaje pensado para mostrarse tal cual al usuario. */
export class UserError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "UserError";
    this.status = status;
  }
}

export function isOpen(campaign: Pick<Campaign, "status" | "closesAt">, now = new Date()): boolean {
  return campaign.status === "abierta" && new Date(campaign.closesAt).getTime() > now.getTime();
}

/**
 * Valida un envío. Devuelve el envío previo del mismo video cuando no fue aprobado,
 * para volver a revisarlo en lugar de crear otro; null si el video es nuevo.
 */
export function validateSubmission<S extends Pick<Submission, "platform" | "videoId" | "review">>(
  campaign: Campaign,
  existing: S[],
  parsed: { platform: Platform; videoId: string },
  creator: string,
  now = new Date(),
): S | null {
  if (!creator.trim()) throw new UserError("Escribe tu nombre para participar.");
  if (!isOpen(campaign, now)) throw new UserError("La campaña ya cerró.");
  const previous = existing.find((s) => s.platform === parsed.platform && s.videoId === parsed.videoId);
  if (previous?.review === "aprobado") throw new UserError("Ese video ya participa en esta campaña.");
  return previous ?? null;
}
