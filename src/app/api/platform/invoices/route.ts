import { createInvoice, draftFromPlan, sendInvoice } from "@/lib/server/billing";
import { integer, notFound, readBody, route, text } from "@/lib/server/http";
import { requireOrganization } from "@/lib/server/people";
import { platformSettings } from "@/lib/server/platform";
import { requirePlatformOwner } from "@/lib/server/session";

/** Makes an invoice from a plan, or for any amount agreed with a customer. */
export const POST = route(async (request) => {
  const c = await requirePlatformOwner();
  const body = await readBody(request);
  const organization = await requireOrganization(c, text(body.orgId, "Account", 100));
  const students = integer(body.students, "Number of students", 0, 20_000);
  let draft;
  if (body.planId) {
    const plan = (await platformSettings(c)).plans.find((item) => item.id === body.planId);
    if (!plan) throw notFound("Plan not found.");
    draft = draftFromPlan(plan, students, false);
  } else {
    draft = {
      description: text(body.description, "Description", 200),
      months: integer(body.months, "Months", 0, 36),
      students,
      amount: integer(body.amount, "Amount", 100, 100_000_000_000),
      selfServed: false,
    };
  }
  const invoice = await createInvoice(c, organization, draft);
  return Response.json({ invoice, emailed: await sendInvoice(c, invoice) }, { status: 201 });
});
