import { ChevronLeft, Download, FileUp } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { downloadCsv } from "@/components/staff/shared";
import type { Save } from "@/components/staff/shared";
import { Dialog } from "@/components/ui";
import { LETTERS, plural } from "@/lib/exam";
import { parseLines, parseTable, parseText, problemsIn, promptKey, readCsv, type Imported, type ImportedQuestion } from "@/lib/import/parse";
import { LEVELS } from "@/lib/levels";
import { uploadPicture } from "@/lib/picture";
import { messageOf, request } from "@/lib/request";
import { subjectsIn, topicsIn } from "@/lib/subjects";
import type { Question } from "@/lib/types";

const MAX_QUESTIONS = 200;
const MAX_FILE = 25_000_000;
const NO_HEADINGS = "The first row has to name the columns: Question, A, B, C, D, Answer. The template shows how.";
const TEMPLATE = [
  ["Question", "A", "B", "C", "D", "Answer", "Topic", "Difficulty", "Marks", "Working"],
  ["What is 7 × 8?", "54", "56", "63", "64", "B", "Multiplication", "Simple", "", "7 × 8 = 56"],
  ["Explain why ice floats on water.", "", "", "", "", "", "Density", "Average", "4", "Ice is less dense than water [2]. Reason given [2]."],
];
const EXAMPLE = `1. What is the unit of force?
A. Joule
B. Newton
C. Watt
D. Pascal
Answer: B

2. Explain osmosis. [5 marks]`;

type Row = ImportedQuestion & { key: number; included: boolean; known: boolean };
type Read = Imported & { pictures: Blob[] };

async function readFile(file: File): Promise<Read> {
  const kind = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  if (file.size > MAX_FILE) throw new Error("This file is too big. Split it into files under 25 MB.");
  // The readers for Word and Excel are only fetched by someone who uses them.
  if (kind === "docx") {
    const { lines, pictures } = await (await import("@/lib/import/docx")).readDocx(file);
    return { ...parseLines(lines), pictures };
  }
  if (kind === "xlsx") return table(await (await import("@/lib/import/xlsx")).readXlsx(file));
  if (kind === "csv" || kind === "tsv") return table(readCsv(await file.text()));
  if (kind === "txt") return { ...parseText(await file.text()), pictures: [] };
  if (kind === "doc" || kind === "xls") throw new Error(`This is an older kind of file. Open it, choose Save As, and pick ${kind === "doc" ? "Word Document (.docx)" : "Excel Workbook (.xlsx)"}.`);
  if (kind === "pdf") throw new Error("PDF files can’t be read. Open it, copy the questions, and paste them here.");
  throw new Error("Choose a Word (.docx), Excel (.xlsx), CSV or text file.");
}
function table(rows: string[][]): Read {
  const read = parseTable(rows);
  if (!read) throw new Error(NO_HEADINGS);
  return { ...read, pictures: [] };
}

