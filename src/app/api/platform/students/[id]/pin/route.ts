import { issuePins } from "@/lib/server/accounts";
import { notFound, route } from "@/lib/server/http";
import { requirePlatformOwner } from "@/lib/server/session";

export const POST = route(async (_request, context: { params: Promise<{ id: string }> }) => {
  const c = await requirePlatformOwner();
  const { id } = await context.params;
  const student = await c.students.findOne({ id, status: "active" });
  if (!student) throw notFound("Student not found.");
  return Response.json({ credentials: await issuePins(c, [student]) }, { status: 201 });
});
