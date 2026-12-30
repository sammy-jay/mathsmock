"use client";

import { useState } from "react";

import { Pill } from "@/components/motion";
import { buildPool, drawSize, plural, type QuestionMix } from "@/lib/exam";
import { inScope, SCOPES, type Scope } from "@/lib/levels";
import { subjectsIn, topicsIn, typeOf, subjectOf } from "@/lib/subjects";
import type { Attempt, BankItem, ExamRules, Level, QuestionType, SiteSettings } from "@/lib/types";

/** A topic to start from, when a student comes here from a suggestion. */
export type Preset = { subject: string; topic: string };
export type ExamChoice = { subject: string; pool: BankItem[]; count: number };

const MIXES: { name: QuestionMix; description: string }[] = [
  { name: "Mixed", description: "A spread of topics, starting with questions you haven’t seen" },
  { name: "New first", description: "Only questions you haven’t seen" },
  { name: "Weak topics", description: "Topics where you score under 75%" },
  { name: "Retry mistakes", description: "What you missed in your last exam" },
];
const EMPTY_POOL: Record<QuestionMix, string> = {
  Mixed: "There are no questions for these choices yet.",
  "New first": "You’ve seen every question here. Choose another mix or add topics.",
  "Weak topics": "There are no questions for these choices yet.",
  "Retry mistakes": "No mistakes to retry in these topics. Finish an exam first or choose another mix.",
};
const TYPE_LABEL: Record<QuestionType, string> = { mcq: "Objective", theory: "Theory" };
const MAX_QUESTIONS = 20;

