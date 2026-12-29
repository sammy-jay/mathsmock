"use client";

import { ClipboardCheck, FileText, GraduationCap, LayoutDashboard, LibraryBig, LogOut, MessagesSquare, Radio, School, Settings, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import AttemptReview from "@/components/staff/AttemptReview";
import ClassesView from "@/components/staff/ClassesView";
import ExamsView, { type ExamScreen } from "@/components/staff/ExamsView";
import LiveView from "@/components/staff/LiveView";
import MessagesView from "@/components/staff/MessagesView";
import OverviewView from "@/components/staff/OverviewView";
import QuestionsView from "@/components/staff/QuestionsView";
import ResultsView, { ANY, NO_FILTERS, type ResultFilters } from "@/components/staff/ResultsView";
import SettingsView from "@/components/staff/SettingsView";
import StudentsView from "@/components/staff/StudentsView";
import TeamView from "@/components/staff/TeamView";
import { timeLeft, useNow, type Save, type StaffTab } from "@/components/staff/shared";
import { Brand, Notice, type NoticeState } from "@/components/ui";
import { useHashTab } from "@/lib/hooks/use-hash-tab";
import { teamLabel } from "@/lib/labels";
import { messageOf, request, RequestError } from "@/lib/request";
import type { DashboardData, LiveAttempt, TeacherMessage } from "@/lib/types";

const TABS: { id: StaffTab; label: string; icon: typeof Users }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "exams", label: "Exams", icon: FileText },
  { id: "live", label: "Live exams", icon: Radio },
  { id: "results", label: "Results", icon: ClipboardCheck },
  { id: "classes", label: "Classes", icon: School },
  { id: "students", label: "Students", icon: Users },
  { id: "team", label: "Teachers", icon: GraduationCap },
  { id: "questions", label: "Question bank", icon: LibraryBig },
  { id: "messages", label: "Messages", icon: MessagesSquare },
  { id: "settings", label: "Settings", icon: Settings },
];
const TAB_IDS = TABS.map((tab) => tab.id);
const REFRESH_MS = 60000;
const LIVE_MS = 10000;

