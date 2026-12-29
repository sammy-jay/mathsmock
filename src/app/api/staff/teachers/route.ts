import { createInvite, createStaff, staffSummary } from "@/lib/server/accounts";
import { email, HttpError, oneOf, readBody, route, text } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";

const ROLES = ["teacher", "owner"] as const;

export const POST = route(async (request) => {
  const { c, org } = await requireOwner();
  const body = await readBody(request);
  const name = text(body.name, "Name", 80);
  const address = email(body.email);
  const role = oneOf(body.role ?? "teacher", "role", ROLES);

  const existing = await c.staff.findOne({ email: address });
  if (existing?.orgId === org.id && existing.status !== "removed") {
    throw new HttpError(409, `${existing.name} is already on your team with this email.`);
  }
  // Someone who left can be invited back with the same email.
  if (existing?.orgId === org.id) {
    await c.staff.updateOne({ id: existing.id }, { $set: { name, role, status: "invited" }, $unset: { passwordHash: "" } });
    const teacher = { ...existing, name, role, status: "invited" as const };
    return Response.json({ teacher: staffSummary(teacher), token: await createInvite(c, teacher) }, { status: 201 });
  }
  const teacher = await createStaff(c, { orgId: org.id, name, email: address, role });
  return Response.json({ teacher: staffSummary(teacher), token: await createInvite(c, teacher) }, { status: 201 });
});
