"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { LETTERS } from "@/lib/exam";
import type { Question } from "@/lib/types";

export default function TryQuestion({ questions }: { questions: Question[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const question = questions[index];
  const answer = picked[question.id];
  const done = answer !== undefined;
  const right = answer === question.correctIndex;

  return (
    <div className="try">
      <div className="try-paper">
        <div className="try-head"><strong>{question.subject}</strong><span>{question.topic}</span></div>
        <p className="exam-text try-prompt"><b className="num">{index + 1}.</b> {question.prompt}</p>
        <div className="try-options">
          {question.options?.map((option, position) => (
            <button aria-pressed={answer === position} disabled={done} key={option} onClick={() => setPicked({ ...picked, [question.id]: position })} type="button">
              <span className={`bubble ${answer === position ? "bubble-shaded" : ""}`}>{LETTERS[position]}</span>
              <span className="exam-text">{option}</span>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="try-answer">
          {done ? (
            <>
              <p><strong>{right ? "Correct." : `The answer is ${LETTERS[question.correctIndex ?? 0]}.`}</strong> <span className="exam-text">{question.working}</span></p>
              {index < questions.length - 1 && <button className="link" onClick={() => setIndex(index + 1)} type="button">Next question <ArrowRight aria-hidden="true" size={17} /></button>}
            </>
          ) : <p>Shade a bubble to answer. This is a real question from the bank.</p>}
        </div>
      </div>
      <div aria-hidden="true" className="try-sheet">
        {questions.map((item, row) => (
          <div key={item.id}>
            <span className="num">{row + 1}</span>
            {LETTERS.map((letter, position) => <span className={`bubble ${picked[item.id] === position ? "bubble-shaded" : ""}`} key={letter}>{letter}</span>)}
          </div>
        ))}
      </div>
    </div>
  );
}
