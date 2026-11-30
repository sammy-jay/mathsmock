import { randomUUID } from "node:crypto";

import { databaseErrorResponse, getDatabase, initializeDatabase } from "@/lib/mongodb";
import { SUBJECTS } from "@/lib/questions";
import { getStudentIdentity } from "@/lib/student-auth";
import type { Attempt, Question, SiteSettings } from "@/lib/types";

export async function POST(request: Request) {
  let student;
  try {
    student = await getStudentIdentity(request);
  } catch (error) {
    return databaseErrorResponse(error);
  }
  if (!student) return Response.json({ error: "Enter your name before starting a test." }, { status: 401 });

  let body: { questionIds?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (
    !Array.isArray(body.questionIds) ||
    body.questionIds.length < 1 ||
    body.questionIds.length > 20 ||
    body.questionIds.some((id) => typeof id !== "string") ||
    new Set(body.questionIds).size !== body.questionIds.length
  ) {
    return Response.json({ error: "A student name and 1–20 unique question IDs are required." }, { status: 400 });
  }

  try {
    const db = await getDatabase();
    await initializeDatabase(db);
    const questionIds = body.questionIds as string[];
    const selectedQuestions = await db.collection<Question>("questions")
      .find({
      id: { $in: questionIds },
      active: true,
      })
      .project<Question>({ _id: 0 })
      .toArray();
    if (selectedQuestions.length !== questionIds.length) {
      return Response.json({ error: "One or more selected questions are no longer available." }, { status: 400 });
    }
    const subjects = new Set(selectedQuestions.map((question) => question.subject ?? SUBJECTS.mathematics));
    const types = new Set(selectedQuestions.map((question) => question.type ?? "mcq"));
    if (subjects.size !== 1 || types.size !== 1) {
      return Response.json({ error: "A test can only contain one subject and one section." }, { status: 400 });
    }
    const settings = await db.collection<SiteSettings & { key: string }>("settings").findOne({ key: "site" });
    const now = new Date().toISOString();
    const attempt: Attempt = {
      id: randomUUID(),
      studentId: student.id,
      studentName: student.name,
      subject: [...subjects][0],
      answers: questionIds.map((questionId) => ({ questionId, selectedIndex: null, flagged: false })),
      questionSnapshots: selectedQuestions,
      score: 0,
      total: questionIds.length,
      warnings: 0,
      durationSeconds: questionIds.length * (settings?.secondsPerQuestion ?? 72),
      createdAt: now,
      startedAt: now,
      lastActivityAt: now,
      currentQuestion: 1,
      status: "active",
    };
    await db.collection<Attempt>("attempts").insertOne(attempt);
    const studentAttempt = { ...attempt };
    delete studentAttempt.questionSnapshots;
    return Response.json({ attempt: studentAttempt }, { status: 201 });
  } catch (error) {
    return databaseErrorResponse(error);
  }
}
