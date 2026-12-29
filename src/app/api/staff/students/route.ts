import { createStudents, issuePins, requireSeats, studentSummary } from "@/lib/server/accounts";
import { requireClasses } from "@/lib/server/classes";
import { badRequest, idList, readBody, route, text } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";

const BATCH = 100;

/** Enrols students and returns their PINs, which cannot be looked up again. */
export const POST = route(async (request) => {
  const context = await requireStaff();
  const { c, isOwner, org } = context;
  const body = await readBody(request);
  if (!Array.isArray(body.names) || !body.names.length) throw badRequest("Enter at least one name.");
  if (body.names.length > BATCH) throw badRequest(`Add up to ${BATCH} students at a time.`);
  const names = body.names.map((name) => text(name, "Each name", 80));
  const classIds = idList(body.classIds, "Class list", 50);
  if (!isOwner && !classIds.length) throw badRequest("Choose a class for these students.");
  await requireClasses(context, classIds);
  await requireSeats(c, org, names.length);

  const students = await createStudents(c, org, names, classIds);
  const credentials = await issuePins(c, students);
  return Response.json({ students: students.map((student) => ({ ...studentSummary(student), hasPin: true })), credentials }, { status: 201 });
});
