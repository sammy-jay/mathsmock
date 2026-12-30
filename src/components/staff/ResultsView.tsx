import { Download } from "lucide-react";

import AttemptTags from "@/components/staff/AttemptTags";
import { ATTEMPT_LIMIT, downloadCsv, RESULT_HEADINGS, resultCells, titleOf } from "@/components/staff/shared";
import { Empty, Person, ScoreTag, ShowMore, useParts } from "@/components/ui";
import { formatDate, percentOf } from "@/lib/exam";
import type { DashboardData } from "@/lib/types";

export const ANY = "any";
const PRACTICE = "practice";
const STATUSES = ["To mark", "Marked", "With warnings"] as const;
export type ResultFilters = { classId: string; exam: string; student: string; status: typeof ANY | (typeof STATUSES)[number] };
export const NO_FILTERS: ResultFilters = { classId: ANY, exam: ANY, student: ANY, status: ANY };

export default function ResultsView({ data, filters, onFilters, onOpen }: {
  data: DashboardData;
  filters: ResultFilters;
  onFilters: (filters: ResultFilters) => void;
  onOpen: (attemptId: string) => void;
}) {
  const exams = [...new Map(data.attempts.flatMap((attempt) => attempt.examId ? [[attempt.examId, titleOf(attempt)] as const] : []))];
  const inClass = new Set(data.students.filter((student) => filters.classId === ANY || student.classIds.includes(filters.classId)).map((student) => student.id));
  const shown = data.attempts.filter((attempt) => {
    if (filters.classId !== ANY && !inClass.has(attempt.studentId ?? "")) return false;
    if (filters.student !== ANY && attempt.studentId !== filters.student) return false;
    if (filters.exam === PRACTICE ? attempt.examId : filters.exam !== ANY && attempt.examId !== filters.exam) return false;
    if (filters.status === "To mark") return attempt.markingStatus === "pending";
    if (filters.status === "Marked") return attempt.markingStatus !== "pending";
    if (filters.status === "With warnings") return attempt.warnings > 0;
    return true;
  });
  const [limit, more] = useParts(Object.values(filters).join("|"));
  const filtered = Object.values(filters).some((value) => value !== ANY);
  const set = (change: Partial<ResultFilters>) => onFilters({ ...filters, ...change });

  return (
    <>
      <header className="page-head">
        <div><h1>Results</h1><p>Review answers, mark written work and export scores for your records.{data.attempts.length >= ATTEMPT_LIMIT && ` Shows the latest ${ATTEMPT_LIMIT}. Open an exam to see all of its results.`}</p></div>
      </header>
      <section className="panel panel-flush">
        <div className="toolbar">
          <select aria-label="Exam" className="input" onChange={(event) => set({ exam: event.target.value })} value={filters.exam}>
            <option value={ANY}>All results</option><option value={PRACTICE}>Practice only</option>{exams.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
          <select aria-label="Class" className="input" onChange={(event) => set({ classId: event.target.value, student: ANY })} value={filters.classId}>
            <option value={ANY}>All classes</option>{data.classes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select aria-label="Student" className="input" onChange={(event) => set({ student: event.target.value })} value={filters.student}>
            <option value={ANY}>All students</option>{data.students.filter((student) => inClass.has(student.id)).map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
          </select>
          <select aria-label="Status" className="input" onChange={(event) => set({ status: event.target.value as ResultFilters["status"] })} value={filters.status}>
            <option value={ANY}>Any status</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <button className="btn btn-outline" disabled={!shown.length} onClick={() => downloadCsv("results", [["Student", "Exam", "Subject", ...RESULT_HEADINGS], ...shown.map((attempt) => [attempt.studentName, titleOf(attempt), attempt.subject, ...resultCells(attempt)])])} type="button"><Download aria-hidden="true" size={18} /> Export {shown.length} to CSV</button>
        </div>
        {shown.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Notes</th><th>Finished</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>
                {shown.slice(0, limit).map((attempt) => {
                  const pending = attempt.markingStatus === "pending";
                  return (
                    <tr key={attempt.id}>
                      <td><Person name={attempt.studentName} /></td>
                      <td>{titleOf(attempt)}<br /><span className="hint">{attempt.subject}</span></td>
                      <td><ScoreTag percent={percentOf(attempt)} /></td>
                      <td className="cell-notes"><AttemptTags attempt={attempt} /></td>
                      <td className="cell-quiet">{formatDate(attempt.submittedAt ?? attempt.createdAt)}</td>
                      <td><button aria-label={`${pending ? "Mark" : "Review"} ${attempt.studentName}, ${titleOf(attempt)}`} className={`btn btn-small ${pending ? "btn-primary" : "btn-outline"}`} onClick={() => onOpen(attempt.id)} type="button">{pending ? "Mark" : "Review"}</button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : filtered
          ? <Empty action={<button className="btn btn-outline" onClick={() => onFilters(NO_FILTERS)} type="button">Clear filters</button>} title="No results match">Nothing fits all of these filters.</Empty>
          : <Empty title="No results yet">Finished exams appear here.</Empty>}
        <ShowMore limit={limit} onMore={more} total={shown.length} />
      </section>
    </>
  );
}
