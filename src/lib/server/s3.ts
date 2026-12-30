import { createHash, createHmac } from "node:crypto";

import type { Storage } from "@/lib/server/config";

/* The two calls that backups need from S3-style storage (Amazon S3, Cloudflare R2,
   Backblaze B2 and others), signed with AWS Signature Version 4. */

const TIMEOUT_MS = 60_000;
const sha256 = (value: string | Buffer) => createHash("sha256").update(value).digest("hex");
const hmac = (key: string | Buffer, value: string) => createHmac("sha256", key).update(value).digest();
const encodePath = (path: string) =>
  path.split("/").map((part) => encodeURIComponent(part).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)).join("/");

export function signedHeaders(storage: Storage, method: string, url: URL, body: Buffer, now: Date): Record<string, string> {
  const time = now.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const scope = `${time.slice(0, 8)}/${storage.region}/s3/aws4_request`;
  const signed = { host: url.host, "x-amz-content-sha256": sha256(body), "x-amz-date": time };
  const names = Object.keys(signed).join(";");
  const canonical = [method, url.pathname, "", ...Object.entries(signed).map(([name, value]) => `${name}:${value}`), "", names, signed["x-amz-content-sha256"]].join("\n");
  const key = ["s3", "aws4_request"].reduce<Buffer>((secret, part) => hmac(secret, part), hmac(hmac(`AWS4${storage.secretAccessKey}`, time.slice(0, 8)), storage.region));
  const signature = hmac(key, ["AWS4-HMAC-SHA256", time, scope, sha256(canonical)].join("\n")).toString("hex");
  return {
    "x-amz-content-sha256": signed["x-amz-content-sha256"],
    "x-amz-date": time,
    Authorization: `AWS4-HMAC-SHA256 Credential=${storage.accessKeyId}/${scope}, SignedHeaders=${names}, Signature=${signature}`,
  };
}

async function send(storage: Storage, method: "PUT" | "DELETE", key: string, body: Buffer = Buffer.alloc(0)): Promise<void> {
  const url = new URL(`${storage.endpoint}/${encodePath(`${storage.bucket}/${key}`)}`);
  const response = await fetch(url, {
    method,
    headers: signedHeaders(storage, method, url, body, new Date()),
    ...(method === "PUT" ? { body: new Uint8Array(body) } : {}),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Backup storage refused ${method} (${response.status}): ${(await response.text()).slice(0, 200)}`);
}

export const putFile = (storage: Storage, key: string, body: Buffer) => send(storage, "PUT", key, body);
export const deleteFile = (storage: Storage, key: string) => send(storage, "DELETE", key);
