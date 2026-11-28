const MAX_CHARS = 6000;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

/** Convierte subtítulos WebVTT en el texto hablado, sin tiempos ni etiquetas. */
export function parseVtt(vtt: string): string {
  const lines: string[] = [];
  for (const raw of vtt.split(/\r?\n/)) {
    const line = raw.replace(/<[^>]+>/g, "").trim();
    if (!line || line === "WEBVTT" || line.includes("-->") || /^\d+$/.test(line)) continue;
    if (/^(NOTE|STYLE|REGION|Kind:|Language:)/.test(line)) continue;
    if (lines[lines.length - 1] !== line) lines.push(line);
  }
  return lines.join(" ").slice(0, MAX_CHARS).trim();
}

/** Descarga los subtítulos de un clip. Solo acepta direcciones de TikTok. */
export async function fetchTranscript(subtitleUrl: string): Promise<string> {
  const url = new URL(subtitleUrl);
  if (url.protocol !== "https:" || !/(^|\.)(tiktok|tiktokcdn|tiktokcdn-us|tiktokcdn-eu|tiktokv|byteoversea|ibytedtos|ttwstatic)\.(com|us|eu)$/.test(url.hostname)) {
    throw new Error("Dirección de subtítulos no permitida");
  }
  const res = await fetch(url, {
    headers: { "user-agent": UA, referer: "https://www.tiktok.com/" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Subtítulos no disponibles (${res.status})`);
  return parseVtt(await res.text());
}
