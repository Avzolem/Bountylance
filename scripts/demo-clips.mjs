// Agrega clips de otros creadores a la campaña más reciente de un negocio, para que el
// reparto del demo tenga competencia. Los clips de ejemplo son videos públicos de terceros.
//
// Uso:
//   npm run demo:clips                      (negocio "Sabuezo", clips de ejemplo)
//   npm run demo:clips -- "Nombre=https://…" "https://…"
//   DEMO_BUSINESS="Otro negocio" npm run demo:clips
const SITE = process.env.DEMO_URL || "https://bountylance.vercel.app";
const BUSINESS = process.env.DEMO_BUSINESS || "Sabuezo";

const EXAMPLES = [
  "Mariana Tech=https://www.youtube.com/shorts/TWKvYnz6mL0",
  "Luis Seguro=https://www.youtube.com/shorts/BqYlGRpCRzQ",
];

const res = await fetch(`${SITE}/api/campaigns?business=${encodeURIComponent(BUSINESS)}`, { cache: "no-store" });
const campaigns = await res.json();
const campaign = Array.isArray(campaigns) ? campaigns.find((c) => c.open) : null;
if (!campaign) {
  console.error(`No hay una campaña abierta del negocio "${BUSINESS}". Créala primero.`);
  process.exit(1);
}
console.log(`Campaña: ${campaign.title}`);

const clips = process.argv.slice(2).length ? process.argv.slice(2) : EXAMPLES;
for (const [i, arg] of clips.entries()) {
  const [creator, url] = arg.includes("=") ? arg.split(/=(.+)/) : [`Creador ${i + 1}`, arg];
  const r = await fetch(`${SITE}/api/campaigns/${campaign._id}/submissions`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-demo-key": process.env.DEMO_KEY ?? "" },
    body: JSON.stringify({ creator, url }),
  });
  const s = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.log(`\n${creator}: no se pudo enviar (${s.error || r.status})`);
    continue;
  }
  console.log(`\n${creator}: ${s.views.toLocaleString("es-MX")} vistas, ${s.review}. Cupón ${s.coupon}`);
  console.log(`  SI: ${s.reason}`);
  for (const c of s.checks ?? []) console.log(`  [${c.status}] ${c.rule}: ${c.evidence}`);
}
console.log(`\nTablero: ${SITE}/negocio/${campaign._id}`);
