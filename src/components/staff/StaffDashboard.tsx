"use client";

import { ClipboardCheck, CreditCard, FilePlus2, FileText, GraduationCap, LayoutDashboard, LibraryBig, MessagesSquare, Radio, School, Settings, Users } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import Finder, { type FinderItem } from "@/components/Finder";
import { Page } from "@/components/motion";
import Shell, { type ShellItem } from "@/components/Shell";
import AttemptReview from "@/components/staff/AttemptReview";
import BillingView, { BillingNotice } from "@/components/staff/BillingView";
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
import { classNames, stageOf, timeLeft, type Save, type StaffTab } from "@/components/staff/shared";
import { Skeleton, Toast, type NoticeState } from "@/components/ui";
import { useHashTab } from "@/lib/hooks/use-hash-tab";
import { useNow } from "@/lib/hooks/use-now";
import { teamLabel } from "@/lib/labels";
import { messageOf, request, RequestError } from "@/lib/request";
import type { DashboardData, LiveAttempt, Question, TeacherMessage } from "@/lib/types";

const TABS: ShellItem<StaffTab>[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "exams", label: "Exams", icon: FileText, group: "Exams" },
  { id: "live", label: "Live exams", icon: Radio, live: true },
  { id: "results", label: "Results", icon: ClipboardCheck },
  { id: "questions", label: "Question bank", icon: LibraryBig },
  { id: "classes", label: "Classes", icon: School, group: "People" },
  { id: "students", label: "Students", icon: Users },
  { id: "team", label: "Teachers", icon: GraduationCap },
  { id: "messages", label: "Messages", icon: MessagesSquare },
  { id: "billing", label: "Billing", icon: CreditCard, group: "Account" },
  { id: "settings", label: "Settings", icon: Settings },
];
const DOCK: StaffTab[] = ["overview", "exams", "results", "students"];
const TAB_IDS = TABS.map((tab) => tab.id);
/** Pages that only owners have. */
const OWNER_TABS: StaffTab[] = ["team", "billing"];
/** What Paystack's page sends people back with. */
const PAYMENT_NOTICE: Record<string, NonNullable<NoticeState>> = {
  paid: { kind: "success", text: "Payment received. Thank you. Your account is up to date." },
  pending: { kind: "info", text: "Your payment is still going through. This page updates once it arrives." },
  failed: { kind: "error", text: "The payment didn’t go through, and you can try again. If money left your account, contact MathsMock." },
};
const REFRESH_MS = 60000;
const LIVE_MS = 10000;

