import { getDatabase, initializeDatabase } from "@/lib/mongodb";
import type {
  AccessRequest,
  Attempt,
  ClassGroup,
  Exam,
  Organization,
  Question,
  Staff,
  Student,
  TeacherMessage,
} from "@/lib/types";

export type SessionDocument = {
  tokenHash: string;
  kind: "staff" | "student";
  userId: string;
  orgId: string;
  expiresAt: Date;
};
export type InviteDocument = { tokenHash: string; staffId: string; orgId: string; expiresAt: Date };
export type ThrottleDocument = { key: string; count: number; expiresAt: Date };

export async function collections() {
  const db = await getDatabase();
  await initializeDatabase(db);
  return {
    db,
    organizations: db.collection<Organization>("organizations"),
    staff: db.collection<Staff>("staff"),
    classes: db.collection<ClassGroup>("classes"),
    students: db.collection<Student>("students"),
    exams: db.collection<Exam>("exams"),
    questions: db.collection<Question>("questions"),
    attempts: db.collection<Attempt>("attempts"),
    messages: db.collection<TeacherMessage>("messages"),
    sessions: db.collection<SessionDocument>("sessions"),
    invites: db.collection<InviteDocument>("invites"),
    throttles: db.collection<ThrottleDocument>("throttles"),
    requests: db.collection<AccessRequest>("accessRequests"),
  };
}
export type Collections = Awaited<ReturnType<typeof collections>>;
