"use client";

import { useState } from "react";

const SHOWN_ON_PHONES = 7;

/** How many questions there are in each subject and class. A phone shows the first few until asked for the rest. */
export default function SubjectTable({ caption, levels, rows }: { caption: string; levels: string[]; rows: { subject: string; counts: number[] }[] }) {
  const [all, setAll] = useState(false);
  return (
    <div>
      <table>
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Subject</th>{levels.map((level) => <th className="num" key={level} scope="col">{level}</th>)}</tr></thead>
        <tbody>
          {rows.map(({ counts, subject }, index) => (
            <tr className={all || index < SHOWN_ON_PHONES ? undefined : "subject-later"} key={subject}>
              <th scope="row">{subject}</th>
              {counts.map((count, column) => <td className="num" key={levels[column]}>{count}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!all && rows.length > SHOWN_ON_PHONES && <button className="btn btn-outline subject-more" onClick={() => setAll(true)} type="button">Show all {rows.length} subjects</button>}
    </div>
  );
}
