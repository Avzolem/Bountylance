import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { extractTiktok, extractYoutube } from "./index";
import { parseVtt } from "./transcript";

const fixture = (name: string) => readFileSync(path.join(__dirname, "fixtures", name), "utf8");

describe("parseVtt", () => {
  test("deja solo el texto hablado, sin encabezado ni tiempos", () => {
    const vtt =
      "WEBVTT\n\n\n00:00:00.260 --> 00:00:02.557\nUsando solo un puñado de ingredientes. \n\n00:00:02.580 --> 00:00:04.923\nHoy voy a mostrar esta sencilla técnica \n";
    expect(parseVtt(vtt)).toBe("Usando solo un puñado de ingredientes. Hoy voy a mostrar esta sencilla técnica");
  });

  test("quita etiquetas, números de bloque y líneas repetidas seguidas", () => {
    const vtt = "WEBVTT\n\n1\n00:00:01.000 --> 00:00:02.000\n<c>Hola</c> a todos\n\n2\n00:00:02.000 --> 00:00:03.000\nHola a todos\n\n3\n00:00:03.000 --> 00:00:04.000\nAdiós\n";
    expect(parseVtt(vtt)).toBe("Hola a todos Adiós");
  });

  test("texto vacío o sin diálogo devuelve cadena vacía", () => {
    expect(parseVtt("")).toBe("");
    expect(parseVtt("WEBVTT\n\n")).toBe("");
  });

  test("limita la longitud para no enviar textos enormes", () => {
    const long = "WEBVTT\n\n00:00:00.000 --> 00:00:01.000\n" + "palabra ".repeat(3000);
    expect(parseVtt(long).length).toBeLessThanOrEqual(6000);
  });
});

describe("evidencia que acompaña al clip", () => {
  test("TikTok: elige los subtítulos en español y junta el texto en pantalla", () => {
    const s = extractTiktok(fixture("tiktok.html"));
    expect(s.subtitleUrl).toBe("https://v16-webapp.tiktok.com/subs/es.vtt");
    expect(s.onScreenText).toEqual(["Crispy Beef Tacos"]);
  });

  test("YouTube en modo verificación: recupera la descripción completa", () => {
    const s = extractYoutube(fixture("youtube-verificacion.html"));
    expect(s.description).toContain("Esta clásica Salsa Macha");
    expect(s.description).toContain("\n");
  });

  test("la duración del clip viene en segundos, o 0 si no se conoce", () => {
    expect(extractTiktok(fixture("tiktok.html")).duration).toBe(47);
    expect(extractYoutube(fixture("youtube.html")).duration).toBe(21);
    expect(extractYoutube(fixture("youtube-verificacion.html")).duration).toBe(0);
  });

  test("YouTube no ofrece subtítulos ni texto en pantalla", () => {
    const s = extractYoutube(fixture("youtube.html"));
    expect(s.subtitleUrl).toBe("");
    expect(s.onScreenText).toEqual([]);
  });
});
