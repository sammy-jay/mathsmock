import { settleInvoice } from "@/lib/server/billing";
import { HttpError, notFound, oneOf, readBody, route, text } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

/** Records money that arrived outside Paystack, or cancels an invoice. */
export const PATCH = route(async (request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const body = await readBody(request);
  const status = oneOf(body.status, "status", ["paid", "void"] as const);
  const invoice = await c.invoices.findOne({ id });
  if (!invoice) throw notFound("Invoice not found.");
  if (invoice.status === "paid") throw new HttpError(409, "This invoice has already been paid.");
  if (status === "void") {
    await c.invoices.updateOne({ id, status: "due" }, { $set: { status } });
    return Response.json({ ok: true });
  }
  if (!(await c.organizations.findOne({ id: invoice.orgId }))) throw notFound("The account this invoice is for has been deleted.");
  const paid = await settleInvoice(c, id, {
    method: oneOf(body.method, "way of paying", ["transfer", "cash", "other"] as const),
    reference: text(body.reference, "Reference", 120, { optional: true }),
  });
  return Response.json({ invoice: paid });
});
