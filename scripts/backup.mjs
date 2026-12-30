/* Copies the whole database into a folder:  npm run backup [-- folder]
   The files hold children's names and results, so keep them somewhere private. */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { backupFiles, backupFolder } from "../src/lib/server/backup.ts";
import { openDatabase, stop } from "./database.mjs";

async function main() {
  const { client, db } = await openDatabase();
  try {
    const folder = path.join(process.argv[2] ?? "backups", backupFolder(new Date()));
    await mkdir(folder, { recursive: true });
    let documents = 0;
    for await (const file of backupFiles(db)) {
      await writeFile(path.join(folder, file.name), file.body);
      documents += file.documents;
    }
    console.log(`Saved ${documents} records from "${db.databaseName}" to ${folder}`);
  } finally {
    await client.close();
  }
}
main().catch(stop);
