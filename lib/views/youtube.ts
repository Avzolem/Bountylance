import { ExtractedStats, ViewsError } from "./types";

const decode = (raw: string): string => {
  try {
    return JSON.parse(`"${raw}"`) as string;
  } catch {
    return raw;
  }
};

const jsonString = (block: string, key: string): string => {
  const m = block.match(new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`));
  return m ? decode(m[1]) : "";
};

/** Bloque completo del reproductor: es el que trae título, descripción, autor y vistas. */
function fromPlayer(html: string): ExtractedStats | null {
  const start = html.indexOf('"videoDetails":{"videoId"');
  if (start === -1) return null;
  const block = html.slice(start, start + 20000);
  const views = block.match(/"viewCount":"(\d+)"/);
  if (!views) return null;
  const videoId = jsonString(block, "videoId");
  return {
    views: Number(views[1]),
    likes: 0,
    title: jsonString(block, "title"),
    description: jsonString(block, "shortDescription"),
    author: jsonString(block, "author"),
    thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "",
    subtitleUrl: "",
    onScreenText: [],
    duration: Number(jsonString(block, "lengthSeconds")) || 0,
  };
}

/**
 * Cuando YouTube pide verificación, omite el bloque del reproductor pero la página
 * sigue trayendo el conteo de vistas, el título y el canal en los datos de la interfaz.
 */
function fromPageData(html: string): ExtractedStats | null {
  const views = html.match(/"originalViewCount":"(\d+)"/);
  if (!views) return null;
  const overlay = html.match(
    /"playerOverlayVideoDetailsRenderer":\{"title":\{"simpleText":"((?:[^"\\]|\\.)*)"\},"subtitle":\{"runs":\[\{"text":"((?:[^"\\]|\\.)*)"/,
  );
  const description = html.match(/"attributedDescription":\{"content":"((?:[^"\\]|\\.)*)"/);
  return {
    views: Number(views[1]),
    likes: 0,
    title: overlay ? decode(overlay[1]) : "",
    description: description ? decode(description[1]) : "",
    author: overlay ? decode(overlay[2]) : "",
    thumbnail: "",
    subtitleUrl: "",
    onScreenText: [],
    duration: 0,
  };
}

export function extractYoutube(html: string): ExtractedStats {
  const stats = fromPlayer(html) ?? fromPageData(html);
  if (stats) return stats;
  if (!html.includes('"videoDetails"')) {
    throw new ViewsError("not_found", "No encontramos ese video en YouTube. Revisa que sea público.");
  }
  throw new ViewsError("not_found", "No pudimos leer las vistas de ese video. Revisa que sea público.");
}
