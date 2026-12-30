import { databaseErrorResponse } from "@/lib/mongodb";

/** An expected failure whose message is safe to show to the person using the app. */
export class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export const badRequest = (message: string) => new HttpError(400, message);
export const notFound = (message: string) => new HttpError(404, message);

/** Wraps a route so that it can throw HttpError and never leaks internals. */
export function route<Context>(handler: (request: Request, context: Context) => Promise<Response>) {
  return async (request: Request, context: Context): Promise<Response> => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof HttpError) return Response.json({ error: error.message }, { status: error.status });
      return databaseErrorResponse(error, `${request.method} ${new URL(request.url).pathname}`);
    }
  };
}

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest("Request body must be valid JSON.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) throw badRequest("Request body must be an object.");
  return body as Record<string, unknown>;
}

export function text(value: unknown, label: string, max: number, { optional = false } = {}): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (!result && !optional) throw badRequest(`${label} is required.`);
  if (result.length > max) throw badRequest(`${label} can be up to ${max.toLocaleString("en")} characters.`);
  return result;
}

export function integer(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw badRequest(`${label} must be a whole number from ${min} to ${max}.`);
  }
  return value;
}

export function flag(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") throw badRequest(`${label} must be on or off.`);
  return value;
}

export function oneOf<T extends string>(value: unknown, label: string, allowed: readonly T[]): T {
  const match = allowed.find((item) => item === value);
  if (!match) throw badRequest(`Choose a valid ${label}.`);
  return match;
}

export function idList(value: unknown, label: string, max: number): string[] {
  if (!Array.isArray(value) || value.length > max || value.some((item) => typeof item !== "string")) {
    throw badRequest(`${label} is invalid.`);
  }
  return [...new Set(value as string[])];
}

export function email(value: unknown): string {
  const result = text(value, "Email", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result)) throw badRequest("Enter a valid email address.");
  return result;
}
