import type { Difficulty, QuestionType } from "@/lib/types";

/* Turns a teacher's own paper into questions. It works on lines of text or rows
   of a table, so it doesn't matter whether they were pasted or came from a file. */

export type Line = {
  text: string;
  /** Pictures that sat in this line, by position in the file's list of pictures. */
  pictures?: number[];
  warning?: string;
};

export type ImportedQuestion = {
  /** The number it had on the paper. */
  number: number;
  type: QuestionType;
  prompt: string;
  options: string[];
  correctIndex: number | null;
  topic: string;
  difficulty: Difficulty;
  marks: number;
  working: string;
  pictures: number[];
  warnings: string[];
};
export type Imported = { questions: ImportedQuestion[]; subject: string; topic: string };

const DEFAULT_MARKS = 5;
const DIFFICULTY: [RegExp, Difficulty][] = [[/^(simple|easy)/i, "simple"], [/^(average|medium|moderate|normal)/i, "average"], [/^(challenging|hard|difficult)/i, "challenging"]];
const difficultyOf = (value: string): Difficulty => DIFFICULTY.find(([pattern]) => pattern.test(value.trim()))?.[1] ?? "average";

const NUMBERED = /^\s*(?:q(?:uestion)?\s*)?\(?(\d{1,3})\s*[.):]\)?\s*(.*)$/i;
const NUMBER_ALONE = /^\s*q(?:uestion)?\s*(\d{1,3})\s*[.):]?\s*$/i;
const FIELD = /^\s*(subject|course|topic|difficulty|level|marks?|working|workings|explanation|solution|reason|mark(?:ing)? (?:scheme|guide))\s*[:=]\s*(.*)$/i;
const ANSWER = /^\s*(?:the\s+)?(?:correct\s+)?(?:answer|ans|key)(?:\s+is)?\s*(?:[:=–-]\s*|\.\s+|\s+(?=\(?[a-e]\)?[.)]?\s*$))(.*)$/i;
const KEY_HEADING = /^\s*(?:(?:the\s+)?(?:correct\s+)?answers?(?:\s+(?:key|sheet))?|answer\s+keys?|key|solutions?|marking\s+(?:scheme|guide))\s*[:.]?\s*$/i;
const KEY_ENTRY = /(\d{1,3})\s*[.):=–-]?\s*\(?([a-e])\)?(?=$|[\s,;.)|])/gi;
const HEADING = /^\s*(?:section|part|paper)\s+(?:[a-e]|\d|[ivx]+)\b.{0,60}$/i;
const OPTION_START = /(?:^|\s)(\*?)\s*[([]?([a-e])\s*[.)\]]\s*(?=\S)/gi;
const MARKS = /[([]\s*(\d{1,2})\s*(?:marks?|mks?)\s*[)\]]/gi;
const RIGHT = /\s*(?:\*+|✓|✔|\(correct\)|\[correct\])\s*$/i;

type Draft = Omit<ImportedQuestion, "type" | "marks" | "difficulty"> & {
  marks: number | null;
  difficulty: Difficulty | null;
  /** The options as they were written, in case they turn out to be parts of a theory question. */
  parts: string[];
  lowercase: boolean;
  /** What a line with no label of its own carries on from. */
  last: "prompt" | "option" | "working";
};

const newDraft = (number: number, prompt: string): Draft => ({
  number, prompt, options: [], correctIndex: null, topic: "", difficulty: null, marks: null, working: "", pictures: [], warnings: [], parts: [], lowercase: false, last: "prompt",
});

const join = (before: string, line: string, by: string) => (before && line ? `${before}${by}${line}` : before || line);
const indexOf = (letter: string) => letter.toUpperCase().charCodeAt(0) - 65;