/** Brings in a whole paper. Nothing is added until the teacher has looked through it. */
export default function ImportQuestions({ onClose, onSave, questions }: { onClose: () => void; onSave: Save; questions: Question[] }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pictures, setPictures] = useState<Blob[]>([]);
  const [pasted, setPasted] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("");
  const [active, setActive] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const urls = useMemo(() => pictures.map((picture) => URL.createObjectURL(picture)), [pictures]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);

  const show = (read: Read) => {
    if (!read.questions.length) throw new Error("No questions were found. Number each one, such as “1.”, and start each option with its letter.");
    const seen = new Set(questions.map((question) => promptKey(question.prompt)));
    setRows(read.questions.map((question, key) => {
      const own = promptKey(question.prompt);
      const known = own !== "" && !question.pictures.length && seen.has(own);
      seen.add(own);
      return { ...question, key, known, included: !known && !problemsIn(question).length };
    }));
    setPictures(read.pictures);
    if (read.subject) setSubject(read.subject);
    if (read.topic) setTopic(read.topic);
  };
  const read = async (source: () => Promise<Read>) => {
    setBusy("Reading…");
    setError("");
    try {
      show(await source());
    } catch (reason) {
      setError(messageOf(reason));
    }
    setBusy("");
  };
  const change = (key: number, next: Partial<Row>) => setRows((current) => current && current.map((row) => {
    if (row.key !== key) return row;
    const changed = { ...row, ...next };
    const ready = !problemsIn(changed).length;
    // Putting right the last thing wrong with a question ticks it.
    return { ...changed, included: ready && (next.included ?? (row.included || (!row.known && problemsIn(row).length > 0))) };
  }));

  const chosen = rows?.filter((row) => row.included) ?? [];
  const topicless = chosen.filter((row) => !row.topic).length;
  const add = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!chosen.length) return setError("Tick at least one question.");
    if (chosen.length > MAX_QUESTIONS) return setError(`Add up to ${MAX_QUESTIONS} questions at a time. Untick some, then import again for the rest.`);
    setError("");
    try {
      const wanted = [...new Set(chosen.flatMap((row) => row.pictures.slice(0, 1)))];
      const sent = new Map<number, { src: string }>();
      for (const index of wanted) {
        setBusy(`Sending picture ${sent.size + 1} of ${wanted.length}…`);
        sent.set(index, await uploadPicture(pictures[index]));
      }
      setBusy("Adding…");
      const body = chosen.map((row) => ({
        subject, level, active, type: row.type, topic: row.topic || topic, difficulty: row.difficulty, prompt: row.prompt, working: row.working,
        ...(row.type === "mcq" ? { options: row.options, correctIndex: row.correctIndex } : { marks: row.marks }),
        ...(row.pictures.length ? { image: { src: sent.get(row.pictures[0])?.src, alt: "" } } : {}),
      }));
      await onSave(() => request("/api/staff/questions/import", "POST", { questions: body }), `${plural(chosen.length, "question")} added.`);
      onClose();
    } catch (reason) {
      setError(messageOf(reason));
      setBusy("");
    }
  };

  if (!rows) {
    return (
      <Dialog description="Bring in a paper you already have. You check every question before it’s added." dismissible={!busy} onClose={onClose} title="Import questions" wide>
        <div className="form">
          <input accept=".docx,.xlsx,.csv,.tsv,.txt,.doc,.xls,.pdf" aria-label="Choose a file" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) void read(() => readFile(file)); event.target.value = ""; }} ref={input} tabIndex={-1} type="file" />
          <button
            className={`dropzone dropzone-large ${over ? "dropzone-over" : ""}`}
            disabled={Boolean(busy)}
            onClick={() => input.current?.click()}
            onDragLeave={() => setOver(false)}
            onDragOver={(event) => { event.preventDefault(); setOver(true); }}
            onDrop={(event) => { event.preventDefault(); setOver(false); const file = event.dataTransfer.files[0]; if (file) void read(() => readFile(file)); }}
            type="button"
          >
            <FileUp aria-hidden="true" size={26} /><span><strong>{busy || "Choose a file, or drop it here"}</strong><small>Word (.docx), Excel (.xlsx), CSV or text. Pictures in a Word file come too.</small></span>
          </button>
          <div className="field">
            <label htmlFor="i-text">Or paste the questions</label>
            <textarea className="input exam-text" id="i-text" onChange={(event) => setPasted(event.target.value)} placeholder={EXAMPLE} rows={11} value={pasted} />
            <small>Number each question. Mark answers with “Answer: B”, a star next to the right option, or a list of answers at the end.</small>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions">
            <button className="btn btn-outline" onClick={() => downloadCsv("mathsmock question template", TEMPLATE)} type="button"><Download aria-hidden="true" size={18} /> Spreadsheet template</button>
            <button
              className="btn btn-primary"
              disabled={!pasted.trim() || Boolean(busy)}
              onClick={() => void read(async () => {
                // Cells copied from a spreadsheet arrive with tabs between them.
                const cells = pasted.split("\n", 1)[0].includes("\t") ? parseTable(readCsv(pasted)) : null;
                return { ...(cells ?? parseText(pasted)), pictures: [] };
              })}
              type="button"
            >Check questions</button>
          </div>
        </div>
      </Dialog>
    );
  }

  const wrong = rows.filter((row) => problemsIn(row).length).length;
  const known = rows.filter((row) => row.known).length;
  return (
    <Dialog
      description={`${plural(rows.length, "question")} found${wrong ? `. ${wrong} ${wrong === 1 ? "needs" : "need"} something put right` : ""}${known ? `. ${known} ${known === 1 ? "is" : "are"} already in your bank` : ""}.`}
      dismissible={!busy}
      onClose={onClose}
      opened
      title="Check the questions"
      wide
    >
      <form className="form" onSubmit={(event) => void add(event)}>
        <div className="form-pair">
          <div className="field"><label htmlFor="i-subject">Subject or course</label><input autoComplete="off" className="input" id="i-subject" list="i-subjects" maxLength={80} onChange={(event) => setSubject(event.target.value)} required value={subject} /></div>
          <div className="field"><label htmlFor="i-topic">Topic{topicless < chosen.length ? " for those without one" : ""}</label><input autoComplete="off" className="input" id="i-topic" list="i-topics" maxLength={80} onChange={(event) => setTopic(event.target.value)} required={topicless > 0} value={topic} /></div>
          <datalist id="i-subjects">{subjectsIn(questions).map((item) => <option key={item} value={item} />)}</datalist>
          <datalist id="i-topics">{topicsIn(questions, subject).map((item) => <option key={item} value={item} />)}</datalist>
        </div>
        <div className="field"><label htmlFor="i-level">Class</label><select className="input input-fit" id="i-level" onChange={(event) => setLevel(event.target.value)} value={level}><option value="">Any class</option>{LEVELS.map((item) => <option key={item}>{item}</option>)}</select></div>
        <label className="switch">
          <span><strong>Available in practice</strong><small>{active ? "Students can meet these questions in practice exams." : "Only for exams you set, so nobody sees them early."}</small></span>
          <input checked={active} onChange={(event) => setActive(event.target.checked)} role="switch" type="checkbox" />
        </label>
        <ol className="import-list">
          {rows.map((row) => {
            const problems = problemsIn(row);
            const id = `i-${row.key}`;
            return (
              <li className={row.included ? "" : "import-out"} key={row.key}>
                <div className="import-head">
                  <label className="check"><input checked={row.included} disabled={problems.length > 0} onChange={(event) => change(row.key, { included: event.target.checked })} type="checkbox" /><span>Question {row.number}</span></label>
                  <span className="review-tags">
                    {row.known && <span className="tag tag-building">Already in your bank</span>}
                    {row.topic && <span className="tag">{row.topic}</span>}
                    {row.type === "theory" && <span className="tag">Theory, {plural(row.marks, "mark")}</span>}
                    <button aria-expanded={editing === row.key} className="btn btn-small btn-outline" onClick={() => setEditing(editing === row.key ? null : row.key)} type="button">{editing === row.key ? "Done" : "Edit"}</button>
                  </span>
                </div>
                {editing === row.key
                  ? <textarea aria-label={`Text of question ${row.number}`} className="input exam-text" onChange={(event) => change(row.key, { prompt: event.target.value })} rows={Math.min(10, row.prompt.split("\n").length + 2)} value={row.prompt} />
                  : <p className="exam-text review-prompt">{row.prompt}</p>}
                {row.pictures.length > 0 && (
                  <div className="import-picture">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a file still on this computer */}
                    <img alt={`Picture in question ${row.number}`} src={urls[row.pictures[0]]} />
                    {editing === row.key && <button className="btn btn-small btn-outline" onClick={() => change(row.key, { pictures: row.pictures.slice(1) })} type="button">{row.pictures.length > 1 ? "Use the next picture" : "Leave the picture out"}</button>}
                  </div>
                )}
                {row.type === "mcq" ? (
                  <ul className="import-options">
                    {row.options.map((option, index) => (
                      <li key={index}>
                        <button aria-label={`Option ${LETTERS[index] ?? index + 1} is correct in question ${row.number}`} aria-pressed={row.correctIndex === index} className={`bubble ${row.correctIndex === index ? "bubble-shaded" : ""}`} onClick={() => change(row.key, { correctIndex: index })} type="button">{LETTERS[index] ?? String.fromCharCode(65 + index)}</button>
                        {editing === row.key ? (
                          <>
                            <input aria-label={`Option ${index + 1} of question ${row.number}`} className="input exam-text" onChange={(event) => change(row.key, { options: row.options.map((item, position) => position === index ? event.target.value : item) })} value={option} />
                            {row.options.length > 4 && <button className="btn btn-small btn-outline" onClick={() => change(row.key, {
                              options: row.options.filter((_, position) => position !== index),
                              correctIndex: row.correctIndex === null || row.correctIndex === index ? null : row.correctIndex - (row.correctIndex > index ? 1 : 0),
                            })} type="button">Take out</button>}
                          </>
                        ) : <span className="exam-text">{option}</span>}
                      </li>
                    ))}
                    {editing === row.key && row.options.length < 4 && <li><button className="btn btn-small btn-outline" onClick={() => change(row.key, { options: [...row.options, ""] })} type="button">Add an option</button></li>}
                  </ul>
                ) : editing === row.key && (
                  <div className="field"><label htmlFor={`${id}-marks`}>Marks</label><input className="input input-short" id={`${id}-marks`} max={100} min={1} onChange={(event) => change(row.key, { marks: event.target.valueAsNumber || 0 })} type="number" value={row.marks || ""} /></div>
                )}
                {editing === row.key
                  ? <div className="field"><label htmlFor={`${id}-working`}>{row.type === "theory" ? "Mark scheme" : "Working"}</label><textarea className="input exam-text" id={`${id}-working`} onChange={(event) => change(row.key, { working: event.target.value })} rows={2} value={row.working} /></div>
                  : row.working && <p className="hint">{row.type === "theory" ? "Mark scheme" : "Working"}: {row.working}</p>}
                {[...problems, ...row.warnings, ...(row.pictures.length > 1 ? ["It has more than one picture, and only the first is used. Press Edit to use another."] : [])].map((text, index) => (
                  <p className={index < problems.length ? "import-problem" : "hint"} key={text}>{text}</p>
                ))}
              </li>
            );
          })}
        </ol>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions dialog-actions-sticky">
          <button className="btn btn-outline" disabled={Boolean(busy)} onClick={() => { setRows(null); setError(""); }} type="button"><ChevronLeft aria-hidden="true" size={18} /> Back</button>
          <button className="btn btn-primary" disabled={Boolean(busy) || !chosen.length} type="submit">{busy || `Add ${plural(chosen.length, "question")}`}</button>
        </div>
      </form>
    </Dialog>
  );
}
