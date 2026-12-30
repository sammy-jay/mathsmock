import { CalendarX2, ChevronRight, Hourglass, MoonStar, UserRoundX } from "lucide-react";

import { Count, Track } from "@/components/motion";
import { formatDay, isNearlyFull, stateOf, type PlatformTab } from "@/components/platform/shared";
import { ColumnChart } from "@/components/ui";
import { billingState } from "@/lib/billing";
import { formatDate, plural } from "@/lib/exam";
import { greeting } from "@/lib/insights";
import { KIND_LABEL } from "@/lib/labels";
import type { AccessRequest, PlatformData } from "@/lib/types";

const SHOWN = 6;
const TICKS = 3;

/** The next step up that reads well on an axis: 1, 2, 5, 10, 20, 50 and so on. */
function roundStep(size: number): number {
  const power = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, size))));
  return ([1, 2, 5].find((factor) => factor * power >= size) ?? 10) * power;
}

export default function OverviewView({ data, now, onCreate, onDismiss, onManage, onTab }: {
  data: PlatformData;
  now: number;
  onCreate: (from?: AccessRequest) => void;
  onDismiss: (item: AccessRequest) => void;
  onManage: (id: string) => void;
  onTab: (tab: PlatformTab) => void;
}) {
  const { earlier, organizations, sittingNow, weeks } = data;
  const total = (field: "students" | "teachers" | "studentLimit") => organizations.reduce((sum, item) => sum + item[field], 0);
  const waiting = data.requests.filter((item) => item.status === "new");
  const paused = organizations.filter((item) => item.status === "suspended").length;
  const checks = organizations.flatMap((account) => {
    const state = stateOf(account, now);
    if (state === "Paused") return [];
    const billing = billingState(account, now);
    if (account.paidUntil && billing !== "open" && billing !== "paid") {
      const ends = billing === "ending";
      return [{ account, icon: CalendarX2, title: `${account.name} ${ends ? "ends" : "ended"} ${formatDay(account.paidUntil)}`, detail: ends ? "Paid time is running out" : billing === "grace" ? "Still working for a few days more" : "New exams, students and practice are off until it’s renewed" }];
    }
    if (state === "Waiting for the owner") return [{ account, icon: UserRoundX, title: `${account.name}: the owner hasn’t signed in`, detail: `Account made ${formatDay(account.createdAt)}. Send a new link if the first was lost.` }];
    if (isNearlyFull(account)) return [{ account, icon: Hourglass, title: `${account.name} is ${account.students >= account.studentLimit ? "full" : "nearly full"}`, detail: `${account.students} of ${plural(account.studentLimit, "place")} used` }];
    if (state === "Quiet") return [{ account, icon: MoonStar, title: `${account.name} has gone quiet`, detail: account.lastActiveAt ? `Nobody has signed in since ${formatDay(account.lastActiveAt)}` : "Nobody has used it yet" }];
    return [];
  });
  const busiest = organizations.filter((item) => item.finishedLately).sort((first, second) => second.finishedLately - first.finishedLately).slice(0, SHOWN);
  const step = roundStep(Math.max(...weeks.map((week) => week.finished)) / TICKS);
  const thisWeek = weeks.at(-1)?.finished ?? 0;

  return (
    <>
      <section className="hero-panel">
        <div className="hero-main">
          <h1>{greeting(now)}</h1>
          <p>{[
            sittingNow > 0 && `${plural(sittingNow, "student")} ${sittingNow === 1 ? "is" : "are"} sitting an exam right now.`,
            waiting.length > 0 ? `${plural(waiting.length, "request")} for an account ${waiting.length === 1 ? "is" : "are"} waiting for you.` : `${plural(thisWeek, "exam")} finished in the last 7 days.`,
          ].filter(Boolean).join(" ")}</p>
          <div className="button-row">
            <button className="btn btn-yellow" onClick={() => onCreate()} type="button">New account</button>
            {organizations.length > 0 && <button className="btn btn-ghost" onClick={() => onTab("accounts")} type="button">See all accounts</button>}
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-head"><h2>Exams finished each week</h2></div>
          <ColumnChart
            caption="Exams finished in each of the last eight weeks"
            data={weeks.map((week) => ({ key: week.from, label: formatDay(week.from), value: week.finished, tip: plural(week.finished, "exam"), detail: `in the week from ${formatDay(week.from)}` }))}
            height={150}
            max={step * TICKS}
            ticks={Array.from({ length: TICKS + 1 }, (_, tick) => tick * step)}
          />
        </div>
      </section>
      <div className="stats">
        <button className="stat" onClick={() => onTab("accounts")} type="button"><span>Accounts</span><strong className="num"><Count value={organizations.length} /></strong><small>{paused ? `${paused} paused` : "Schools, centres and families"}</small></button>
        <button className="stat" onClick={() => onTab("teachers")} type="button"><span>Teachers</span><strong className="num"><Count value={total("teachers")} /></strong><small>Including account owners</small></button>
        <button className="stat" onClick={() => onTab("students")} type="button"><span>Students</span><strong className="num"><Count value={total("students")} /></strong><small>of {total("studentLimit").toLocaleString()} places</small></button>
        <div className="stat"><span>Sitting now</span><strong className="num"><Count value={sittingNow} /></strong><small>Across every account</small></div>
      </div>
      <div className="stack">
        {waiting.length > 0 && (
          <section className="panel">
            <div className="panel-head"><h2>Waiting for an account</h2><p>{plural(waiting.length, "request")}</p></div>
            <ul className="rows rows-inset">
              {waiting.map((item) => (
                <li className="row row-wrap" key={item.id}>
                  <span className="row-main">
                    <strong>{item.organization}</strong>
                    <small>{KIND_LABEL[item.kind]}, about {plural(item.students, "student")} · {formatDate(item.createdAt)}</small>
                    <small>{item.name}, <a className="link" href={`mailto:${item.email}`}>{item.email}</a>{item.phone && `, ${item.phone}`}</small>
                    {item.note && <span className="request-note">{item.note}</span>}
                  </span>
                  <button className="btn btn-small btn-outline" onClick={() => onDismiss(item)} type="button">Dismiss</button>
                  <button className="btn btn-small btn-primary" onClick={() => onCreate(item)} type="button">Set up account</button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {(earlier.attempts > 0 || earlier.questions > 0) && (
          <section className="panel">
            <div className="panel-head"><h2>Records from before accounts existed</h2></div>
            <p>{plural(earlier.attempts, "exam")} by {plural(earlier.students, "student")} and {plural(earlier.questions, "added question")} don’t belong to any account, so nobody can see them. {organizations.length ? "Open an account to move them into it." : "Create an account first, then move them into it."}</p>
          </section>
        )}
        <div className="two-up two-up-even">
          <section className="panel">
            <div className="panel-head"><h2>Accounts to check on</h2>{checks.length > SHOWN && <p>{SHOWN} of {checks.length}</p>}</div>
            {checks.length ? (
              <ul className="todo">
                {checks.slice(0, SHOWN).map((check) => (
                  <li key={check.account.id}><button onClick={() => onManage(check.account.id)} type="button">
                    <i><check.icon aria-hidden="true" size={20} /></i><span><strong>{check.title}</strong><small>{check.detail}</small></span><ChevronRight aria-hidden="true" size={19} />
                  </button></li>
                ))}
              </ul>
            ) : <p className="hint">Nothing to chase. Accounts show up here when their paid time is ending, the owner hasn’t signed in, places are running out, or nobody has used them for 30 days.</p>}
          </section>
          <section className="panel">
            <div className="panel-head"><div><h2>Busiest accounts</h2><p>Exams finished in the last eight weeks</p></div></div>
            {busiest.length ? (
              <ul className="compare">
                {busiest.map((item) => (
                  <li key={item.id}><button onClick={() => onManage(item.id)} type="button">
                    <span className="topic-line"><span>{item.name}</span><span className="num">{item.finishedLately}</span></span>
                    <Track percent={(item.finishedLately / busiest[0].finishedLately) * 100} />
                  </button></li>
                ))}
              </ul>
            ) : <p className="hint">No exams finished yet.</p>}
          </section>
        </div>
      </div>
    </>
  );
}
