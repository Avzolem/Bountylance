// Deja listo el demo con Sabuezo: base limpia, campañas de ejemplo, la campaña de Sabuezo
// y, si se pasan enlaces, los clips enviados y revisados por el agente de la SI.
//
// Uso:
//   npm run demo:sabuezo
//   npm run demo:sabuezo -- "Andrés=https://www.tiktok.com/@usuario/video/123" "https://youtube.com/shorts/abc"
import { MongoClient } from "mongodb";

const SITE = process.env.DEMO_URL || "https://bountylance.vercel.app";

const CAMPAIGN = {
  business: "Sabuezo",
  product:
    "Sabuezo (sabuezo.com) es una plataforma gratuita de ciberseguridad para personas y PyMEs de Latinoamérica. Escribes tu correo, número o contraseña y te dice si apareció en alguna filtración pública, sin registrarte. También escanea la seguridad de tu sitio web y tiene un bot de WhatsApp que detecta estafas y phishing.",
  draft: {
    title: "¿Ya filtraron tus datos? Revísalo con Sabuezo",
    brief:
      "Muestra cómo entras a sabuezo.com y revisas en segundos si tu correo o número apareció en alguna filtración, gratis y sin registrarte. Háblale a dueños de negocios chicos que nunca han revisado su seguridad y cierra pidiendo que entren a sabuezo.com con tu código.",
    hooks: [
      "Tu correo del negocio puede estar filtrado y ni lo sabes",
      "Revisé si hackearon mis datos y esto fue lo que salió",
      "Si tienes un negocio, haz esta prueba de 10 segundos hoy",
    ],
    rules: [
      "Di el nombre «Sabuezo» en voz alta",
      "Menciona que es gratis o que no necesitas registrarte",
      "Invita a entrar a sabuezo.com",
      "Duración máxima de 90 segundos",
    ],
    budget: 3000,
    days: 7,
  },
};

// Segundo ejemplo: un periódico digital con tres Shorts de su canal, enviados por un mismo creador.
const SECOND = {
  business: "Bajo la Premier",
  product:
    "Bajo la Premier (bajolapremier.com) es un periódico digital en español del fútbol de ascenso inglés: Championship, League One, League Two y National League. Publica noticias, tablas, calendario, goleadores e historias de clubes como Leicester City, AFC Wimbledon o MK Dons.",
  draft: {
    title: "Reto Bajo la Premier: el fútbol inglés oculto",
    brief:
      "Muestra en pantalla bajolapremier.com y su canal de YouTube mientras cuentas una historia sorprendente del ascenso inglés, como el origen de AFC Wimbledon y MK Dons o el salto de Leicester City. Háblale a los aficionados latinoamericanos que solo siguen la Premier League y cierra invitándolos a entrar al sitio con tu cupón.",
    hooks: [
      "¿Sabías que hay un club inglés que fue robado y sus aficionados lo refundaron?",
      "Si solo ves la Premier, te estás perdiendo el fútbol más loco de Inglaterra",
      "Este equipo pasó de la cuarta división a campeón de Premier en pocos años",
    ],
    rules: [
      "Menciona en voz alta «Bajo la Premier» y bajolapremier.com",
      "Muestra el sitio o el canal de YouTube en pantalla",
      "Di tu cupón de creador en voz alta o ponlo en la descripción",
      "Duración máxima de 60 segundos",
    ],
    budget: 2000,
    days: 7,
  },
  creator: "Rodrigo Ascenso",
  clips: [
    "https://www.youtube.com/shorts/hoVq527z4c8",
    "https://www.youtube.com/shorts/GRAKpcYldEM",
    "https://www.youtube.com/shorts/iRmkR0pHVGI",
  ],
};

const DEFAULT_CREATORS = ["Andrés Aguilar", "Creador invitado", "Tercer creador"];

async function api(path, body) {
  const res = await fetch(`${SITE}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-demo-key": process.env.DEMO_KEY ?? "" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

if (!process.env.MONGODB_URI) {
  console.error("Falta MONGODB_URI. Corre el comando desde la carpeta del proyecto, con .env.local presente.");
  process.exit(1);
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || "bounty_si");
await db.collection("campaigns").deleteMany({});
await db.collection("submissions").deleteMany({});
await db.collection("usage").deleteMany({});
await client.close();
console.log("Base limpia.");

const seeded = await api("/api/seed");
console.log(`Campañas de ejemplo: ${seeded.created}.`);

const campaign = await api("/api/campaigns", CAMPAIGN);
console.log(`Campaña de Sabuezo creada: ${campaign.title}`);

const clips = process.argv.slice(2);
for (const [i, arg] of clips.entries()) {
  const [creator, url] = arg.includes("=") ? arg.split(/=(.+)/) : [DEFAULT_CREATORS[i] ?? `Creador ${i + 1}`, arg];
  try {
    const s = await api(`/api/campaigns/${campaign._id}/submissions`, { creator, url, agent: true });
    console.log(`\n${creator}: ${s.views.toLocaleString("es-MX")} vistas, ${s.review}. Cupón ${s.coupon}`);
    console.log(`  SI: ${s.reason}`);
    for (const c of s.checks ?? []) console.log(`  [${c.status}] ${c.rule}: ${c.evidence}`);
  } catch (error) {
    console.log(`\n${creator}: no se pudo enviar (${error.message})`);
  }
}

const second = await api("/api/campaigns", { business: SECOND.business, product: SECOND.product, draft: SECOND.draft });
console.log(`\nCampaña de ${SECOND.business} creada: ${second.title}`);
for (const url of SECOND.clips) {
  try {
    const s = await api(`/api/campaigns/${second._id}/submissions`, { creator: SECOND.creator, url, agent: true });
    console.log(`  ${SECOND.creator}: ${s.views.toLocaleString("es-MX")} vistas, ${s.review}`);
  } catch (error) {
    console.log(`  ${url}: no se pudo enviar (${error.message})`);
  }
}

console.log(`\nTablero del negocio: ${SITE}/negocio/${campaign._id}`);
console.log(`Vista del creador:   ${SITE}/creador/${campaign._id}`);
console.log('Para ver el tablero, entra como negocio con el nombre "Sabuezo".');
