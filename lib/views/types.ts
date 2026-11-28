export type Platform = "youtube" | "tiktok";

export type VideoStats = {
  platform: Platform;
  videoId: string;
  url: string;
  views: number;
  likes: number;
  title: string;
  description: string;
  author: string;
  thumbnail: string;
  /** Dirección de los subtítulos del clip (WebVTT), o "" si la plataforma no los publica. */
  subtitleUrl: string;
  /** Textos que el creador puso sobre el video. */
  onScreenText: string[];
  /** Duración en segundos; 0 si la plataforma no la entregó. */
  duration: number;
};

export type ExtractedStats = Omit<VideoStats, "platform" | "videoId" | "url">;

export type ViewsErrorCode = "invalid_url" | "unsupported" | "not_found" | "fetch_failed";

export class ViewsError extends Error {
  code: ViewsErrorCode;
  constructor(code: ViewsErrorCode, message: string) {
    super(message);
    this.name = "ViewsError";
    this.code = code;
  }
}