export default function StaffDashboard() {
  const router = useRouter();
  const [hashTab, openTab] = useHashTab<StaffTab>(TAB_IDS, "overview");
  const [data, setData] = useState<DashboardData | null>(null);
  const [builtIn, setBuiltIn] = useState<Question[] | null>(null);
  const [live, setLive] = useState<LiveAttempt[]>([]);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [classFilter, setClassFilter] = useState(ANY);
  const [examScreen, setExamScreen] = useState<ExamScreen>({ name: "list" });
  const [openAttemptId, setOpenAttemptId] = useState<string | null>(null);
  const [threadId, setThreadId] = useState("");
  const [openStudentId, setOpenStudentId] = useState<string | null>(null);
  const [finding, setFinding] = useState(false);
  const now = useNow(1000);
  const isOwner = data?.me.role === "owner";
  const tab = OWNER_TABS.includes(hashTab) && data && !isOwner ? "overview" : hashTab;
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
    const first = window.setTimeout(() => {
      const payment = PAYMENT_NOTICE[new URLSearchParams(window.location.search).get("payment") ?? ""];
      if (payment) {
        setNotice(payment);
        window.history.replaceState(null, "", `/staff${window.location.hash}`);
      }
      void refresh();
    }, 0);
    const all = window.setInterval(() => void refresh(), REFRESH_MS);
    const quick = window.setInterval(() => void loadLive(), LIVE_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(all);
      window.clearInterval(quick);
    };
  }, [loadLive, refresh]);

  // The built-in questions are a big download that only two pages need.
  const needsBank = tab === "questions" || tab === "exams";
  const loadBank = useCallback(async () => {
    try {
      setBuiltIn((await request<{ questions: Question[] }>("/api/staff/questions/built-in")).questions);
    } catch (error) {
      failed(error);
    }
  }, [failed]);
  useEffect(() => {
    if (!needsBank || builtIn) return;
    const first = window.setTimeout(() => void loadBank(), 0);
    return () => window.clearTimeout(first);
  }, [builtIn, loadBank, needsBank]);
  const own = data?.questions;
  const hiddenIds = data?.hiddenQuestionIds;
  const bank = useMemo(() => {
    if (!builtIn || !own) return null;
    const hidden = new Set(hiddenIds);
    return [...builtIn.map((question) => hidden.has(question.id) ? { ...question, active: false } : question), ...own];
  }, [builtIn, hiddenIds, own]);
  const bankLoading = notice?.kind === "error"
    ? <button className="btn btn-primary" onClick={() => { setNotice(null); void loadBank(); }} type="button">Load the questions again</button>
    : <Skeleton label="Loading the question bank…" />;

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

  const openFinder = useCallback(() => setFinding(true), []);
  const sitting = live.filter((attempt) => timeLeft(attempt, now) > 0);
  const badges: Partial<Record<StaffTab, number>> = {
    live: sitting.length,
    results: data?.attempts.filter((attempt) => attempt.markingStatus === "pending").length,
    messages: data?.messages.filter((message) => message.sender === "student" && !message.read).length,
  };
  const messageStudent = (studentId: string) => {
    setOpenAttemptId(null);
    setOpenStudentId(null);
    setThreadId(studentId);
    setTab("messages");
  };
  const showStudent = (studentId: string) => {
    setClassFilter(ANY);
    setOpenStudentId(studentId);
    setTab("students");
  };
  const showResults = (change: Partial<ResultFilters>) => {
    setFilters({ ...NO_FILTERS, ...change });
    setTab("results");
  };
  const showExam = (screen: ExamScreen) => {
    setExamScreen(screen);
    setTab("exams");
  };

  const openPage = (id: StaffTab) => {
    if (id === "exams") setExamScreen({ name: "list" });
    setTab(id);
  };
  const pages = TABS
    .filter(({ id }) => isOwner || !OWNER_TABS.includes(id))
    // Without Billing, Settings is the first page of its group.
    .map((item) => ({ ...item, group: item.id === "settings" && !isOwner ? "Account" : item.group, badge: badges[item.id], label: item.id === "team" && data ? teamLabel(data.organization.kind).many : item.label }));
  const find = (): FinderItem[] => data ? [
    ...(data.classes.length ? [{ key: "new-exam", title: "Set an exam", detail: "Start a new paper", icon: FilePlus2, words: "create new", onOpen: () => showExam({ name: "edit" }) }] : []),
    ...pages.map(({ id, icon, label }) => ({ key: id, title: label, detail: "Page", icon, onOpen: () => openPage(id) })),
    ...data.students.filter((student) => student.status === "active").map((student) => ({
      key: student.id, title: student.name, detail: `${student.loginId} · ${classNames(data, student.classIds) || "No class"}`, onOpen: () => showStudent(student.id),
    })),
    ...data.exams.map((exam) => ({ key: exam.id, title: exam.title, detail: `${exam.subject} · ${stageOf(exam, now)}`, icon: FileText, words: "exam", onOpen: () => showExam({ name: "detail", id: exam.id }) })),
    ...data.classes.map((item) => ({ key: item.id, title: item.name, detail: "Students in this class", icon: School, words: "class", onOpen: () => { setClassFilter(item.id); setTab("students"); } })),
  ] : [];

  return (
    <Shell
      current={tab}
      dock={DOCK}
      home="/staff"
      items={pages}
      onSearch={openFinder}
      onSelect={openPage}
      onSignOut={() => void request("/api/staff/logout", "POST").catch(() => undefined).then(() => router.replace("/staff/login"))}
      person={data?.me.name}
      place={data?.organization.name}
      role={data ? (isOwner ? "Owner" : "Teacher") : undefined}
      searchLabel="Search students, exams and pages"
    >
      <Toast notice={notice} onDismiss={() => setNotice(null)} />
      {!data ? (
        notice?.kind === "error"
          ? <button className="btn btn-primary" onClick={() => { setNotice(null); void refresh(); }} type="button">Try again</button>
          : <Skeleton label="Loading your dashboard…" />
      ) : (
        <>
        {tab !== "billing" && <BillingNotice data={data} now={now} onTab={setTab} />}
        <Page key={tab === "exams" ? `exams-${examScreen.name}` : tab}>
          {tab === "overview" && <OverviewView data={data} now={now} onClass={(classId) => { setClassFilter(classId); setTab("students"); }} onExam={showExam} onMessage={messageStudent} onOpen={setOpenAttemptId} onResults={showResults} onStudent={showStudent} onTab={setTab} sitting={sitting} />}
          {tab === "exams" && (!bank && examScreen.name === "edit" ? bankLoading : <ExamsView bank={bank ?? []} data={data} now={now} onOpen={setOpenAttemptId} onSave={save} onScreen={(screen) => { setExamScreen(screen); window.scrollTo({ top: 0 }); }} screen={examScreen} />)}
          {tab === "live" && <LiveView active={live} now={now} onMessage={messageStudent} onSave={save} />}
          {tab === "results" && <ResultsView data={data} filters={filters} onFilters={setFilters} onOpen={setOpenAttemptId} />}
          {tab === "classes" && <ClassesView data={data} onSave={save} onStudents={(classId) => { setClassFilter(classId); setTab("students"); }} />}
          {tab === "students" && <StudentsView classFilter={classFilter} data={data} onClassFilter={setClassFilter} onMessage={messageStudent} onOpen={setOpenAttemptId} onOpenStudent={setOpenStudentId} onSave={save} openId={openStudentId} />}
          {tab === "team" && <TeamView data={data} onSave={save} />}
          {tab === "questions" && (bank ? <QuestionsView data={data} onSave={save} questions={bank} /> : bankLoading)}
          {tab === "messages" && <MessagesView data={data} onRead={markRead} onSend={sendMessage} onThread={setThreadId} threadId={threadId} />}
          {tab === "billing" && <BillingView now={now} onSave={save} />}
          {tab === "settings" && <SettingsView data={data} onSave={save} />}
        </Page>
        </>
      )}
      <AnimatePresence>{openAttemptId && <AttemptReview attemptId={openAttemptId} key={openAttemptId} onClose={() => setOpenAttemptId(null)} onMessage={messageStudent} onSave={save} />}</AnimatePresence>
      <AnimatePresence>{finding && data && <Finder items={find} label="Search" onClose={() => setFinding(false)} />}</AnimatePresence>
    </Shell>
  );
}
