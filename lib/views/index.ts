import { parseVideoUrl } from "./parse-url";
import { extractTiktok } from "./tiktok";
import { extractYoutube } from "./youtube";
import { VideoStats, ViewsError } from "./types";

export * from "./types";
export { parseVideoUrl } from "./parse-url";
export { extractYoutube } from "./youtube";
export { extractTiktok } from "./tiktok";
export { fetchTranscript, parseVtt } from "./transcript";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

/** Lee las vistas reales del video. Reintenta una vez si la lectura falla de forma temporal. */
export async function fetchVideoStats(rawUrl: string): Promise<VideoStats> {
  const parsed = parseVideoUrl(rawUrl);
  try {
    return await readOnce(parsed);
  } catch (e) {
    if (!(e instanceof ViewsError) || e.code !== "fetch_failed") throw e;
    await new Promise((r) => setTimeout(r, 1200));
    return readOnce(parsed);
  }
}

async function readOnce(parsed: ReturnType<typeof parseVideoUrl>): Promise<VideoStats> {
  let html: string;
  try {
    const res = await fetch(parsed.url, {
      headers: { "user-agent": UA, "accept-language": "es-MX,es;q=0.9,en;q=0.8" },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 404) {
      throw new ViewsError("not_found", "No encontramos ese video. Revisa el enlace.");
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (e) {
    if (e instanceof ViewsError) throw e;
    throw new ViewsError("fetch_failed", "No pudimos leer las vistas en este momento. Intenta de nuevo en un minuto.");
  }
  if (parsed.platform === "tiktok") return { ...parsed, ...extractTiktok(html) };
  const stats = extractYoutube(html);
  return {
    ...parsed,
    ...stats,
    title: stats.title || "Video de YouTube",
    thumbnail: stats.thumbnail || `https://i.ytimg.com/vi/${parsed.videoId}/hqdefault.jpg`,
  };
}
