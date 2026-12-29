import { averageOf, percentOf, plural } from "@/lib/exam";
import { subjectOf, typeOf } from "@/lib/subjects";
import type { Attempt, AttemptSummary, ClassGroup, DashboardData, ExamSummary, Question, StudentSummary } from "@/lib/types";

const DAY_MS = 86_400_000;
const LOW_AVERAGE = 50;
const BIG_DROP = 15;
const ENOUGH_TO_JUDGE = 2;
const MISSED_WITHIN_DAYS = 30;

export function greeting(now: number): string {
  const hour = new Date(now).getHours();
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

/** A length of time in the largest units that matter, such as "2 days 3 h". */
export function formatSpan(milliseconds: number): string {
  const minutes = Math.max(0, Math.round(milliseconds / 60_000));
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  return hours % 24 && days < 7 ? `${plural(days, "day")} ${hours % 24} h` : plural(days, "day");
}

/* For teachers */

export type Concern = { student: StudentSummary; reason: string; weight: number };

/**
 * Active students a teacher should look at, most urgent first, each with the
 * single strongest reason. `complete` is false when only the latest attempts
 * were loaded, and then an exam without a result proves nothing.
 */
export function studentsToCheck(data: Pick<DashboardData, "students" | "attempts" | "exams">, now: number, complete: boolean): Concern[] {
  const byStudent = new Map<string, AttemptSummary[]>();
  for (const attempt of data.attempts) {
    if (attempt.studentId) byStudent.set(attempt.studentId, [...(byStudent.get(attempt.studentId) ?? []), attempt]);
  }
  const closed = data.exams.filter((exam) => {
    const closedFor = now - new Date(exam.closesAt).getTime();
    return exam.status === "published" && closedFor > 0 && closedFor < MISSED_WITHIN_DAYS * DAY_MS;
  });
  return data.students
    .filter((student) => student.status === "active")
    .flatMap((student) => concernsAbout(student, byStudent.get(student.id) ?? [], complete ? closed : []).slice(0, 1))
    .sort((first, second) => second.weight - first.weight);
}

function concernsAbout(student: StudentSummary, attempts: AttemptSummary[], closed: ExamSummary[]): Concern[] {
  const concerns: Concern[] = [];
  const add = (reason: string, weight: number) => concerns.push({ student, reason, weight });
  const scores = attempts.map(percentOf).filter((score) => score !== null);
  const average = averageOf(attempts);
  if (average !== null && scores.length >= ENOUGH_TO_JUDGE && average < LOW_AVERAGE) {
    add(`Averaging ${average}% over ${plural(scores.length, "exam")}`, 100 - average);
  }
  if (scores.length > ENOUGH_TO_JUDGE) {
    const usual = Math.round(scores.slice(1).reduce((sum, score) => sum + score, 0) / (scores.length - 1));
    const drop = usual - scores[0];
    if (drop >= BIG_DROP) add(`Last score ${scores[0]}%, down from a usual ${usual}%`, 40 + drop);
  }
  const missed = closed.filter((exam) =>
    exam.classIds.some((id) => student.classIds.includes(id)) &&
    student.createdAt < exam.opensAt &&
    !attempts.some((attempt) => attempt.examId === exam.id));
  if (missed.length) add(missed.length === 1 ? `No result for ${missed[0].title}` : `No result for ${missed.length} exams`, 45 + missed.length * 8);
  return concerns.sort((first, second) => second.weight - first.weight);
}

export type ClassScore = { group: ClassGroup; average: number | null; exams: number; students: number };

export function compareClasses(data: Pick<DashboardData, "classes" | "students">, attempts: AttemptSummary[]): ClassScore[] {
  return data.classes.map((group) => {
    const ids = new Set(data.students.filter((student) => student.classIds.includes(group.id)).map((student) => student.id));
    const own = attempts.filter((attempt) => attempt.studentId && ids.has(attempt.studentId) && percentOf(attempt) !== null);
    return { group, average: averageOf(own), exams: own.length, students: ids.size };
  }).sort((first, second) => (second.average ?? -1) - (first.average ?? -1));
}

/** Points gained or lost between the last 30 days and the 30 before, once both have enough scores to compare. */
export function recentChange(attempts: Pick<AttemptSummary, "createdAt" | "score" | "total" | "markingStatus" | "heldUntil">[], now: number): number | null {
  const within = (from: number, to: number) => attempts.filter((attempt) => {
    const age = now - new Date(attempt.createdAt).getTime();
    return percentOf(attempt) !== null && age >= from * DAY_MS && age < to * DAY_MS;
  });
  const [recent, before] = [within(0, 30), within(30, 60)];
  if (recent.length < 3 || before.length < 3) return null;
  return (averageOf(recent) ?? 0) - (averageOf(before) ?? 0);
}

/* For students */

export type Day = { label: string; name: string; count: number; today: boolean };

/** Exams finished on each of the last seven days, ending today. */
export function lastWeek(attempts: Pick<Attempt, "createdAt">[], now: number): Day[] {
  const dayOf = (time: number | string) => new Date(time).toDateString();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (6 - index));
    return {
      label: date.toLocaleDateString(undefined, { weekday: "narrow" }),
      name: date.toLocaleDateString(undefined, { weekday: "long" }),
      count: attempts.filter((attempt) => dayOf(attempt.createdAt) === date.toDateString()).length,
      today: index === 6,
    };
  });
}

export type Focus = { subject: string; topic: string; percent: number; missed: number; questions: number };

/** The topic with the lowest score that the student can practise now. */
export function topicToWorkOn(attempts: Attempt[], bank: Question[]): Focus | null {
  const totals = new Map<string, { subject: string; topic: string; earned: number; total: number }>();
  for (const attempt of attempts) {
    for (const mark of attempt.topicMarks ?? []) {
      const key = `${attempt.subject}\n${mark.topic}`;
      const current = totals.get(key) ?? { subject: attempt.subject, topic: mark.topic, earned: 0, total: 0 };
      totals.set(key, { ...current, earned: current.earned + mark.earned, total: current.total + mark.total });
    }
  }
  return [...totals.values()]
    .map(({ subject, topic, earned, total }) => ({
      subject,
      topic,
      percent: total ? Math.round((earned / total) * 100) : 100,
      missed: total - earned,
      questions: bank.filter((question) => question.active && subjectOf(question) === subject && question.topic === topic && typeOf(question) === "mcq").length,
    }))
    .filter((focus) => focus.percent < 75 && focus.questions > 0)
    .sort((first, second) => first.percent - second.percent || second.missed - first.missed)[0] ?? null;
}
