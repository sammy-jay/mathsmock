import { createHmac, timingSafeEqual } from "node:crypto";

import { HttpError } from "@/lib/server/http";

const API = () => process.env.PAYSTACK_API_URL?.trim() || "https://api.paystack.co";
const key = () => process.env.PAYSTACK_SECRET_KEY?.trim() ?? "";
const TIMEOUT_MS = 15_000;

async function call<T>(path: string, body?: unknown): Promise<T> {
  let reply: { status?: boolean; message?: string; data?: T };
  try {
    const response = await fetch(`${API()}${path}`, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    reply = await response.json();
  } catch (error) {
    console.error("Paystack could not be reached:", error);
    throw new HttpError(502, "Paystack can’t be reached right now. Try again in a few minutes.");
  }
  if (!reply.status || !reply.data) {
    console.error("Paystack refused a request:", reply.message);
    throw new HttpError(502, "Paystack didn’t accept this payment. Try again, or pay by bank transfer.");
  }
  return reply.data;
}

/** Starts a payment and returns the page where the customer pays. */
export async function startPayment(input: { email: string; amount: number; reference: string; callbackUrl: string; invoiceNumber: string }): Promise<string> {
  const { authorization_url: url } = await call<{ authorization_url: string }>("/transaction/initialize", {
    email: input.email,
    amount: input.amount,
    currency: "NGN",
    reference: input.reference,
    callback_url: input.callbackUrl,
    metadata: { invoice: input.invoiceNumber },
  });
  return url;
}

export type PaystackPayment = { status: string; reference: string; amount: number; currency: string; paid_at?: string | null };

/** Asks Paystack what really happened. Nothing else is taken as proof of payment. */
export const checkPayment = (reference: string): Promise<PaystackPayment> =>
  call<PaystackPayment>(`/transaction/verify/${encodeURIComponent(reference)}`);

/** Whether a webhook was signed with our key. */
export function isFromPaystack(body: string, signature: string | null): boolean {
  if (!key() || !signature) return false;
  const expected = createHmac("sha512", key()).update(body).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}
