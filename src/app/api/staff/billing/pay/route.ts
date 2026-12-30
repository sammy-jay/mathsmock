import { newReference } from "@/lib/server/billing";
import { appUrl, paystackReady } from "@/lib/server/config";
import { HttpError, notFound, readBody, route, text } from "@/lib/server/http";
import { startPayment } from "@/lib/server/paystack";
import { requireOwner } from "@/lib/server/session";
import { throttle } from "@/lib/server/throttle";

/** Starts paying an invoice on Paystack. Card and bank details are only ever typed on Paystack's own page. */
export const POST = route(async (request) => {
  const { c, org, staff } = await requireOwner();
  if (!paystackReady()) throw new HttpError(503, "Online payment isn’t available yet. Pay by bank transfer instead.");
  const id = text((await readBody(request)).invoiceId, "Invoice", 100);
  const invoice = await c.invoices.findOne({ id, orgId: org.id, status: "due" });
  if (!invoice) throw notFound("This invoice has been paid or cancelled.");
  await throttle(c, `pay:${org.id}`, 20, 60);
  const reference = newReference(invoice);
  // Saved first, so that no payment can arrive for a reference we don't know.
  await c.invoices.updateOne({ id }, { $push: { references: reference } });
  const url = await startPayment({
    email: staff.email, amount: invoice.amount, reference, invoiceNumber: invoice.number,
    callbackUrl: `${appUrl() || new URL(request.url).origin}/api/staff/billing/return`,
  });
  return Response.json({ url });
});
