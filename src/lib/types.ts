export type QuestionType = "mcq" | "theory";
export type Difficulty = "simple" | "average" | "challenging";
/** A year of secondary school. */
export type Level = "JSS1" | "JSS2" | "JSS3" | "SS1" | "SS2" | "SS3";

/* Accounts */

export type OrganizationKind = "school" | "centre" | "family";

/** One customer: a school, a tutorial centre or a family. Nothing is shared between them. */
export type Organization = {
  id: string;
  name: string;
  kind: OrganizationKind;
  /** Starts every student ID in this organization, so it is unique. */
  code: string;
  status: "active" | "suspended";
  studentLimit: number;
  nextStudentNumber: number;
  /** Built-in questions this organization keeps out of its practice exams. */
  hiddenQuestionIds: string[];
  settings: SiteSettings;
  createdAt: string;
  /** When what has been paid for runs out. Absent on accounts with no end date. */
  paidUntil?: string;
  /** Invoices already counted in paidUntil, so that none counts twice. */
  settledInvoiceIds?: string[];
  /** For reaching the owner. Only the platform's admin sees this and the notes. */
  phone?: string;
  notes?: string;
};

export type StaffRole = "owner" | "teacher";

export type Staff = {
  id: string;
  orgId: string;
  name: string;
  email: string;
  role: StaffRole;
  status: "invited" | "active" | "removed";
  passwordHash?: string;
  createdAt: string;
  lastSeenAt?: string;
  /** When they agreed to the terms, on first setting a password. */
  termsAcceptedAt?: string;
};
export type StaffSummary = Omit<Staff, "passwordHash" | "orgId" | "termsAcceptedAt">;

export type ClassGroup = {
  id: string;
  orgId: string;
  name: string;
  teacherIds: string[];
  createdAt: string;
  /** Null when the class mixes years. Absent on older classes, whose name usually says. */
  level?: Level | null;
};

export type Student = {
  id: string;
  orgId: string;
  name: string;
  /** What the student types to sign in, such as KTR7-0012. */
  loginId: string;
  /** Absent until a PIN has been issued. */
  pinHash?: string;
  classIds: string[];
  status: "active" | "removed";
  createdAt: string;
  lastSeenAt?: string;
  /** A parent or guardian, who can be sent the student's sign-in details. */
  guardianEmail?: string;
};
export type StudentSummary = Omit<Student, "pinHash" | "orgId"> & { hasPin: boolean };
export type Credential = { studentId: string; name: string; loginId: string; pin: string; guardianEmail?: string };
/** A sign-in link for a member of staff, and whether it has been emailed to them. */
export type SignInLink = { token: string; emailed: boolean };

export type AccessRequest = {
  id: string;
  organization: string;
  kind: OrganizationKind;
  name: string;
  email: string;
  phone: string;
  students: number;
  note: string;
  status: "new" | "approved" | "dismissed";
  createdAt: string;
};

/* Billing. Amounts are in kobo, so that they are always whole numbers. */

export type Plan = {
  id: string;
  name: string;
  /** How long one payment lasts. */
  months: number;
  pricePerStudent: number;
  /** The fewest students it can be bought for. */
  minimumStudents: number;
};

export type PaymentMethod = "paystack" | "transfer" | "cash" | "other";
export type Invoice = {
  id: string;
  /** Such as INV-0042. */
  number: string;
  orgId: string;
  /** The account's name when the invoice was made. */
  organization: string;
  description: string;
  /** How many months it adds to the account. None for a one-off charge. */
  months: number;
  /** The student limit it pays for. None if it leaves the limit alone. */
  students: number;
  amount: number;
  status: "due" | "paid" | "void";
  /** Whether the customer made it, by choosing a plan. */
  selfServed: boolean;
  createdAt: string;
  dueAt: string;
  paidAt?: string;
  method?: PaymentMethod;
  /** The transfer or Paystack reference it was paid with. */
  reference?: string;
  /** Every Paystack payment started for it. */
  references: string[];
  /** The account's end date once this was paid. */
  paidUntil?: string;
};

export type Business = { name: string; email: string; phone: string; address: string };
export type BankAccount = { bank: string; accountName: string; accountNumber: string };
export type PlatformSettings = { business: Business; bank: BankAccount; plans: Plan[] };

export type BillingData = {
  paidUntil?: string;
  studentLimit: number;
  activeStudents: number;
  plans: Plan[];
  invoices: Invoice[];
  bank: BankAccount;
  business: Business;
  canPayOnline: boolean;
};

/* Running the service */

