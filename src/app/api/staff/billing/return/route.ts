import { settlePayment } from "@/lib/server/billing";
import { collections } from "@/lib/server/collections";
import { HttpError, route } from "@/lib/server/http";
import { report } from "@/lib/server/report";

/** Where Paystack sends the customer back to. The payment is checked with Paystack, so nothing in the address is trusted. */
export const GET = route(async (request) => {
  const reference = new URL(request.url).searchParams.get("reference") ?? "";
  let result: "paid" | "pending" | "failed" = "pending";
  try {
    if (reference) result = await settlePayment(await collections(), reference);
  } catch (error) {
    // Paystack also tells us directly, so a payment that was made will still be counted.
    if (!(error instanceof HttpError)) report(error, "billing");
  }
  return new Response(null, { status: 303, headers: { Location: `/staff?payment=${result}#billing` } });
});
