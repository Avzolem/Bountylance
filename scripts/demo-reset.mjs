// Deja la base del demo como recién sembrada: borra campañas, clips y contadores, y vuelve a cargar los ejemplos.
// Uso: npm run demo:reset
import { MongoClient } from "mongodb";

const SITE = process.env.DEMO_URL || "https://bountylance.vercel.app";

if (!process.env.MONGODB_URI) {
  console.error("Falta MONGODB_URI. Corre el comando desde la carpeta del proyecto, con .env.local presente.");
  process.exit(1);
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || "bounty_si");

const campaigns = await db.collection("campaigns").deleteMany({});
const submissions = await db.collection("submissions").deleteMany({});
await db.collection("usage").deleteMany({});
await client.close();
console.log(`Borrado: ${campaigns.deletedCount} campañas y ${submissions.deletedCount} clips.`);

const res = await fetch(`${SITE}/api/seed`, { method: "POST", headers: { "x-demo-key": process.env.DEMO_KEY ?? "" } });
const body = await res.json().catch(() => ({}));
console.log(res.ok ? `Listo: ${body.created} campañas de ejemplo cargadas en ${SITE}.` : `No se pudo sembrar: ${res.status}`);
