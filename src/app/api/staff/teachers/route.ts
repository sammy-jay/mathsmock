import { inviteStaff, staffSummary } from "@/lib/server/accounts";
import { email, oneOf, readBody, route, text } from "@/lib/server/http";
import { requireOwner } from "@/lib/server/session";

export const POST = route(async (request) => {
  const { c, org } = await requireOwner();
  const body = await readBody(request);
  const { staff, token } = await inviteStaff(c, {
    orgId: org.id,
    name: text(body.name, "Name", 80),
    email: email(body.email),
    role: oneOf(body.role ?? "teacher", "role", ["teacher", "owner"] as const),
  });
  return Response.json({ teacher: staffSummary(staff), token }, { status: 201 });
});
