import { settlePayment } from "@/lib/server/billing";
import { collections } from "@/lib/server/collections";
import { HttpError, route } from "@/lib/server/http";
import { isFromPaystack } from "@/lib/server/paystack";

/** Paystack's own message that a payment was made. It arrives even if the customer closes the page. */
export const POST = route(async (request) => {
  const body = await request.text();
  if (!isFromPaystack(body, request.headers.get("x-paystack-signature"))) throw new HttpError(401, "This message is not from Paystack.");
  const { data, event } = JSON.parse(body) as { event?: string; data?: { reference?: string } };
  if (event === "charge.success" && data?.reference) {
    try {
      await settlePayment(await collections(), data.reference);
    } catch (error) {
      // A payment that isn't for one of our invoices will never be. Anything else is worth Paystack trying again.
      if (!(error instanceof HttpError && error.status === 404)) throw error;
    }
  }
  return Response.json({ ok: true });
});
