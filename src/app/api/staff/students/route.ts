import { createStudents, issuePins, readNames, requireSeats, studentSummary } from "@/lib/server/accounts";
import { requireClasses } from "@/lib/server/classes";
import { badRequest, idList, readBody, route } from "@/lib/server/http";
import { requireStaff } from "@/lib/server/session";

/** Enrols students and returns their PINs, which cannot be looked up again. */
export const POST = route(async (request) => {
  const context = await requireStaff();
  const { c, isOwner, org } = context;
  const body = await readBody(request);
  const names = readNames(body.names);
  const classIds = idList(body.classIds, "Class list", 50);
  if (!isOwner && !classIds.length) throw badRequest("Choose a class for these students.");
  await requireClasses(context, classIds);
  await requireSeats(c, org, names.length);

  const students = await createStudents(c, org, names, classIds);
  const credentials = await issuePins(c, students);
  return Response.json({ students: students.map((student) => ({ ...studentSummary(student), hasPin: true })), credentials }, { status: 201 });
});
