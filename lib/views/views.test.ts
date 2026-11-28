import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ViewsError, extractTiktok, extractYoutube, parseVideoUrl } from "./index";

const fixture = (name: string) =>
  readFileSync(path.join(__dirname, "fixtures", name), "utf8");

const codeOf = (fn: () => unknown) => {
  try {
    fn();
  } catch (e) {
    return e instanceof ViewsError ? e.code : "otro";
  }
  return "sin error";
};

describe("parseVideoUrl", () => {
  test.each([
    "https://youtube.com/shorts/GGProxIvLkk?si=abc",
    "https://youtu.be/GGProxIvLkk",
    "https://www.youtube.com/watch?v=GGProxIvLkk&t=3",
    "  m.youtube.com/shorts/GGProxIvLkk  ",
  ])("reconoce YouTube en %s", (raw) => {
    expect(parseVideoUrl(raw)).toEqual({
      platform: "youtube",
      videoId: "GGProxIvLkk",
      url: "https://www.youtube.com/shorts/GGProxIvLkk",
    });
  });

  test("reconoce TikTok e ignora parámetros", () => {
    expect(
      parseVideoUrl("https://www.tiktok.com/@thegoldenbalance/video/7461329381114383658?lang=es"),
    ).toEqual({
      platform: "tiktok",
      videoId: "7461329381114383658",
      url: "https://www.tiktok.com/@thegoldenbalance/video/7461329381114383658",
    });
  });

  test("Instagram no está soportado", () => {
    expect(codeOf(() => parseVideoUrl("https://www.instagram.com/reel/DAmcw4GOSWj/"))).toBe("unsupported");
  });

  test("texto que no es enlace es inválido", () => {
    expect(codeOf(() => parseVideoUrl("hola"))).toBe("invalid_url");
    expect(codeOf(() => parseVideoUrl(""))).toBe("invalid_url");
  });

  test("enlace corto de TikTok pide el enlace completo", () => {
    try {
      parseVideoUrl("https://vm.tiktok.com/ZMabc123/");
      throw new Error("debió fallar");
    } catch (e) {
      expect(e).toBeInstanceOf(ViewsError);
      expect((e as ViewsError).code).toBe("unsupported");
      expect((e as ViewsError).message).toContain("Pega el enlace completo del video");
    }
  });

  test("página de YouTube que no es video es inválida", () => {
    expect(codeOf(() => parseVideoUrl("https://www.youtube.com/@YouTube"))).toBe("invalid_url");
  });
});

describe("extractYoutube", () => {
  test("lee vistas, título y autor del HTML real", () => {
    const s = extractYoutube(fixture("youtube.html"));
    expect(s.views).toBeGreaterThan(0);
    expect(s.title).toBe("saw the football paper bags and knew this would slap");
    expect(s.author).toBe("YouTube");
    expect(s.description).toContain("NFL Sunday Ticket");
  });

  test("HTML sin datos del video lanza not_found", () => {
    expect(codeOf(() => extractYoutube("<html></html>"))).toBe("not_found");
  });

  test("lee vistas, título y autor cuando YouTube pide verificación y omite el bloque del reproductor", () => {
    const s = extractYoutube(fixture("youtube-verificacion.html"));
    expect(s.views).toBe(24973);
    expect(s.title).toContain("Salsa Macha Casera Receta");
    expect(s.author).toBe("Irma Raga");
  });
});

describe("extractTiktok", () => {
  test("lee vistas, likes y autor del HTML real", () => {
    const s = extractTiktok(fixture("tiktok.html"));
    expect(s.views).toBe(28400000);
    expect(s.likes).toBe(1800000);
    expect(s.author).toBe("thegoldenbalance");
    expect(s.title).toContain("Crispy Beef Tacos");
  });

  test("HTML sin datos del video lanza not_found", () => {
    expect(codeOf(() => extractTiktok("<html></html>"))).toBe("not_found");
  });

  test("video restringido por país lanza unsupported con un mensaje que lo explica", () => {
    try {
      extractTiktok(fixture("tiktok-restringido.html"));
      throw new Error("debió fallar");
    } catch (e) {
      expect((e as ViewsError).code).toBe("unsupported");
      expect((e as ViewsError).message).toContain("solo en algunos países");
    }
  });

  test("página de verificación de TikTok lanza fetch_failed, no not_found", () => {
    const waf = '<html><head><script id="slardar-config" type="application/json">{"slardarClient":"SlardarWAF"}</script></head></html>';
    expect(codeOf(() => extractTiktok(waf))).toBe("fetch_failed");
  });
});