/** Finds "A. … B. … C. …" in a line, taking up from the option that should come next. */
function optionsIn(line: string, next: number): { before: string; found: { letter: string; text: string; right: boolean; raw: string }[] } {
  const starts: { at: number; from: number; letter: string; starred: boolean }[] = [];
  for (const match of line.matchAll(OPTION_START)) {
    if (indexOf(match[2]) !== next + starts.length) continue;
    // All in one line, options are written the same way: "A. B. C." or "a) b) c)".
    if (starts.length && (match[2] === match[2].toUpperCase()) !== (starts[0].letter === starts[0].letter.toUpperCase())) continue;
    starts.push({ at: match.index, from: match.index + match[0].length, letter: match[2], starred: Boolean(match[1]) });
  }
  if (!starts.length) return { before: line, found: [] };
  return {
    before: line.slice(0, starts[0].at).trim(),
    found: starts.map(({ at, from, letter, starred }, index) => {
      const end = starts[index + 1]?.at ?? line.length;
      const text = line.slice(from, end).trim();
      return { letter, text: text.replace(RIGHT, ""), right: starred || RIGHT.test(text), raw: line.slice(at, end).trim() };
    }),
  };
}

function addOptions(draft: Draft, found: ReturnType<typeof optionsIn>["found"]): void {
  for (const { letter, raw, right, text } of found) {
    if (right) draft.correctIndex = draft.options.length;
    draft.options.push(text);
    draft.parts.push(raw);
    draft.lowercase = letter === letter.toLowerCase();
    draft.last = "option";
  }
}

function setAnswer(draft: Draft, value: string): void {
  const letter = /^\(?([a-e])\)?(?:$|[.):,\s])/i.exec(value)?.[1];
  const byText = draft.options.findIndex((option) => option.toLowerCase() === value.trim().toLowerCase());
  // A letter by itself is always the option's place, even when the options are blood groups A, B, AB and O.
  if (byText !== -1 && (!letter || value.trim().length > 1)) draft.correctIndex = byText;
  else if (letter && draft.options.length) draft.correctIndex = indexOf(letter);
  else if (!draft.options.length) {
    draft.working = join(draft.working, value, "\n");
    draft.last = "working";
  }
}

function finish(draft: Draft): ImportedQuestion | null {
  const { last, lowercase, parts, ...question } = draft;
  void last;
  const total = [...`${question.prompt}\n${parts.join("\n")}`.matchAll(MARKS)].reduce((sum, match) => sum + Number(match[1]), 0);
  // "(a) Define … (2 marks)  (b) State …" are parts to be written out, not options to choose from.
  const isParts = parts.length > 0 && question.correctIndex === null && ((lowercase && (total > 0 || parts.length !== 4)) || (total > 0 && parts.length !== 4));
  if (isParts) {
    question.prompt = join(question.prompt, parts.join("\n"), "\n");
    question.options = [];
  }
  const theory = !question.options.length;
  const only = [...question.prompt.matchAll(MARKS)];
  // One total at the end is shown by the app itself. Marks for each part stay where they are.
  if (theory && only.length === 1 && question.prompt.trimEnd().endsWith(only[0][0])) question.prompt = question.prompt.trimEnd().slice(0, -only[0][0].length).trimEnd();
  if (!question.prompt && !question.pictures.length && !question.options.length) return null;
  if (question.correctIndex !== null && question.correctIndex >= question.options.length) question.correctIndex = null;
  return {
    ...question,
    prompt: question.prompt.trim(),
    working: question.working.trim(),
    type: theory ? "theory" : "mcq",
    difficulty: question.difficulty ?? "average",
    marks: question.marks ?? (total || DEFAULT_MARKS),
  };
}

