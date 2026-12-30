import { paystackReady } from "@/lib/server/config";
import { route } from "@/lib/server/http";
import { platformSettings } from "@/lib/server/platform";
import { requireOwner } from "@/lib/server/session";
import type { BillingData, Invoice } from "@/lib/types";

export const GET = route(async () => {
  const { c, org } = await requireOwner();
  const [{ bank, business, plans }, invoices, activeStudents] = await Promise.all([
    platformSettings(c),
    c.invoices.find({ orgId: org.id, status: { $ne: "void" } }).project<Invoice>({ _id: 0 }).sort({ createdAt: -1 }).limit(100).toArray(),
    c.students.countDocuments({ orgId: org.id, status: "active" }),
  ]);
  const data: BillingData = {
    paidUntil: org.paidUntil, studentLimit: org.studentLimit, activeStudents, plans, bank, business,
    invoices: invoices.map((invoice) => ({ ...invoice, references: [] })),
    canPayOnline: paystackReady(),
  };
  return Response.json(data);
});