export type ErrorReport = {
  /** The same for every repeat of one error. */
  id: string;
  message: string;
  where: string;
  source: "server" | "browser";
  stack: string;
  count: number;
  firstAt: string;
  lastAt: string;
  alertedAt?: string;
};
export type BackupRecord = {
  id: string;
  startedAt: string;
  finishedAt: string;
  ok: boolean;
  documents: number;
  bytes: number;
  /** The files it wrote, so that old ones can be deleted. */
  files: string[];
  error?: string;
};
export type PlatformStatus = {
  settings: PlatformSettings;
  email: boolean;
  payments: boolean;
  backups: boolean;
  alerts: boolean;
  /** Whether the daily job can be started from outside. */
  schedule: boolean;
  lastBackup: BackupRecord | null;
  errors: ErrorReport[];
};

/* Questions and exams */

/** A drawing, graph or photograph shown with a question. */
export type QuestionImage = { src: string; alt: string; width: number; height: number };

export type Question = {
  id: string;
  /** Absent on built-in questions, which every organization can use. */
  orgId?: string;
  createdBy?: string;
  subject?: string;
  /** The class it is meant for. Absent when it suits any class. */
  level?: Level;
  type?: QuestionType;
  topic: string;
  difficulty?: Difficulty;
  prompt: string;
  image?: QuestionImage;
  options?: string[];
  correctIndex?: number;
  working: string;
  marks?: number;
  /** Whether students can meet this question in practice. Set exams can always use it. */
  active: boolean;
};

export type QuestionSnapshot = Pick<
  Question,
  "id" | "subject" | "level" | "type" | "topic" | "difficulty" | "prompt" | "image" | "options" | "correctIndex" | "working" | "marks"
>;

/** What a student needs to know about a question to choose it for practice. */
export type BankItem = Pick<Question, "id" | "subject" | "level" | "type" | "topic" | "difficulty">;

export type ExamRules = {
  warningLimit: number;
  autoSubmitOnWarnings: boolean;
  fullscreenRequired: boolean;
};

export type SiteSettings = ExamRules & {
  secondsPerQuestion: number;
  shuffleOptions: boolean;
  showSolutions: boolean;
  /** Whether students may set themselves practice exams. */
  practiceEnabled: boolean;
};

/** An exam a teacher sets for one or more classes. */
export type Exam = ExamRules & {
  id: string;
  orgId: string;
  createdBy: string;
  title: string;
  subject: string;
  instructions: string;
  questionIds: string[];
  classIds: string[];
  durationMinutes: number;
  opensAt: string;
  closesAt: string;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  /** When students get their score. */
  release: "submitted" | "closed";
  showSolutions: boolean;
  status: "draft" | "published";
  createdAt: string;
};
export type ExamInput = Omit<Exam, "id" | "orgId" | "createdBy" | "createdAt">;
export type ExamSummary = Exam & { sat: number };

export type StudentExam = Pick<
  Exam,
  "id" | "title" | "subject" | "instructions" | "durationMinutes" | "opensAt" | "closesAt" | "release" | "showSolutions"
> & ExamRules & {
  teacher: string;
  questionCount: number;
  /** The student's own sitting, once they have started. */
  attemptId?: string;
  /** When their time runs out, while they are sitting it. */
  endsAt?: string;
  state: "upcoming" | "open" | "started" | "finished" | "missed";
};

export type AttemptAnswer = {
  questionId: string;
  selectedIndex: number | null;
  response?: string;
  awardedMarks?: number;
  feedback?: string;
  /** Sent to students in place of the answer key when solutions are switched off. */
  correct?: boolean;
  flagged: boolean;
};

export type TopicMark = { topic: string; earned: number; total: number };

export type Attempt = {
  id: string;
  orgId?: string;
  studentId?: string;
  studentName: string;
  /** Set for a teacher's exam, absent for practice. */
  examId?: string;
  teacherId?: string;
  title?: string;
  /** "exam:student". Unique, so that nobody can sit the same exam twice. */
  sitting?: string;
  /** Cancelled so that the student could sit the exam again. */
  voided?: boolean;
  subject: string;
  answers: AttemptAnswer[];
  questionSnapshots?: QuestionSnapshot[];
  topicMarks?: TopicMark[];
  /** For each question, the option index shown at each position. */
  optionOrders?: Record<string, number[]>;
  score: number;
  total: number;
  warnings: number;
  durationSeconds: number;
  createdAt: string;
  status: "active" | "completed";
  markingStatus?: "pending" | "marked";
  startedAt?: string;
  endsAt?: string;
  submittedAt?: string;
  /** Seconds after the deadline that the exam arrived. */
  lateSeconds?: number;
  /** A teacher handed in the saved answers because the student never did. */
  collected?: boolean;
  /** Times the student closed the exam and opened it again. */
  reopened?: number;
  lastActivityAt?: string;
  currentQuestion?: number;
  /** Sent to students while the teacher is still holding the score back. */
  heldUntil?: string;
};
/** What dashboards list. The questions and answers are fetched when an attempt is opened. */
export type AttemptSummary = Omit<Attempt, "answers" | "questionSnapshots" | "optionOrders"> & { answers?: undefined; questionSnapshots?: undefined };

