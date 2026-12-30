import { createInvoice, draftFromPlan } from "@/lib/server/billing";
import { badRequest, integer, notFound, readBody, route } from "@/lib/server/http";
import { platformSettings } from "@/lib/server/platform";
import { requireOwner } from "@/lib/server/session";
import { throttle } from "@/lib/server/throttle";

/** An owner chooses a plan, which makes an invoice for them to pay. */
export const POST = route(async (request) => {
  const { c, org } = await requireOwner();
  const body = await readBody(request);
  const plan = (await platformSettings(c)).plans.find((item) => item.id === body.planId);
  if (!plan) throw notFound("This plan is no longer offered. Choose another one.");
  const students = integer(body.students, "Number of students", 1, 20_000);
  const active = await c.students.countDocuments({ orgId: org.id, status: "active" });
  if (students < active) throw badRequest(`You have ${active} students. Choose at least that many, or remove some first.`);
  await throttle(c, `invoices:${org.id}`, 20, 60);
  // Choosing again replaces the choice before it, so that unpaid ones don't pile up.
  await c.invoices.updateMany({ orgId: org.id, selfServed: true, status: "due" }, { $set: { status: "void" } });
  const invoice = await createInvoice(c, org, draftFromPlan(plan, students, true));
  return Response.json({ invoice }, { status: 201 });
});
