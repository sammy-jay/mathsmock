import { existsSync } from "node:fs";

import { MongoClient } from "mongodb";

/** Connects with the same settings as the app. .env.local wins over .env, as it does in Next.js. */
export async function openDatabase(name) {
  for (const file of [".env.local", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set.");
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 10_000 }).connect();
  return { client, db: client.db(name || process.env.MONGODB_DB || "mathsmock") };
}

export function stop(error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
