import { ExtractedStats, ViewsError } from "./types";

const jsonString = (block: string, key: string): string => {
  const m = block.match(new RegExp(`"${key}":"((?:[^"\\\\]|\\\\.)*)"`));
  if (!m) return "";
  try {
    return JSON.parse(`"${m[1]}"`) as string;
  } catch {
    return m[1];
  }
};

export function extractYoutube(html: string): ExtractedStats {
  const start = html.indexOf('"videoDetails":{');
  if (start === -1) {
    throw new ViewsError("not_found", "No encontramos ese video en YouTube. Revisa que sea público.");
  }
  const block = html.slice(start, start + 20000);
  const views = block.match(/"viewCount":"(\d+)"/);
  const videoId = jsonString(block, "videoId");
  if (!views) {
    throw new ViewsError("not_found", "No pudimos leer las vistas de ese video. Revisa que sea público.");
  }
  return {
    views: Number(views[1]),
    likes: 0,
    title: jsonString(block, "title"),
    description: jsonString(block, "shortDescription"),
    author: jsonString(block, "author"),
    thumbnail: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : "",
  };
}