export default function PracticeView({
  attempts,
  bank: whole,
  levels,
  onStart,
  preset,
  settings,
  studentName,
}: {
  attempts: Attempt[];
  bank: BankItem[];
  levels: Level[];
  onStart: (choice: ExamChoice) => void;
  preset?: Preset;
  settings: SiteSettings;
  studentName: string;
}) {
  const scopes = SCOPES.filter(({ id }) => whole.some((question) => question.level && inScope(question, id)));
  const [scope, setScope] = useState<Scope>(() => startingScope(whole, levels, preset));
  const bank = whole.filter((question) => inScope(question, scope));
  const subjects = subjectsIn(bank);
  const [pickedSubject, setPickedSubject] = useState(preset?.subject ?? subjects[0]);
  const [pickedType, setPickedType] = useState<QuestionType>("mcq");
  const [pickedTopics, setPickedTopics] = useState<string[] | null>(preset ? [preset.topic] : null); // null means every topic
  const [mix, setMix] = useState<QuestionMix>("Mixed");
  const [wantedCount, setWantedCount] = useState(10);

  const subject = subjects.includes(pickedSubject) ? pickedSubject : subjects[0];
  const types = (["mcq", "theory"] as const).filter((item) =>
    bank.some((question) => subjectOf(question) === subject && typeOf(question) === item),
  );
  const type = types.includes(pickedType) ? pickedType : types[0];
  const allTopics = topicsIn(bank, subject, type);
  const topics = pickedTopics ?? allTopics;
  const pool = buildPool({ attempts, bank, mix, subject, topics, type });
  const largest = drawSize(pool, MAX_QUESTIONS);
  const count = drawSize(pool, wantedCount);
  const minutes = Math.ceil((count * settings.secondsPerQuestion) / 60);
  const presets = [5, 10, 15, 20].filter((preset) => preset < largest);

  const toggleTopic = (topic: string) => {
    if (!pickedTopics) return setPickedTopics([topic]);
    const next = pickedTopics.includes(topic)
      ? pickedTopics.filter((item) => item !== topic)
      : [...pickedTopics, topic];
    setPickedTopics(next.length && next.length < allTopics.length ? next : null);
  };

  if (!whole.length) return <p className="hint">There are no questions in the bank yet. Ask your teacher to add some.</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Practise on your own</h1>
          <p>Choose what to practise. The cover sheet shows exactly what you’ll sit.</p>
        </div>
      </header>
      <div className="setup">
        <div className="panel setup-form">
          {scopes.length > 1 && (
            <fieldset>
              <legend>Class</legend>
              <div className="chips">
                {scopes.map(({ id, label }) => (
                  <button aria-pressed={scope === id} className="chip" key={id} onClick={() => { setScope(id); setPickedTopics(null); }} type="button">{label}</button>
                ))}
              </div>
              <p className="hint">You can practise for any class, to revise or to work ahead.</p>
            </fieldset>
          )}
          <fieldset>
            <legend>Subject</legend>
            <div className="choices choices-many">
              {subjects.map((item) => (
                <label className="choice" key={item}>
                  <input
                    checked={subject === item}
                    name="subject"
                    onChange={() => { setPickedSubject(item); setPickedType("mcq"); setPickedTopics(null); }}
                    type="radio"
                  />
                  <span><strong>{item}</strong><small>{plural(bank.filter((question) => subjectOf(question) === item).length, "question")}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          {types.length > 1 && (
            <fieldset>
              <legend>Section</legend>
              <div className="choices">
                {types.map((item) => (
                  <label className="choice" key={item}>
                    <input checked={type === item} name="type" onChange={() => { setPickedType(item); setPickedTopics(null); }} type="radio" />
                    <span><strong>{TYPE_LABEL[item]}</strong><small>{item === "mcq" ? "Multiple choice, marked instantly" : "Written answers, marked by your teacher"}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend>Topics</legend>
            <div className="chips">
              <button aria-pressed={!pickedTopics} className="chip" onClick={() => setPickedTopics(null)} type="button">All topics</button>
              {allTopics.map((topic) => (
                <button aria-pressed={Boolean(pickedTopics?.includes(topic))} className="chip" key={topic} onClick={() => toggleTopic(topic)} type="button">{topic}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Which questions</legend>
            <div className="choices">
              {MIXES.map((item) => (
                <label className="choice" key={item.name}>
                  <input checked={mix === item.name} name="mix" onChange={() => setMix(item.name)} type="radio" />
                  <span><strong>{item.name}</strong><small>{item.description}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          {largest > 0 && (
            <fieldset>
              <legend>How many</legend>
              <div className="segments">
                {[...presets, largest].map((preset) => (
                  <button aria-pressed={count === drawSize(pool, preset)} className="num" key={preset} onClick={() => setWantedCount(preset === largest ? MAX_QUESTIONS : preset)} type="button">{count === drawSize(pool, preset) && <Pill group="practice-count" />}{preset}</button>
                ))}
              </div>
              <p className="hint">Exams lean on average and challenging questions. Simple ones make up a tenth at most.</p>
            </fieldset>
          )}
        </div>

        <aside aria-label="Exam cover sheet" className="cover">
          <div className="cover-paper">
            <h2>{subject}</h2>
            <p className="cover-section">{TYPE_LABEL[type]}</p>
            <dl>
              <div><dt>Candidate</dt><dd>{studentName}</dd></div>
              {scopes.length > 1 && <div><dt>Class</dt><dd>{scopes.find(({ id }) => id === scope)?.label}</dd></div>}
              <div><dt>Questions</dt><dd className="num">{count}</dd></div>
              <div><dt>Time allowed</dt><dd>{plural(minutes, "minute")}</dd></div>
              <div><dt>Topics</dt><dd>{pickedTopics ? pickedTopics.length === 1 ? pickedTopics[0] : `${pickedTopics.length} of ${allTopics.length}` : "All"}</dd></div>
            </dl>
            <h3>Instructions</h3>
            <ul>
              <RuleList rules={settings} />
            </ul>
          </div>
          {count === 0 && <p className="cover-empty" role="status">{EMPTY_POOL[mix]}</p>}
          <button className="btn btn-primary btn-large btn-wide" disabled={!count} onClick={() => onStart({ subject, pool, count })} type="button">Start practice</button>
        </aside>
      </div>
    </>
  );
}

/** The student's own class, or the first one that has the topic they came to practise. */
function startingScope(bank: BankItem[], levels: Level[], preset?: Preset): Scope {
  const usual: Scope[] = [...levels, "SS", "JSS"];
  const has = (scope: Scope) => bank.some((question) => inScope(question, scope) && (!preset || (question.subject === preset.subject && question.topic === preset.topic)));
  return usual.find(has) ?? usual[0];
}

/** What a student agrees to before any exam, set by a teacher or not. */
export function RuleList({ rules }: { rules: ExamRules }) {
  return (
    <>
      <li>The clock starts when you press Start and does not stop, even if you close the page.</li>
      <li>{rules.fullscreenRequired
        ? "Stay in full screen. Leaving it, or switching to another tab or app, is recorded as a warning."
        : "Stay on this page. Switching to another tab or app is recorded as a warning."}</li>
      {rules.autoSubmitOnWarnings && <li>At {plural(rules.warningLimit, "warning")}, your exam is submitted as it stands.</li>}
      <li>Your teacher can follow your progress while you work.</li>
    </>
  );
}
