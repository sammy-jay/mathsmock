import type { Binary } from "mongodb";

import { getDatabase, initializeDatabase } from "@/lib/mongodb";
import type {
  AccessRequest,
  Attempt,
  BackupRecord,
  ClassGroup,
  ErrorReport,
  Exam,
  Invoice,
  Organization,
  PlatformSettings,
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
export type ImageDocument = {
  id: string;
  orgId: string;
  createdBy: string;
  type: string;
  width: number;
  height: number;
  bytes: number;
  data: Binary;
  createdAt: string;
};
/** Things that exist once for the whole platform, each under its own name. */
type PlatformDocument = { id: "settings" } & Partial<PlatformSettings>;
type CounterDocument = { id: "invoices"; next: number };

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
    images: db.collection<ImageDocument>("images"),
    invoices: db.collection<Invoice>("invoices"),
    platform: db.collection<PlatformDocument>("platform"),
    counters: db.collection<CounterDocument>("counters"),
    errors: db.collection<ErrorReport>("errors"),
    backups: db.collection<BackupRecord>("backups"),
  };
}
export type Collections = Awaited<ReturnType<typeof collections>>;