export default function StaffDashboard() {
  const router = useRouter();
  const [hashTab, openTab] = useHashTab<StaffTab>(TAB_IDS, "overview");
  const [data, setData] = useState<DashboardData | null>(null);
  const [live, setLive] = useState<LiveAttempt[]>([]);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [classFilter, setClassFilter] = useState(ANY);
  const [examScreen, setExamScreen] = useState<ExamScreen>({ name: "list" });
  const [openAttemptId, setOpenAttemptId] = useState<string | null>(null);
  const [threadId, setThreadId] = useState("");
  const now = useNow(1000);
  const isOwner = data?.me.role === "owner";
  const tab = hashTab === "team" && data && !isOwner ? "overview" : hashTab;
  const setTab = (next: StaffTab) => {
    setNotice((current) => (current?.kind === "success" ? null : current));
    openTab(next);
  };

  const failed = useCallback((error: unknown) => {
    if (error instanceof RequestError && error.status === 401) router.replace("/staff/login");
    else setNotice({ kind: "error", text: messageOf(error) });
  }, [router]);
  const loadLive = useCallback(async () => {
    try {
      setLive((await request<{ attempts: LiveAttempt[] }>("/api/staff/live")).attempts);
    } catch {
      // The next round is seconds away, and a lost connection already shows on any action.
    }
  }, []);
  const refresh = useCallback(async () => {
    try {
      const [result] = await Promise.all([request<DashboardData>("/api/staff/dashboard"), loadLive()]);
      setData(result);
    } catch (error) {
      failed(error);
    }
  }, [failed, loadLive]);

  useEffect(() => {
    const first = window.setTimeout(() => void refresh(), 0);
    const all = window.setInterval(() => void refresh(), REFRESH_MS);
    const quick = window.setInterval(() => void loadLive(), LIVE_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(all);
      window.clearInterval(quick);
    };
  }, [loadLive, refresh]);

  // On a phone the menu scrolls sideways, so bring the current page's button into view.
  const nav = useRef<HTMLElement>(null);
  const ready = data !== null;
  useEffect(() => {
    const current = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (nav.current && current) nav.current.scrollLeft = current.offsetLeft - (nav.current.clientWidth - current.offsetWidth) / 2;
  }, [tab, ready]);

  const save: Save = async (action, done) => {
    try {
      const result = await action();
      await refresh();
      setNotice(done ? { kind: "success", text: done } : null);
      if (done) window.scrollTo({ top: 0 });
      return result;
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) router.replace("/staff/login");
      throw error;
    }
  };
  const sendMessage = async (studentId: string, message: string) => {
    try {
      const { message: sent } = await request<{ message: TeacherMessage }>("/api/staff/messages", "POST", { studentId, message });
      setData((current) => current && { ...current, messages: [sent, ...current.messages] });
      return true;
    } catch (error) {
      failed(error);
      return false;
    }
  };
  const markRead = useCallback(async (studentId: string) => {
    try {
      await request("/api/staff/messages", "PATCH", { studentId });
      setData((current) => current && {
        ...current,
        messages: current.messages.map((message) => message.studentId === studentId && message.sender === "student" ? { ...message, read: true } : message),
      });
    } catch {
      // The unread badge stays, and opening the thread again retries.
    }
  }, []);

  const sitting = live.filter((attempt) => timeLeft(attempt, now) > 0);
  const badges: Partial<Record<StaffTab, number>> = {
    live: sitting.length,
    results: data?.attempts.filter((attempt) => attempt.markingStatus === "pending").length,
    messages: data?.messages.filter((message) => message.sender === "student" && !message.read).length,
  };
  const messageStudent = (studentId: string) => {
    setOpenAttemptId(null);
    setThreadId(studentId);
    setTab("messages");
  };
  const showResults = (change: Partial<ResultFilters>) => {
    setFilters({ ...NO_FILTERS, ...change });
    setTab("results");
  };
  const showExam = (screen: ExamScreen) => {
    setExamScreen(screen);
    setTab("exams");
  };

  return (
    <div className="admin">
      <aside className="admin-side">
        <Brand href="/staff" />
        {data && <p className="admin-org">{data.organization.name}<small>{data.me.name}</small></p>}
        <nav aria-label="Dashboard" ref={nav}>
          {TABS.filter(({ id }) => id !== "team" || isOwner).map(({ id, label, icon: Icon }) => (
            <button aria-current={tab === id ? "page" : undefined} key={id} onClick={() => { if (id === "exams") setExamScreen({ name: "list" }); setTab(id); }} type="button">
              <Icon aria-hidden="true" size={21} /><span>{id === "team" && data ? teamLabel(data.organization.kind).many : label}</span>
              {Boolean(badges[id]) && <span className={`count num ${id === "live" ? "count-live" : ""}`}>{badges[id]}</span>}
            </button>
          ))}
        </nav>
        <div className="admin-side-foot">
          <button onClick={async () => { await request("/api/staff/logout", "POST").catch(() => undefined); router.replace("/staff/login"); }} type="button"><LogOut aria-hidden="true" size={21} /><span>Sign out</span></button>
        </div>
      </aside>
      <main className="admin-main">
        <Notice notice={notice} onDismiss={() => setNotice(null)} />
        {!data ? (
          notice?.kind === "error"
            ? <button className="btn btn-primary" onClick={() => { setNotice(null); void refresh(); }} type="button">Try again</button>
            : <p className="hint" role="status">Loading your dashboard…</p>
        ) : (
          <>
            {tab === "overview" && <OverviewView data={data} now={now} onExam={showExam} onMessage={messageStudent} onOpen={setOpenAttemptId} onResults={showResults} onTab={setTab} sitting={sitting.length} />}
            {tab === "exams" && <ExamsView data={data} now={now} onOpen={setOpenAttemptId} onSave={save} onScreen={(screen) => { setExamScreen(screen); window.scrollTo({ top: 0 }); }} screen={examScreen} />}
            {tab === "live" && <LiveView active={live} now={now} onMessage={messageStudent} onSave={save} />}
            {tab === "results" && <ResultsView data={data} filters={filters} onFilters={setFilters} onOpen={setOpenAttemptId} />}
            {tab === "classes" && <ClassesView data={data} onSave={save} onStudents={(classId) => { setClassFilter(classId); setTab("students"); }} />}
            {tab === "students" && <StudentsView classFilter={classFilter} data={data} onClassFilter={setClassFilter} onMessage={messageStudent} onOpen={setOpenAttemptId} onSave={save} />}
            {tab === "team" && <TeamView data={data} onSave={save} />}
            {tab === "questions" && <QuestionsView data={data} onSave={save} />}
            {tab === "messages" && <MessagesView data={data} onRead={markRead} onSend={sendMessage} onThread={setThreadId} threadId={threadId} />}
            {tab === "settings" && <SettingsView data={data} onSave={save} />}
          </>
        )}
        {openAttemptId && <AttemptReview attemptId={openAttemptId} key={openAttemptId} onClose={() => setOpenAttemptId(null)} onMessage={messageStudent} onSave={save} />}
      </main>
    </div>
  );
}
