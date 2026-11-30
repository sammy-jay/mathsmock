export type QuestionType = "mcq" | "theory";
export type Difficulty = "simple" | "average" | "challenging";

export type Question = {
  id: string;
  subject?: string;
  type?: QuestionType;
  topic: string;
  difficulty?: Difficulty;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  working: string;
  marks?: number;
  active: boolean;
};

export type QuestionSnapshot = Pick<
  Question,
  "id" | "subject" | "type" | "topic" | "difficulty" | "prompt" | "options" | "correctIndex" | "working" | "marks"
>;

export type AttemptAnswer = {
  questionId: string;
  selectedIndex: number | null;
  response?: string;
  awardedMarks?: number;
  feedback?: string;
  flagged: boolean;
};

export type Attempt = {
  id: string;
  studentId?: string;
  studentName: string;
  subject: string;
  answers: AttemptAnswer[];
  questionSnapshots?: QuestionSnapshot[];
  score: number;
  total: number;
  warnings: number;
  durationSeconds: number;
  createdAt: string;
  status: "active" | "completed";
  markingStatus?: "pending" | "marked";
  startedAt?: string;
  lastActivityAt?: string;
  currentQuestion?: number;
};

export type SiteSettings = {
  secondsPerQuestion: number;
  warningLimit: number;
  autoSubmitOnWarnings: boolean;
  fullscreenRequired: boolean;
  shuffleOptions: boolean;
  showSolutions: boolean;
};

export type TeacherMessage = {
  id: string;
  studentId: string;
  studentName: string;
  message: string;
  sender: "student" | "teacher";
  createdAt: string;
  read: boolean;
};

export type StudentIdentity = {
  id: string;
  name: string;
};

export type StudentSummary = StudentIdentity & {
  lastSeenAt: string;
};

export type StudentSessionDocument = StudentIdentity & {
  tokenHash: string;
  createdAt: string;
  lastSeenAt: string;
};
