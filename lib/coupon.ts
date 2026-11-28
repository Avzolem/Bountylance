const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Cupón estable por creador y campaña, p. ej. "ANA-7F3K". */
export function makeCoupon(creator: string, campaignId: string): string {
  const letters = creator
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .split(/\s+/)[0]
    .replace(/[^A-Z]/g, "")
    .slice(0, 8);
  const prefix = letters.length >= 2 ? letters : "CREADOR";

  let hash = 2166136261;
  for (const ch of `${creator.trim().toLowerCase()}|${campaignId}`) {
    hash ^= ch.codePointAt(0)!;
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ALPHABET[hash % ALPHABET.length];
    hash = Math.floor(hash / ALPHABET.length);
  }
  return `${prefix}-${suffix}`;
}
