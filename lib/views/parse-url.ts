import { Platform, ViewsError } from "./types";

export type ParsedVideoUrl = { platform: Platform; videoId: string; url: string };

const YT_ID = /^[A-Za-z0-9_-]{11}$/;

export function parseVideoUrl(raw: string): ParsedVideoUrl {
  const text = (raw ?? "").trim();
  if (!text) throw new ViewsError("invalid_url", "Pega el enlace de tu video.");

  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    throw new ViewsError("invalid_url", "Eso no parece un enlace. Pega el enlace de tu video.");
  }
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");
  if (!host.includes(".")) {
    throw new ViewsError("invalid_url", "Eso no parece un enlace. Pega el enlace de tu video.");
  }
  const parts = u.pathname.split("/").filter(Boolean);

  if (host === "youtube.com" || host === "youtu.be") {
    let id = "";
    if (host === "youtu.be") id = parts[0] ?? "";
    else if (parts[0] === "shorts") id = parts[1] ?? "";
    else if (parts[0] === "watch") id = u.searchParams.get("v") ?? "";
    if (!YT_ID.test(id)) {
      throw new ViewsError("invalid_url", "Ese enlace de YouTube no es de un video. Pega el enlace del Short.");
    }
    return { platform: "youtube", videoId: id, url: `https://www.youtube.com/shorts/${id}` };
  }

  if (host === "tiktok.com") {
    const user = parts[0] ?? "";
    if (user.startsWith("@") && parts[1] === "video" && /^\d{8,25}$/.test(parts[2] ?? "")) {
      return {
        platform: "tiktok",
        videoId: parts[2],
        url: `https://www.tiktok.com/${user}/video/${parts[2]}`,
      };
    }
    throw new ViewsError("invalid_url", "Ese enlace de TikTok no es de un video. Pega el enlace completo del video.");
  }

  if (host.endsWith(".tiktok.com")) {
    throw new ViewsError(
      "unsupported",
      "Los enlaces cortos de TikTok no se pueden leer. Pega el enlace completo del video (tiktok.com/@usuario/video/…).",
    );
  }

  if (host === "instagram.com" || host === "instagr.am") {
    throw new ViewsError("unsupported", "Instagram Reels llega próximamente. Por ahora usa YouTube Shorts o TikTok.");
  }

  throw new ViewsError("unsupported", "Por ahora solo aceptamos YouTube Shorts y TikTok.");
}
