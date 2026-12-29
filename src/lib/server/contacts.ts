import type { StudentContext } from "@/lib/server/session";
import type { ClassGroup, Contact, Staff } from "@/lib/types";

/** The staff a student may write to: whoever teaches them, or an owner if nobody does yet. */
export async function contactsFor({ c, org, student }: StudentContext): Promise<Contact[]> {
  const classes = await c.classes.find({ orgId: org.id, id: { $in: student.classIds } }).project<ClassGroup>({ _id: 0 }).toArray();
  const find = (filter: object) => c.staff
    .find({ orgId: org.id, status: "active", ...filter })
    .project<Pick<Staff, "id" | "name">>({ _id: 0, id: 1, name: 1 })
    .sort({ name: 1 })
    .toArray();
  const teachers = await find({ id: { $in: classes.flatMap((item) => item.teacherIds) } });
  return teachers.length ? teachers : find({ role: "owner" });
}
