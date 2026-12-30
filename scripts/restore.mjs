/* Puts a backup into an empty database:  npm run restore -- <folder> [database name]
   It never writes over existing records. To go back to an old copy, restore it into
   a new database name, check it, then point MONGODB_DB at it. */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { restoreFile } from "../src/lib/server/backup.ts";
import { openDatabase, stop } from "./database.mjs";

async function main() {
  const [folder, name] = process.argv.slice(2);
  if (!folder) throw new Error("Say which folder to restore: npm run restore -- <folder> [database name]");
  const files = await readdir(folder);
  if (!files.includes("manifest.json")) throw new Error("This backup has no manifest.json, so it never finished. Use another one.");
  const { collections } = JSON.parse(await readFile(path.join(folder, "manifest.json"), "utf8"));
  const { client, db } = await openDatabase(name);
  try {
    for (const { name: existing } of await db.listCollections({}, { nameOnly: true }).toArray()) {
      if (await db.collection(existing).findOne()) throw new Error(`The database "${db.databaseName}" already has records in it. Restore into a new database name.`);
    }
    const restored = {};
    for (const file of files.filter((item) => item.endsWith(".jsonl.gz")).sort()) {
      const collection = file.split(".")[0];
      restored[collection] = (restored[collection] ?? 0) + await restoreFile(db, file, await readFile(path.join(folder, file)));
    }
    const wrong = Object.keys(collections).filter((item) => (restored[item] ?? 0) !== collections[item]);
    if (wrong.length) throw new Error(`These don't match the manifest: ${wrong.join(", ")}. Some files may be missing.`);
    console.log(`Restored ${Object.values(restored).reduce((sum, count) => sum + count, 0)} records into "${db.databaseName}".`);
  } finally {
    await client.close();
  }
}
main().catch(stop);
