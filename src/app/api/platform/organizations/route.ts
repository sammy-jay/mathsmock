import { randomUUID } from "node:crypto";

import { createStaff } from "@/lib/server/accounts";
import { newOrganizationCode } from "@/lib/server/crypto";
import { email, HttpError, integer, oneOf, readBody, route, text } from "@/lib/server/http";
import { sendInvite } from "@/lib/server/invites";
import { requirePlatformOwner } from "@/lib/server/session";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { Organization } from "@/lib/types";

const KINDS = ["school", "centre", "family"] as const;

export const POST = route(async (request) => {
  const c = await requirePlatformOwner();
  const body = await readBody(request);
  const name = text(body.name, "Name", 120);
  const kind = oneOf(body.kind, "type of account", KINDS);
  const studentLimit = integer(body.studentLimit, "Student limit", 1, 20000);
  const ownerName = text(body.ownerName, "Owner’s name", 80);
  const ownerEmail = email(body.ownerEmail);
  const phone = text(body.phone, "Phone number", 40, { optional: true });
  if (await c.staff.findOne({ email: ownerEmail })) {
    throw new HttpError(409, "This email already has a MathsMock account. Use a different one.");
  }

  let code = newOrganizationCode();
  while (await c.organizations.findOne({ code })) code = newOrganizationCode();
  const now = new Date().toISOString();
  const organization: Organization = {
    id: randomUUID(), name, kind, code, status: "active", studentLimit, nextStudentNumber: 1,
    hiddenQuestionIds: [], settings: DEFAULT_SETTINGS, createdAt: now, ...(phone ? { phone } : {}),
  };
  const owner = await createStaff(c, { orgId: organization.id, name: ownerName, email: ownerEmail, role: "owner" });
  await c.organizations.insertOne({ ...organization });
  // A parent has one group to manage, so it is ready before they first sign in.
  if (kind === "family") {
    await c.classes.insertOne({ id: randomUUID(), orgId: organization.id, name: "My children", teacherIds: [owner.id], createdAt: now });
  }
  if (typeof body.requestId === "string") {
    await c.requests.updateOne({ id: body.requestId }, { $set: { status: "approved" } });
  }
  return Response.json({ id: organization.id, ...(await sendInvite(c, owner, name)) }, { status: 201 });
});