export type TeacherMessage = {
  id: string;
  orgId: string;
  studentId: string;
  studentName: string;
  staffId: string;
  staffName: string;
  message: string;
  sender: "student" | "teacher";
  createdAt: string;
  read: boolean;
};

export type Contact = { id: string; name: string };

/* What the server sends to each screen */

export type LiveAttempt = Pick<
  Attempt,
  "id" | "studentId" | "studentName" | "examId" | "title" | "subject" | "createdAt" | "startedAt" | "endsAt" | "durationSeconds" | "warnings" | "reopened" | "currentQuestion" | "lastActivityAt"
> & { answered: boolean[] };

export type DashboardData = {
  me: Pick<Staff, "id" | "name" | "email" | "role">;
  organization: Pick<Organization, "id" | "name" | "kind" | "studentLimit" | "settings" | "paidUntil"> & { activeStudents: number };
  /** Whether the server can send email. */
  email: boolean;
  /** The whole team for an owner, only themselves for a teacher. */
  staff: StaffSummary[];
  classes: ClassGroup[];
  students: StudentSummary[];
  exams: ExamSummary[];
  attempts: AttemptSummary[];
  /** The ones this account wrote. The built-in ones are fetched once, by the screens that list them. */
  questions: Question[];
  hiddenQuestionIds: string[];
  messages: TeacherMessage[];
};

export type StudentData = {
  student: { id: string; name: string; loginId: string };
  organization: Pick<Organization, "name" | "kind" | "settings">;
  classes: string[];
  /** The years those classes are in. */
  levels: Level[];
  exams: StudentExam[];
  attempts: Attempt[];
  /** A practice exam that still has time on the clock. */
  unfinished: { id: string; subject: string; endsAt: string } | null;
  contacts: Contact[];
  messages: TeacherMessage[];
};

/** Everything the exam room needs to start, or to carry on after a refresh. */
export type Sitting = {
  attemptId: string;
  examId?: string;
  title: string;
  subject: string;
  questions: QuestionSnapshot[];
  /** For each question, the original option index shown at each position. */
  orders: Record<string, number[]>;
  answers: AttemptAnswer[];
  currentQuestion: number;
  warnings: number;
  /** Sent as a length of time, because the clock on a student's device may be wrong. */
  secondsLeft: number;
  rules: ExamRules;
};

/** Exams finished in the week that starts then. */
export type Week = { from: string; finished: number };
export type Money = {
  /** What came in during each of the last twelve months, oldest first. */
  months: { from: string; received: number; invoices: number }[];
  due: { amount: number; invoices: number };
  overdue: { amount: number; invoices: number };
};
export type OrganizationSummary = Pick<Organization, "id" | "name" | "kind" | "code" | "status" | "studentLimit" | "createdAt" | "paidUntil" | "phone"> & {
  students: number;
  teachers: number;
  exams: number;
  /** Exams finished, ever and in the weeks that PlatformData covers. */
  finished: number;
  finishedLately: number;
  /** The last time anyone in the account signed in or finished an exam. */
  lastActiveAt?: string;
  classes: Pick<ClassGroup, "id" | "name">[];
  owners: Pick<Staff, "id" | "name" | "email" | "status">[];
};
export type PlatformData = {
  organizations: OrganizationSummary[];
  sittingNow: number;
  /** Exams finished across every account, oldest week first. */
  weeks: Week[];
  /** Teachers leaves out parents who run a family account. They count as parents. */
  people: { teachers: number; parents: number };
  requests: AccessRequest[];
  /** The latest ones. The totals below count every invoice. */
  invoices: Invoice[];
  money: Money;
  plans: Plan[];
  email: boolean;
  /** Records from before organizations existed, which nobody can see until they are moved into one. */
  earlier: { attempts: number; questions: number; students: number };
};
type InAccount = { orgId: string; organization: string; classes: string[] };
export type PlatformTeacher = StaffSummary & InAccount & { exams: number };
/** A parent who runs a family account, whose email is on a student's record, or both. */
export type PlatformParent = {
  email: string;
  /** Known only for parents with a family account. */
  name?: string;
  account?: { staffId: string; orgId: string; organization: string; status: Staff["status"]; lastSeenAt?: string };
  children: { id: string; name: string; loginId: string; orgId: string; organization: string }[];
};
/** What the admin sees on one account's own page, besides its summary. */
export type AccountDetail = Pick<Organization, "notes"> & {
  weeks: Week[];
  teachers: PlatformTeacher[];
  classes: (Pick<ClassGroup, "id" | "name"> & { teachers: string[]; students: number })[];
  invoices: Invoice[];
  /** Students who can sign in but never have, and who have no PIN yet. */
  neverSignedIn: number;
  withoutPin: number;
};
/** Who a student is and whether they can sign in. Their scores and answers stay with the account. */
export type PlatformStudent = Omit<StudentSummary, "classIds"> & InAccount & { finished: number };
export type PeoplePage<T> = { people: T[]; total: number; pageSize: number };
