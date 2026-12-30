import { LEVELS } from "@/lib/levels";
import { badRequest, HttpError, idList, oneOf, text } from "@/lib/server/http";
import { classScope, type StaffContext } from "@/lib/server/session";

export async function readClass({ c, org }: StaffContext, body: Record<string, unknown>, ownId?: string) {
  const name = text(body.name, "Class name", 80);
  const teacherIds = idList(body.teacherIds ?? [], "Teacher list", 200);
  const [found, sameName] = await Promise.all([
    c.staff.countDocuments({ orgId: org.id, id: { $in: teacherIds }, status: { $ne: "removed" } }),
    c.classes.findOne({ orgId: org.id, name, id: { $ne: ownId ?? "" } }),
  ]);
  if (found !== teacherIds.length) throw badRequest("One of the chosen teachers is no longer on your team.");
  if (sameName) throw new HttpError(409, `You already have a class called ${name}.`);
  // Null is a choice too: the class mixes years. Leaving it out keeps what is there.
  const level = body.level ? oneOf(body.level, "year", LEVELS) : null;
  return { name, teacherIds, ...(body.level === undefined ? {} : { level }) };
}

/** Refuses classes that this member of staff does not teach, or that are not in their organization. */
export async function requireClasses(context: StaffContext, ids: string[]): Promise<void> {
  if (!ids.length) return;
  const found = await context.c.classes.countDocuments({ ...classScope(context), id: { $in: ids } });
  if (found !== ids.length) throw new HttpError(403, "You can only choose classes you teach.");
}
