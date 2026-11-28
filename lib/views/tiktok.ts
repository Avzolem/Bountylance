import { ExtractedStats, ViewsError } from "./types";

const SCRIPT = /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/;

export function extractTiktok(html: string): ExtractedStats {
  const notFound = () =>
    new ViewsError("not_found", "No encontramos ese video en TikTok. Revisa que sea público.");
  const m = html.match(SCRIPT);
  if (!m && /SlardarWAF|slardar-config/.test(html)) {
    throw new ViewsError(
      "fetch_failed",
      "TikTok está limitando las lecturas en este momento. Intenta de nuevo en un minuto.",
    );
  }
  if (!m) throw notFound();

  let item:
    | {
        desc?: string;
        stats?: { playCount?: number | string; diggCount?: number | string };
        author?: { uniqueId?: string };
        video?: { cover?: string };
      }
    | undefined;
  try {
    item = JSON.parse(m[1])?.__DEFAULT_SCOPE__?.["webapp.video-detail"]?.itemInfo?.itemStruct;
  } catch {
    throw notFound();
  }
  const views = Number(item?.stats?.playCount);
  if (!item || !Number.isFinite(views)) throw notFound();

  const desc = String(item.desc ?? "");
  return {
    views,
    likes: Number(item.stats?.diggCount) || 0,
    title: desc || `Video de @${item.author?.uniqueId ?? "tiktok"}`,
    description: desc,
    author: String(item.author?.uniqueId ?? ""),
    thumbnail: String(item.video?.cover ?? ""),
  };
}
