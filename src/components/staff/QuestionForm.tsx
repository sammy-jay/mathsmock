import { useState } from "react";

import PictureField, { pictureOf, type Picture } from "@/components/staff/PictureField";
import { Dialog } from "@/components/ui";
import { LETTERS } from "@/lib/exam";
import { LEVELS } from "@/lib/levels";
import { uploadPicture } from "@/lib/picture";
import { messageOf } from "@/lib/request";
import { subjectsIn, topicsIn, typeOf } from "@/lib/subjects";
import type { Difficulty, Level, Question, QuestionType } from "@/lib/types";

const DIFFICULTIES: Difficulty[] = ["simple", "average", "challenging"];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { simple: "Simple", average: "Average", challenging: "Challenging" };
export type QuestionInput = Omit<Question, "id" | "orgId" | "createdBy" | "image"> & { image?: { src: string; alt: string } };

export default function QuestionForm({ level, onClose, onSubmit, question, questions, subject: lockedSubject }: {
  /** The class to suggest for a new question. */
  level?: Level;
  onClose: () => void;
  onSubmit: (question: QuestionInput) => Promise<void>;
  /** Given when rewriting a question. */
  question?: Question;
  questions: Question[];
  /** Given when the question is for an exam, which has one subject. */
  subject?: string;
}) {
  const subjects = subjectsIn(questions);
  const [subject, setSubject] = useState(question?.subject ?? lockedSubject ?? subjects[0] ?? "");
  const [type, setType] = useState<QuestionType>(typeOf(question));
  const [correct, setCorrect] = useState(question?.correctIndex ?? 0);
  const [active, setActive] = useState(question ? question.active : !lockedSubject);
  const [picture, setPicture] = useState<Picture | null>(pictureOf(question?.image));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const topics = topicsIn(questions, subject);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    setSaving(true);
    setError("");
    try {
      // Sent now and not when it was chosen, so that a picture nobody keeps is never stored.
      const src = picture?.file ? (await uploadPicture(picture.file)).src : picture?.src;
      if (src && picture?.file) setPicture({ src, alt: picture.alt });
      await onSubmit({
        ...(src ? { image: { src, alt: picture?.alt.trim() ?? "" } } : {}),
        subject: subject.trim(),
        ...(text("level") ? { level: text("level") as Level } : {}),
        type,
        difficulty: text("difficulty") as Difficulty,
        topic: text("topic"),
        prompt: text("prompt"),
        working: text("working"),
        active,
        ...(type === "mcq"
          ? { options: LETTERS.map((letter) => text(`option${letter}`)), correctIndex: correct }
          : { marks: Number(text("marks")) }),
      });
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };

  return (
    <Dialog
      description={question ? "Exams already sat keep the wording students saw." : lockedSubject ? "It’s added to this exam and saved in your question bank." : "Pick an existing subject and topic, or type a new one to start a new course."}
      onClose={onClose}
      title={question ? "Edit question" : "Write a question"}
      wide
    >
      <form className="form" onSubmit={(event) => { event.stopPropagation(); void submit(event); }}>
        <div className="form-pair">
          <div className="field"><label htmlFor="q-subject">Subject or course</label><input autoComplete="off" className="input" id="q-subject" list="q-subjects" maxLength={80} onChange={(event) => setSubject(event.target.value)} readOnly={Boolean(lockedSubject)} required value={subject} /></div>
          <div className="field"><label htmlFor="q-topic">Topic</label><input autoComplete="off" className="input" id="q-topic" defaultValue={question?.topic} list="q-topics" maxLength={80} name="topic" required /></div>
          <datalist id="q-subjects">{subjects.map((item) => <option key={item} value={item} />)}</datalist>
          <datalist id="q-topics">{topics.map((item) => <option key={item} value={item} />)}</datalist>
          <div className="field"><label htmlFor="q-level">Class</label><select className="input" defaultValue={question ? question.level ?? "" : level ?? ""} id="q-level" name="level"><option value="">Any class</option>{LEVELS.map((item) => <option key={item}>{item}</option>)}</select></div>
          <div className="field"><label htmlFor="q-type">Section</label><select className="input" id="q-type" onChange={(event) => setType(event.target.value as QuestionType)} value={type}><option value="mcq">Objective (multiple choice)</option><option value="theory">Theory (written answer)</option></select></div>
          <div className="field"><label htmlFor="q-difficulty">Difficulty</label><select className="input" defaultValue={question?.difficulty ?? "average"} id="q-difficulty" name="difficulty">{DIFFICULTIES.map((item) => <option key={item} value={item}>{DIFFICULTY_LABEL[item]}</option>)}</select></div>
        </div>
        <div className="field"><label htmlFor="q-prompt">Question</label><textarea className="input exam-text" defaultValue={question?.prompt} id="q-prompt" maxLength={1000} name="prompt" required rows={3} /></div>
        <PictureField onChange={setPicture} picture={picture} />
        {type === "mcq" ? (
          <fieldset className="option-inputs">
            <legend>Options. Shade the correct one.</legend>
            {LETTERS.map((letter, index) => (
              <div key={letter}>
                <button aria-label={`Mark option ${letter} as correct`} aria-pressed={correct === index} className={`bubble ${correct === index ? "bubble-shaded" : ""}`} onClick={() => setCorrect(index)} type="button">{letter}</button>
                <input aria-label={`Option ${letter}`} autoComplete="off" className="input exam-text" defaultValue={question?.options?.[index]} maxLength={300} name={`option${letter}`} required />
              </div>
            ))}
          </fieldset>
        ) : (
          <div className="field"><label htmlFor="q-marks">Marks available</label><input className="input input-short" defaultValue={question?.marks ?? 5} id="q-marks" max={100} min={1} name="marks" required type="number" /></div>
        )}
        <div className="field">
          <label htmlFor="q-working">{type === "theory" ? "Mark scheme" : "Working"}</label>
          <textarea className="input exam-text" defaultValue={question?.working} id="q-working" maxLength={5000} name="working" required={type === "theory"} rows={3} />
          <small>{type === "theory" ? "Only teachers see this, while marking." : "Students see this after the exam, if solutions are switched on."}</small>
        </div>
        <label className="switch">
          <span><strong>Available in practice</strong><small>{active ? "Students can meet this question in practice exams." : "Only for exams you set, so nobody sees it early."}</small></span>
          <input checked={active} onChange={(event) => setActive(event.target.checked)} role="switch" type="checkbox" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Saving…" : question ? "Save question" : "Add question"}</button>
        </div>
      </form>
    </Dialog>
  );
}
