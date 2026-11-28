import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as { _bountyMongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Falta MONGODB_URI");
  globalForMongo._bountyMongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect();
  try {
    const client = await globalForMongo._bountyMongo;
    return client.db(process.env.MONGODB_DB || "bounty_si");
  } catch (error) {
    globalForMongo._bountyMongo = undefined;
    throw error;
  }
}
