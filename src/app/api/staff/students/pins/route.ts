import { issuePins } from "@/lib/server/accounts";
import { badRequest, idList, notFound, readBody, route } from "@/lib/server/http";
import { requireStaff, studentScope } from "@/lib/server/session";
import type { Student } from "@/lib/types";

export const POST = route(async (request) => {
  const context = await requireStaff();
  const ids = idList((await readBody(request)).studentIds, "Student list", 100);
  if (!ids.length) throw badRequest("Choose at least one student.");
  const students = await context.c.students
    .find({ $and: [await studentScope(context), { id: { $in: ids }, status: "active" }] })
    .project<Student>({ _id: 0 })
    .sort({ name: 1 })
    .toArray();
  if (students.length !== ids.length) throw notFound("One of these students is not in your classes.");
  return Response.json({ credentials: await issuePins(context.c, students) }, { status: 201 });
});
