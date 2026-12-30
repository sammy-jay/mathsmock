import { randomUUID } from "node:crypto";

import { backupFiles, backupFolder } from "@/lib/server/backup";
import type { Collections } from "@/lib/server/collections";
import { backupKeepDays, backupStorage } from "@/lib/server/config";
import { report } from "@/lib/server/report";
import { deleteFile, putFile } from "@/lib/server/s3";
import type { BackupRecord } from "@/lib/types";

/** Copies the database to the backup storage, then deletes backups that are past their time. */
export async function runBackup(c: Collections): Promise<BackupRecord | null> {
  const storage = backupStorage();
  if (!storage) return null;
  const started = new Date();
  const folder = backupFolder(started);
  const record: BackupRecord = { id: randomUUID(), startedAt: started.toISOString(), finishedAt: "", ok: false, documents: 0, bytes: 0, files: [] };
  try {
    for await (const file of backupFiles(c.db)) {
      const key = `${folder}/${file.name}`;
      await putFile(storage, key, file.body);
      record.files.push(key);
      record.documents += file.documents;
      record.bytes += file.body.length;
    }
    record.ok = true;
  } catch (error) {
    record.error = error instanceof Error ? error.message.slice(0, 300) : "Unknown error";
    report(error, "backup");
  }
  record.finishedAt = new Date().toISOString();
  await c.backups.insertOne({ ...record });
  if (record.ok) {
    await deleteOld(c, storage, new Date(started.getTime() - backupKeepDays() * 86_400_000)).catch((error: unknown) => report(error, "backup clean-up"));
  }
  return record;
}

async function deleteOld(c: Collections, storage: NonNullable<ReturnType<typeof backupStorage>>, before: Date): Promise<void> {
  const old = await c.backups.find({ startedAt: { $lt: before.toISOString() } }).toArray();
  for (const record of old) {
    for (const file of record.files) await deleteFile(storage, file);
    await c.backups.deleteOne({ id: record.id });
  }
}
