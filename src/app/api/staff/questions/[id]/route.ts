import { isBuiltIn } from "@/lib/server/bank";
import { flag, HttpError, notFound, readBody, route } from "@/lib/server/http";
import { readQuestions } from "@/lib/server/questions";
import { requireStaff, type StaffContext } from "@/lib/server/session";

type Context = { params: Promise<{ id: string }> };

async function findEditable({ c, isOwner, org, staff }: StaffContext, id: string) {
  const question = await c.questions.findOne({ id, orgId: org.id });
  if (!question) throw notFound("Question not found.");
  if (!isOwner && question.createdBy !== staff.id) {
    throw new HttpError(403, "Only the teacher who added this question, or an account owner, can change it.");
  }
  return question;
}

/** Chooses whether students can meet the question in practice. */
export const PATCH = route(async (request, params: Context) => {
  const context = await requireStaff();
  const { c, isOwner, org } = context;
  const { id } = await params.params;
  const active = flag((await readBody(request)).active, "Available in practice");
  if (isBuiltIn(id)) {
    if (!isOwner) throw new HttpError(403, "Only an account owner can hide built-in questions.");
    await c.organizations.updateOne(
      { id: org.id },
      active ? { $pull: { hiddenQuestionIds: id } } : { $addToSet: { hiddenQuestionIds: id } },
    );
  } else {
    await findEditable(context, id);
    await c.questions.updateOne({ id, orgId: org.id }, { $set: { active } });
  }
  return Response.json({ ok: true });
});

/** Rewrites a question. Exams already sat keep the wording the student saw. */
export const PUT = route(async (request, params: Context) => {
  const context = await requireStaff();
  const { id } = await params.params;
  const { orgId, createdBy } = await findEditable(context, id);
  const [content] = await readQuestions(context.c, context.org.id, [await readBody(request)]);
  const question = { id, orgId, createdBy, ...content };
  await context.c.questions.replaceOne({ id, orgId: context.org.id }, question);
  return Response.json({ question });
});

export const DELETE = route(async (_request, params: Context) => {
  const context = await requireStaff();
  const { id } = await params.params;
  await findEditable(context, id);
  const { c, org } = context;
  const exam = await c.exams.findOne({ orgId: org.id, questionIds: id });
  if (exam) throw new HttpError(409, `This question is in the exam “${exam.title}”. Take it out of the exam first.`);
  await c.questions.deleteOne({ id, orgId: org.id });
  return Response.json({ ok: true });
});