export function parseLines(lines: Line[]): Imported {
  const drafts: Draft[] = [];
  const defaults = { subject: "", topic: "", difficulty: null as Difficulty | null };
  const key: [number, string][] = [];
  let inKey = false;
  let current: Draft | null = null;

  for (const { pictures = [], text, warning } of lines) {
    const line = text.replace(/\u00a0/g, " ").trimEnd();
    if (inKey) {
      for (const [, number, letter] of line.matchAll(KEY_ENTRY)) key.push([Number(number), letter]);
      continue;
    }
    if (current && warning && !current.warnings.includes(warning)) current.warnings.push(warning);
    if (!line.trim()) {
      current?.pictures.push(...pictures);
      continue;
    }
    // "Answers: 1. B  2. C" on one line, or a heading with the key under it.
    if (drafts.length && (KEY_HEADING.test(line) || (/^\s*answers?\b/i.test(line) && [...line.matchAll(KEY_ENTRY)].length > 1))) {
      inKey = true;
      for (const [, number, letter] of line.matchAll(KEY_ENTRY)) key.push([Number(number), letter]);
      continue;
    }
    if (HEADING.test(line) && !NUMBERED.test(line)) {
      current = null;
      continue;
    }

    const field = FIELD.exec(line);
    if (field) {
      const name = field[1].toLowerCase();
      const value = field[2].trim();
      if (name === "subject" || name === "course") defaults.subject ||= value;
      else if (name === "topic") { if (current) current.topic = value; else defaults.topic = value; }
      else if (name === "difficulty" || name === "level") { if (current) current.difficulty = difficultyOf(value); else defaults.difficulty = difficultyOf(value); }
      else if (name.startsWith("mark") && !name.includes(" ")) { if (current && Number.parseInt(value, 10)) current.marks = Number.parseInt(value, 10); }
      else if (current) {
        current.working = join(current.working, value, "\n");
        current.last = "working";
      }
      continue;
    }

    const answer = current && ANSWER.exec(line);
    if (current && answer) {
      setAnswer(current, answer[1].trim());
      continue;
    }

    const numbered = NUMBERED.exec(line) ?? NUMBER_ALONE.exec(line);
    const number = numbered ? Number(numbered[1]) : 0;
    // A number out of turn is more likely to belong to the question, as in a list of statements.
    const expected = !current ? drafts.length === 0 || number === 1 || number === (drafts.at(-1)?.number ?? 0) + 1 : number === current.number + 1 || (current.options.length >= 2 && (number === 1 || number > current.number));
    if (numbered && expected) {
      const { before, found } = optionsIn(numbered[2] ?? "", 0);
      const inline = found.length >= 3;
      current = newDraft(number, (inline ? before : numbered[2] ?? "").trim());
      if (inline) addOptions(current, found);
      current.pictures.push(...pictures);
      if (warning) current.warnings.push(warning);
      drafts.push(current);
      continue;
    }
    // Anything before the first question is the paper's title and instructions.
    if (!current) continue;
    current.pictures.push(...pictures);

    const { before, found } = optionsIn(line, current.options.length);
    if (found.length && (!before || (current.options.length === 0 && found.length >= 3)) && current.last !== "working") {
      if (before) current.prompt = join(current.prompt, before, "\n");
      addOptions(current, found);
    } else if (current.last === "working") current.working = join(current.working, line.trim(), "\n");
    else if (current.last === "option") {
      const last = current.options.length - 1;
      if (RIGHT.test(line)) current.correctIndex = last;
      current.options[last] = join(current.options[last], line.trim().replace(RIGHT, ""), " ");
      current.parts[last] = join(current.parts[last], line.trim(), " ");
    } else current.prompt = join(current.prompt, line.trim(), "\n");
  }

  // Sections often start again from 1, so each key entry goes to the first question with that number still waiting.
  for (const [number, letter] of key) {
    const draft = drafts.find((item) => item.number === number && item.options.length > 0 && item.correctIndex === null);
    if (draft) draft.correctIndex = indexOf(letter);
  }
  const questions = drafts.flatMap((draft) => finish({ ...draft, topic: draft.topic || defaults.topic, difficulty: draft.difficulty ?? defaults.difficulty }) ?? []);
  return { questions, subject: defaults.subject, topic: defaults.topic };
}

export const parseText = (text: string): Imported => parseLines(text.split(/\r\n|\r|\n/).map((line) => ({ text: line })));

