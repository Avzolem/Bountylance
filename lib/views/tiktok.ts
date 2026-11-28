import { ExtractedStats, ViewsError } from "./types";

const SCRIPT = /<script[^>]*id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/;

/** Prefiere subtítulos WebVTT en español; si no hay, cualquier WebVTT. */
function pickSubtitles(subs: { LanguageCodeName?: string; Format?: string; Url?: string }[]): string {
  const vtt = subs.filter((s) => s.Format === "webvtt" && s.Url);
  const pick = vtt.find((s) => s.LanguageCodeName?.startsWith("spa")) ?? vtt[0];
  return pick?.Url ?? "";
}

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

  let restricted = false;
  let item:
    | {
        desc?: string;
        stats?: { playCount?: number | string; diggCount?: number | string };
        author?: { uniqueId?: string };
        video?: { cover?: string; duration?: number; subtitleInfos?: { LanguageCodeName?: string; Format?: string; Url?: string }[] };
        stickersOnItem?: { stickerText?: string[] }[];
      }
    | undefined;
  try {
    const detail = JSON.parse(m[1])?.__DEFAULT_SCOPE__?.["webapp.video-detail"];
    if (detail?.statusMsg === "cross_border_violation") restricted = true;
    item = detail?.itemInfo?.itemStruct;
  } catch {
    throw notFound();
  }
  if (restricted) {
    throw new ViewsError(
      "unsupported",
      "TikTok muestra este video solo en algunos países y no permite leer sus vistas desde nuestro servidor. Prueba con otro clip o con un YouTube Short.",
    );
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
    duration: Number(item.video?.duration) || 0,
    subtitleUrl: pickSubtitles(item.video?.subtitleInfos ?? []),
    onScreenText: (item.stickersOnItem ?? [])
      .flatMap((s) => s.stickerText ?? [])
      .map((t) => String(t).trim())
      .filter(Boolean)
      .slice(0, 12),
  };
}
