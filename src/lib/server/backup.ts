import { promisify } from "node:util";
import { gunzip, gzip } from "node:zlib";

import { BSON, type Db, type Document } from "mongodb";

/* A backup is one folder of gzipped files. Each file holds some of one collection,
   one record to a line, in MongoDB's own Extended JSON. This file imports nothing
   from the app, so that scripts/backup.mjs and scripts/restore.mjs can use it too. */

const zip = promisify(gzip);
const unzip = promisify(gunzip);

/** Sign-ins, links and counters are only good for a short while, and are left out. */
const PASSING = new Set(["sessions", "invites", "throttles", "errors", "backups"]);
/** How much a file holds before the next one starts, before compression. */
const PART_BYTES = 8_000_000;

export type BackupFile = { name: string; body: Buffer; documents: number };

/** Reads the whole database, a file at a time, so that it never has to fit in memory. */
export async function* backupFiles(db: Db): AsyncGenerator<BackupFile> {
  const names = (await db.listCollections({}, { nameOnly: true }).toArray())
    .map((item) => item.name).filter((name) => !PASSING.has(name) && !name.startsWith("system.")).sort();
  const counts: Record<string, number> = {};
  for (const name of names) {
    let lines: string[] = [];
    let size = 0;
    let part = 0;
    const file = async (): Promise<BackupFile> => {
      const body = await zip(lines.join("\n"));
      const documents = lines.length;
      lines = [];
      size = 0;
      return { name: `${name}.${String(++part).padStart(4, "0")}.jsonl.gz`, body, documents };
    };
    counts[name] = 0;
    for await (const document of db.collection(name).find()) {
      const line = BSON.EJSON.stringify(document, { relaxed: false });
      lines.push(line);
      size += line.length;
      counts[name]++;
      if (size >= PART_BYTES) yield await file();
    }
    if (lines.length) yield await file();
  }
  // Written last, so a folder without it is a backup that never finished.
  yield { name: "manifest.json", body: Buffer.from(JSON.stringify({ madeAt: new Date().toISOString(), collections: counts }, null, 2)), documents: 0 };
}

export const backupFolder = (at: Date): string => `mathsmock-${at.toISOString().slice(0, 19).replace(/[:T]/g, "-")}`;

/** Puts one file back. Its collection is the part of the name before the first dot. */
export async function restoreFile(db: Db, name: string, body: Buffer): Promise<number> {
  const documents = (await unzip(body)).toString("utf8").split("\n").filter(Boolean)
    .map((line) => BSON.EJSON.parse(line, { relaxed: false }) as Document);
  if (documents.length) await db.collection(name.split(".")[0]).insertMany(documents, { ordered: false });
  return documents.length;
}
