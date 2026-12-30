import { randomUUID } from "node:crypto";

import { Binary } from "mongodb";

import type { Collections, ImageDocument } from "@/lib/server/collections";
import { badRequest, HttpError, text } from "@/lib/server/http";
import type { Organization, QuestionImage, Staff } from "@/lib/types";

const MAX_BYTES = 1_500_000;
const MAX_SIDE = 4000;
const MAX_IMAGES = 3000;
const ALT_LENGTH = 300;
const OWN_IMAGE = /^\/api\/images\/([0-9a-f-]{36})$/;

type Picture = Pick<ImageDocument, "type" | "width" | "height">;

/**
 * Works out what a file really is from its own bytes, whatever its name or
 * Content-Type say. SVG is left out on purpose: it can carry scripts.
 */
export function inspectImage(bytes: Buffer): Picture | null {
  if (bytes.length > 24 && bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) && bytes.toString("latin1", 12, 16) === "IHDR") {
    return { type: "image/png", width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    let at = 2;
    while (at + 9 < bytes.length && bytes[at] === 0xff) {
      const marker = bytes[at + 1];
      // The frame header holds the size. C4, C8 and CC sit in the same range but mean other things.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: "image/jpeg", height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
      }
      at += marker === 0xff ? 1 : 2 + bytes.readUInt16BE(at + 2);
    }
    return null;
  }
  if (bytes.length > 30 && bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    const kind = bytes.toString("latin1", 12, 16);
    if (kind === "VP8X") return { type: "image/webp", width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
    if (kind === "VP8L") {
      const size = bytes.readUInt32LE(21);
      return { type: "image/webp", width: (size & 0x3fff) + 1, height: ((size >> 14) & 0x3fff) + 1 };
    }
    if (kind === "VP8 ") return { type: "image/webp", width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
  }
  return null;
}

/** Reads an upload without ever holding more of it than is allowed. */
async function readBytes(request: Request): Promise<Buffer> {
  const tooBig = new HttpError(413, "This picture is too big. Use one under 1.5 MB.");
  if (Number(request.headers.get("content-length")) > MAX_BYTES) throw tooBig;
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let read = await reader?.read(); reader && read && !read.done; read = await reader.read()) {
    size += read.value.length;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw tooBig;
    }
    chunks.push(read.value);
  }
  return Buffer.concat(chunks);
}

export async function saveImage(c: Collections, org: Organization, staff: Staff, request: Request): Promise<{ src: string; width: number; height: number }> {
  const bytes = await readBytes(request);
  const picture = inspectImage(bytes);
  if (!picture || !picture.width || !picture.height) throw badRequest("Use a PNG, JPEG or WebP picture.");
  if (picture.width > MAX_SIDE || picture.height > MAX_SIDE) throw badRequest(`Use a picture up to ${MAX_SIDE} pixels wide and high.`);
  if ((await c.images.countDocuments({ orgId: org.id })) >= MAX_IMAGES) {
    throw new HttpError(409, `This account has ${MAX_IMAGES.toLocaleString("en")} pictures, which is the most it can hold.`);
  }
  const id = randomUUID();
  await c.images.insertOne({
    id, orgId: org.id, createdBy: staff.id, ...picture, bytes: bytes.length, data: new Binary(bytes), createdAt: new Date().toISOString(),
  });
  return { src: `/api/images/${id}`, width: picture.width, height: picture.height };
}

/** Reads the pictures sent with questions. Each has to be one this account uploaded, and its size comes from our own record. */
export async function readImages(c: Collections, orgId: string, values: unknown[]): Promise<(QuestionImage | undefined)[]> {
  const wanted = values.map((value) => {
    if (value === undefined || value === null) return null;
    const { alt, src } = value as { alt?: unknown; src?: unknown };
    const id = typeof src === "string" ? OWN_IMAGE.exec(src)?.[1] : undefined;
    if (!id) throw badRequest("Choose the picture again.");
    return { id, alt: text(alt, "Picture description", ALT_LENGTH, { optional: true }) };
  });
  const ids = wanted.flatMap((image) => image?.id ?? []);
  const found = ids.length
    ? await c.images.find({ orgId, id: { $in: ids } }).project<Pick<ImageDocument, "id" | "width" | "height">>({ _id: 0, id: 1, width: 1, height: 1 }).toArray()
    : [];
  return wanted.map((image) => {
    if (!image) return undefined;
    const size = found.find((item) => item.id === image.id);
    if (!size) throw badRequest("Choose the picture again.");
    return { src: `/api/images/${image.id}`, alt: image.alt, width: size.width, height: size.height };
  });
}
