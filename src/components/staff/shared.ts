import { useEffect, useState } from "react";

import { formatClock, percentOf } from "@/lib/exam";
import type { Attempt, AttemptSummary, DashboardData, Exam, LiveAttempt } from "@/lib/types";

/** The dashboard loads the most recent attempts up to this many. */
export const ATTEMPT_LIMIT = 500;

export type StaffTab = "overview" | "exams" | "live" | "results" | "classes" | "students" | "questions" | "messages" | "team" | "settings";

/** Runs a change, then reloads the dashboard. Throws what went wrong, so that forms can show it. */
export type Save = <T>(action: () => Promise<T>, done?: string) => Promise<T>;

export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** Seconds left in an exam that is still being sat. */
export function timeLeft(attempt: Pick<Attempt, "startedAt" | "endsAt" | "createdAt" | "durationSeconds">, now: number): number {
  const endsAt = attempt.endsAt
    ? new Date(attempt.endsAt).getTime()
    : new Date(attempt.startedAt ?? attempt.createdAt).getTime() + attempt.durationSeconds * 1000;
  return Math.max(0, Math.ceil((endsAt - now) / 1000));
}

export function timeAgo(value: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - new Date(value).getTime()) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return `${Math.floor(seconds / 86400)} d ago`;
}

export type ExamStage = "Draft" | "Scheduled" | "Open" | "Closed";
export function stageOf(exam: Pick<Exam, "status" | "opensAt" | "closesAt">, now: number): ExamStage {
  if (exam.status === "draft") return "Draft";
  if (now < new Date(exam.opensAt).getTime()) return "Scheduled";
  return now < new Date(exam.closesAt).getTime() ? "Open" : "Closed";
}

export const titleOf = (attempt: Pick<AttemptSummary | LiveAttempt, "title" | "examId">): string =>
  attempt.examId ? attempt.title ?? "Exam" : "Practice";

export const classNames = (data: Pick<DashboardData, "classes">, ids: string[]): string =>
  data.classes.filter((item) => ids.includes(item.id)).map((item) => item.name).join(", ");

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // A leading =, +, - or @ would run as a formula when the file is opened in Excel.
  const cell = (value: string | number) => {
    const text = typeof value === "string" ? value.replace(/^[=+\-@\t\r]/, "'$&") : String(value);
    return `"${text.replaceAll('"', '""')}"`;
  };
  // The byte order mark makes Excel read the file as UTF-8.
  const blob = new Blob([`\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${name.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export const RESULT_HEADINGS = ["Score", "Total", "Percent", "Status", "Warnings", "Time taken", "Submitted"];
export function resultCells(attempt: AttemptSummary): (string | number)[] {
  const percent = percentOf(attempt);
  return [
    percent === null ? "" : attempt.score,
    attempt.total,
    percent ?? "",
    attempt.markingStatus === "pending" ? "To mark" : "Marked",
    attempt.warnings,
    formatClock(attempt.durationSeconds),
    new Date(attempt.submittedAt ?? attempt.createdAt).toISOString(),
  ];
}
