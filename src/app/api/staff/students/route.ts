import { createStudents, issuePins, readNewStudents, requireSeats, studentSummary } from "@/lib/server/accounts";
import { requirePaid } from "@/lib/server/billing";
import { requireClasses } from "@/lib/server/classes";
import { badRequest, idList, readBody, route } from "@/lib/server/http";
import { sendLogins } from "@/lib/server/invites";
import { requireStaff } from "@/lib/server/session";

/** Enrols students and returns their PINs, which cannot be looked up again. */
export const POST = route(async (request) => {
  const context = await requireStaff();
  const { c, isOwner, org } = context;
  const body = await readBody(request);
  const people = readNewStudents(body.names);
  const classIds = idList(body.classIds, "Class list", 50);
  if (!isOwner && !classIds.length) throw badRequest("Choose a class for these students.");
  await requireClasses(context, classIds);
  requirePaid(org);
  await requireSeats(c, org, people.length);

  const students = await createStudents(c, org, people, classIds);
  const credentials = await issuePins(c, students);
  return Response.json({ students: students.map((student) => ({ ...studentSummary(student), hasPin: true })), credentials, emailed: body.emailLogins === true ? await sendLogins(credentials, org) : 0 }, { status: 201 });
});