const COLUMNS: [name: string, pattern: RegExp][] = [
  ["a", /^(option\s*)?\(?a\)?$/i], ["b", /^(option\s*)?\(?b\)?$/i], ["c", /^(option\s*)?\(?c\)?$/i], ["d", /^(option\s*)?\(?d\)?$/i],
  ["prompt", /^(question|prompt)(\s*text)?$/i], ["answer", /^(correct\s*)?(answer|option|ans|key)$/i], ["topic", /^topic$/i], ["subject", /^(subject|course)$/i],
  ["difficulty", /^(difficulty|level)$/i], ["marks", /^marks?$/i], ["working", /^(workings?|explanation|solution|reason|mark(ing)?\s*(scheme|guide))$/i],
];

/** Reads a spreadsheet with one question to a row. Null when its first row isn't the headings. */
export function parseTable(rows: string[][]): Imported | null {
  const top = rows.findIndex((row) => row.some((cell) => cell.trim()));
  if (top === -1) return { questions: [], subject: "", topic: "" };
  const column = new Map<string, number>();
  rows[top].forEach((cell, index) => {
    const name = COLUMNS.find(([, pattern]) => pattern.test(cell.trim()))?.[0];
    if (name && !column.has(name)) column.set(name, index);
  });
  if (!column.has("prompt")) return null;
  let subject = "";
  const questions = rows.slice(top + 1).flatMap((row, index) => {
    const cell = (name: string) => row[column.get(name) ?? -1]?.trim() ?? "";
    subject ||= cell("subject");
    const draft = newDraft(index + 1, cell("prompt"));
    draft.options = ["a", "b", "c", "d"].map(cell);
    if (!draft.options.some(Boolean)) draft.options = [];
    setAnswer(draft, cell("answer"));
    draft.topic = cell("topic");
    if (cell("difficulty")) draft.difficulty = difficultyOf(cell("difficulty"));
    draft.marks = Number.parseInt(cell("marks"), 10) || null;
    draft.working = join(draft.working, cell("working"), "\n");
    return finish(draft) ?? [];
  });
  return { questions, subject, topic: "" };
}

/** Reads CSV, or cells copied from a spreadsheet, which are separated by tabs. */
export function readCsv(text: string): string[][] {
  const first = text.split("\n", 1)[0];
  const by = ["\t", ";", ","].reduce((best, mark) => (first.split(mark).length > first.split(best).length ? mark : best), ",");
  const rows: string[][] = [[""]];
  let quoted = false;
  for (let at = text.charCodeAt(0) === 0xfeff ? 1 : 0; at < text.length; at++) {
    const char = text[at];
    const row = rows[rows.length - 1];
    if (quoted) {
      if (char !== '"') row[row.length - 1] += char;
      else if (text[at + 1] === '"') { row[row.length - 1] += '"'; at++; }
      else quoted = false;
    } else if (char === '"' && !row[row.length - 1]) quoted = true;
    else if (char === by) row.push("");
    else if (char === "\n") rows.push([""]);
    else if (char !== "\r") row[row.length - 1] += char;
  }
  return rows;
}

/** What has to be put right before a question can be added, in words for the teacher. */
export function problemsIn(question: Pick<ImportedQuestion, "type" | "prompt" | "options" | "correctIndex" | "marks" | "working">): string[] {
  const problems: string[] = [];
  if (!question.prompt.trim()) problems.push("It has no question text.");
  if (question.prompt.length > 1000) problems.push(`The question is ${question.prompt.length.toLocaleString("en")} characters long. The most is 1,000.`);
  if (question.working.length > 5000) problems.push("The working is longer than 5,000 characters.");
  if (question.type === "theory") {
    if (question.marks < 1 || question.marks > 100) problems.push("Give it from 1 to 100 marks.");
    return problems;
  }
  if (question.options.length !== 4) problems.push(`It has ${question.options.length} ${question.options.length === 1 ? "option" : "options"}. Every objective question needs four.`);
  else if (question.options.some((option) => !option.trim())) problems.push("One of its options is empty.");
  if (question.options.some((option) => option.length > 300)) problems.push("One of its options is longer than 300 characters.");
  if (question.correctIndex === null) problems.push("Shade the correct option.");
  return problems;
}

/** For spotting a question that is already in the bank, however it was spaced or punctuated. */
export const promptKey = (prompt: string): string => prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
