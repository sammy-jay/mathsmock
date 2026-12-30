import { CalendarClock, CalendarX2, ChevronRight, Hourglass, MoonStar, UserRoundX } from "lucide-react";

import { Count, Track } from "@/components/motion";
import { WeekChart } from "@/components/platform/charts";
import { formatDay, isNearlyFull, renewalsOf, stateOf, type KindFilter, type PlatformTab } from "@/components/platform/shared";
import { billingState, formatNaira } from "@/lib/billing";
import { plural } from "@/lib/exam";
import { greeting } from "@/lib/insights";
import { KIND_LABEL } from "@/lib/labels";
import type { AccessRequest, PlatformData } from "@/lib/types";

const SHOWN = 6;
const REQUESTS_SHOWN = 3;
const RENEWALS_SHOWN = 3;

export default function OverviewView({ data, now, onAccounts, onCreate, onOpen, onTab }: {
  data: PlatformData;
  now: number;
  onAccounts: (kind: KindFilter) => void;
  onCreate: (from?: AccessRequest) => void;
  onOpen: (id: string) => void;
  onTab: (tab: PlatformTab) => void;
}) {
  const { earlier, money, organizations, people, sittingNow, weeks } = data;
  const total = (field: "students" | "studentLimit") => organizations.reduce((sum, item) => sum + item[field], 0);
  const waiting = data.requests.filter((item) => item.status === "new");
  const renewals = renewalsOf(organizations, now);
  const [lastMonth, thisMonth] = money.months.slice(-2);
  const kindTile = (kind: "school" | "centre", label: string) => {
    const all = organizations.filter((item) => item.kind === kind);
    const active = all.filter((item) => stateOf(item, now) === "Active").length;
    return <button className="stat" onClick={() => onAccounts(kind)} type="button"><span>{label}</span><strong className="num"><Count value={all.length} /></strong><small>{all.length ? `${active} in use` : "None yet"}</small></button>;
  };
  const checks = organizations.flatMap((account) => {
    const state = stateOf(account, now);
    if (state === "Paused") return [];
    const billing = billingState(account, now);
    // Those still running are listed under payments.
    if (account.paidUntil && (billing === "grace" || billing === "ended")) return [{ account, icon: CalendarX2, title: `${account.name} ended ${formatDay(account.paidUntil)}`, detail: billing === "grace" ? "Still working for a few days more" : "New exams, students and practice are off until it’s renewed" }];
    if (state === "Waiting for the owner") return [{ account, icon: UserRoundX, title: `${account.name}: the owner hasn’t signed in`, detail: `Account made ${formatDay(account.createdAt)}. Send a new link if the first was lost.` }];
    if (isNearlyFull(account)) return [{ account, icon: Hourglass, title: `${account.name} is ${account.students >= account.studentLimit ? "full" : "nearly full"}`, detail: `${account.students} of ${plural(account.studentLimit, "place")} used` }];
    if (state === "Quiet") return [{ account, icon: MoonStar, title: `${account.name} has gone quiet`, detail: account.lastActiveAt ? `Nobody has signed in since ${formatDay(account.lastActiveAt)}` : "Nobody has used it yet" }];
    return [];
  });
  const busiest = organizations.filter((item) => item.finishedLately).sort((first, second) => second.finishedLately - first.finishedLately).slice(0, SHOWN);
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
            {organizations.length > 0 && <button className="btn btn-ghost" onClick={() => onAccounts("any")} type="button">See all accounts</button>}
          </div>
        </div>
        <div className="hero-card">
          <div className="hero-card-head"><h2>Exams finished each week</h2></div>
          <WeekChart weeks={weeks} />
        </div>
      </section>
      <div className="stats stats-six">
        {kindTile("school", "Schools")}
        {kindTile("centre", "Tutorial centres")}
        <button className="stat" onClick={() => onTab("teachers")} type="button"><span>Teachers</span><strong className="num"><Count value={people.teachers} /></strong><small>In all accounts</small></button>
        <button className="stat" onClick={() => onTab("parents")} type="button"><span>Parents</span><strong className="num"><Count value={people.parents} /></strong><small>{plural(organizations.filter((item) => item.kind === "family").length, "family account")}</small></button>
        <button className="stat" onClick={() => onTab("students")} type="button"><span>Students</span><strong className="num"><Count value={total("students")} /></strong><small>of {total("studentLimit").toLocaleString()} places</small></button>
        <div className="stat"><span>Sitting now</span><strong className="num"><Count value={sittingNow} /></strong><small>Exams under way</small></div>
      </div>
      <div className="stack">
        {(earlier.attempts > 0 || earlier.questions > 0) && (
          <section className="panel">
            <div className="panel-head"><h2>Records from before accounts existed</h2></div>
            <p>{plural(earlier.attempts, "exam")} by {plural(earlier.students, "student")} and {plural(earlier.questions, "added question")} don’t belong to any account, so nobody can see them. {organizations.length ? "Open an account to move them into it." : "Create an account first, then move them into it."}</p>
          </section>
        )}
        <div className="two-up two-up-even">
          <section className="panel">
            <div className="panel-head"><h2>New requests</h2><button className="link" onClick={() => onTab("requests")} type="button">{waiting.length > REQUESTS_SHOWN ? `See all ${waiting.length}` : "All requests"}</button></div>
            {waiting.length ? (
              <ul className="rows rows-inset">
                {waiting.slice(0, REQUESTS_SHOWN).map((item) => (
                  <li className="row row-ask" key={item.id}>
                    <span className="row-main"><strong>{item.organization}</strong><small>{KIND_LABEL[item.kind]}, about {plural(item.students, "student")}</small><small>{item.name} · {formatDay(item.createdAt)}</small></span>
                    <button className="btn btn-small btn-primary" onClick={() => onCreate(item)} type="button">Set up account</button>
                  </li>
                ))}
              </ul>
            ) : <p className="hint">Nobody is waiting. Requests from your website’s form show up here.</p>}
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Payments</h2><button className="link" onClick={() => onTab("billing")} type="button">Open billing</button></div>
            <dl className="figures">
              <div><dt>Received this month</dt><dd className="num">{formatNaira(thisMonth.received)}</dd><dd>{formatNaira(lastMonth.received)} last month</dd></div>
              <div><dt>Still to be paid</dt><dd className="num">{formatNaira(money.due.amount)}</dd><dd className={money.overdue.invoices ? "down" : ""}>{money.overdue.invoices ? `${formatNaira(money.overdue.amount)} is overdue` : plural(money.due.invoices, "invoice")}</dd></div>
            </dl>
            {renewals.length > 0 && (
              <ul className="todo">
                {renewals.slice(0, RENEWALS_SHOWN).map((account) => (
                  <li key={account.id}><button onClick={() => onOpen(account.id)} type="button">
                    <i><CalendarClock aria-hidden="true" size={20} /></i><span><strong>{account.name}</strong><small>Paid until {formatDay(account.paidUntil)}</small></span><ChevronRight aria-hidden="true" size={19} />
                  </button></li>
                ))}
              </ul>
            )}
            {renewals.length !== 0 && renewals.length <= RENEWALS_SHOWN ? null : <p className="hint">{renewals.length ? `${renewals.length - RENEWALS_SHOWN} more end within 30 days.` : "No account ends in the next 30 days."}</p>}
          </section>
          <section className="panel">
            <div className="panel-head"><h2>Accounts to check on</h2>{checks.length > SHOWN && <p>{SHOWN} of {checks.length}</p>}</div>
            {checks.length ? (
              <ul className="todo">
                {checks.slice(0, SHOWN).map((check) => (
                  <li key={check.account.id}><button onClick={() => onOpen(check.account.id)} type="button">
                    <i><check.icon aria-hidden="true" size={20} /></i><span><strong>{check.title}</strong><small>{check.detail}</small></span><ChevronRight aria-hidden="true" size={19} />
                  </button></li>
                ))}
              </ul>
            ) : <p className="hint">Nothing to chase. Accounts show up here when their paid time has ended, the owner hasn’t signed in, places are running out, or nobody has used them for 30 days.</p>}
          </section>
          <section className="panel">
            <div className="panel-head"><div><h2>Busiest accounts</h2><p>Exams finished in the last eight weeks</p></div></div>
            {busiest.length ? (
              <ul className="compare">
                {busiest.map((item) => (
                  <li key={item.id}><button onClick={() => onOpen(item.id)} type="button">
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
