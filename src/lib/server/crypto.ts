import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 32;

function derive(secret: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(secret, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/** Slow, salted hash for passwords and PINs. */
export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("base64url")}.${(await derive(secret, salt)).toString("base64url")}`;
}

const ABSENT = `${Buffer.alloc(16).toString("base64url")}.${Buffer.alloc(KEY_LENGTH).toString("base64url")}`;

/**
 * Takes as long for an account that does not exist as for one that does, so
 * response times do not reveal who is enrolled.
 */
export async function verifySecret(secret: string, stored: string | undefined): Promise<boolean> {
  const [salt, key] = (stored ?? ABSENT).split(".");
  const expected = Buffer.from(key, "base64url");
  const actual = await derive(secret, Buffer.from(salt, "base64url"));
  return expected.length === actual.length && timingSafeEqual(actual, expected) && stored !== undefined;
}

export const newToken = (): string => randomBytes(32).toString("base64url");
export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");
export const newPin = (): string => String(randomInt(0, 1_000_000)).padStart(6, "0");

// No vowels or look-alikes: codes are read aloud and typed from paper.
const CODE_LETTERS = "BCDFGHJKMNPQRTVWXY";
export const newOrganizationCode = (): string =>
  Array.from({ length: 3 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join("") + randomInt(2, 10);
