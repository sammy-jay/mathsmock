"use client";

import { ChartNoAxesColumn, Clock3, FileText, Inbox, LogOut, PenLine } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

import { Page, Pill } from "@/components/motion";
import SignIn from "@/components/SignIn";
import ExamResult from "@/components/student/ExamResult";
import ExamRoom, { type FinishReason, type Submission } from "@/components/student/ExamRoom";
import ExamsView from "@/components/student/ExamsView";
import HistoryView from "@/components/student/HistoryView";
import InboxView from "@/components/student/InboxView";
import PracticeView, { type ExamChoice, type Preset } from "@/components/student/PracticeView";
import ProgressView from "@/components/student/ProgressView";
import { Avatar, Brand, Loader, Notice, Skeleton, Toast, type NoticeState } from "@/components/ui";
import { drawQuestions, seenIn } from "@/lib/exam";
import { useHashTab } from "@/lib/hooks/use-hash-tab";
import { messageOf, request, RequestError } from "@/lib/request";
import type { Attempt, BankItem, Sitting, StudentData, TeacherMessage } from "@/lib/types";

const REFRESH_MS = 30000;
const TABS = [
  { id: "exams", label: "Exams", icon: FileText },
  { id: "practice", label: "Practice", icon: PenLine },
  { id: "progress", label: "Progress", icon: ChartNoAxesColumn },
  { id: "history", label: "Results", icon: Clock3 },
  { id: "inbox", label: "Inbox", icon: Inbox },
] as const;
const TAB_IDS = TABS.map((tab) => tab.id);

/** A finished exam that the server has not confirmed yet. */
type Unsent = { attemptId: string; submission: Submission };
type Stage =
  | { name: "home" }
  | { name: "opening" }
  | { name: "exam"; sitting: Sitting }
  | { name: "sending" }
  | { name: "unsent"; unsent: Unsent; error: string; rejected: boolean }
  | { name: "result"; attempt: Attempt; reason?: FinishReason };

// Kept per student, because classmates share computers.
const unsentKey = (studentId: string) => `mathsmock.unsent.${studentId}`;
function readUnsent(studentId: string): Unsent | null {
  try {
    return JSON.parse(localStorage.getItem(unsentKey(studentId)) ?? "null") as Unsent | null;
  } catch {
    return null;
  }
}
function writeUnsent(studentId: string, unsent: Unsent | null) {
  try {
    if (unsent) localStorage.setItem(unsentKey(studentId), JSON.stringify(unsent));
    else localStorage.removeItem(unsentKey(studentId));
  } catch {
    // Storage can be full or blocked. The answers are still in memory.
  }
}

export default function StudentApp() {
  const [data, setData] = useState<StudentData | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [bank, setBank] = useState<BankItem[] | null>(null);
  const [tab, setTab] = useHashTab(TAB_IDS, "exams");
  const [stage, setStage] = useState<Stage>({ name: "home" });
  const [preset, setPreset] = useState<Preset | undefined>();
  const [examNotice, setExamNotice] = useState("");
  const [notice, setNotice] = useState<NoticeState>(null);

  const failed = useCallback((error: unknown) => {
    if (error instanceof RequestError && error.status === 401) {
      setData(null);
      setBank(null);
      setSignedOut(true);
      setStage({ name: "home" });
    } else setNotice({ kind: "error", text: messageOf(error) });
  }, []);

  const refresh = useCallback(async () => {
    const latest = await request<StudentData>("/api/student/data");
    setData(latest);
    return latest;
  }, []);
  const open = useCallback(async () => {
    try {
      const { student } = await refresh();
      setSignedOut(false);
      setNotice(null);
      const unsent = readUnsent(student.id);
      if (unsent) setStage({ name: "unsent", unsent, error: "This exam was finished but never reached your teacher.", rejected: false });
      setBank((await request<{ questions: BankItem[] }>("/api/student/questions")).questions);
    } catch (error) {
      failed(error);
    }
  }, [failed, refresh]);
  useEffect(() => {
    const first = window.setTimeout(() => void open(), 0);
    return () => window.clearTimeout(first);
  }, [open]);

  // Exams open and messages arrive while the page is sitting there.
  const idle = Boolean(data) && stage.name === "home";
  useEffect(() => {
    if (!idle) return;
    const timer = window.setInterval(() => void refresh().catch((error: unknown) => {
      if (error instanceof RequestError && error.status === 401) failed(error);
    }), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [failed, idle, refresh]);

  const goHome = (next: (typeof TAB_IDS)[number]) => {
    setStage({ name: "home" });
    setTab(next);
    void refresh().catch(failed);
  };

  /** Opens the exam room. Full screen has to be asked for straight from the press of a button. */
  const enter = async (url: string, fullscreen: boolean, body?: object) => {
    setNotice(null);
    setExamNotice("");
    if (fullscreen) {
      const unavailable = () => setExamNotice("Full screen isn’t available on this device.");
      const entering = document.documentElement.requestFullscreen?.();
      if (entering) void entering.catch(unavailable);
      else unavailable();
    }
    setStage({ name: "opening" });
    try {
      const { sitting } = await request<{ sitting: Sitting }>(url, "POST", body);
      setStage({ name: "exam", sitting });
    } catch (error) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      setStage({ name: "home" });
      await refresh().catch(() => undefined);
      failed(error);
    }
  };

  const studentId = data?.student.id ?? "";
  const send = useCallback(async (unsent: Unsent) => {
    setStage({ name: "sending" });
    writeUnsent(studentId, unsent);
    try {
      const { answers, reason, warnings } = unsent.submission;
      const { attempt } = await request<{ attempt: Attempt }>(`/api/student/attempts/${unsent.attemptId}/submit`, "POST", { answers, warnings });
      writeUnsent(studentId, null);
      setStage({ name: "result", attempt, reason });
    } catch (error) {
      const status = error instanceof RequestError ? error.status : 0;
      if (status === 401) {
        // Signed out during the exam, by a new PIN or an expired session. The
        // answers stay in this browser and come back at the next sign-in.
        failed(error);
        setNotice({ kind: "error", text: "You were signed out. Your answers are saved here. Sign in again to submit them." });
        return;
      }
      setStage({ name: "unsent", unsent, error: messageOf(error), rejected: status >= 400 && status < 500 });
    }
  }, [failed, studentId]);
  const sittingId = stage.name === "exam" ? stage.sitting.attemptId : "";
  const finish = useCallback((submission: Submission) => void send({ attemptId: sittingId, submission }), [send, sittingId]);

  const signOut = async () => {
    try {
      await request("/api/student/logout", "POST");
      setTab("exams");
      setNotice(null);
      setData(null);
      setBank(null);
      setSignedOut(true);
    } catch (error) {
      failed(error);
    }
  };
  const sendMessage = async (staffId: string, message: string) => {
    try {
      const { message: sent } = await request<{ message: TeacherMessage }>("/api/student/messages", "POST", { staffId, message });
      setData((current) => current && { ...current, messages: [...current.messages, sent] });
      setNotice(null);
      return true;
    } catch (error) {
      failed(error);
      return false;
    }
  };
  const markRead = useCallback(async (staffId: string) => {
    try {
      await request("/api/student/messages", "PATCH", { staffId });
      setData((current) => current && {
        ...current,
        messages: current.messages.map((message) => message.staffId === staffId && message.sender === "teacher" ? { ...message, read: true } : message),
      });
    } catch {
      // The unread badge stays, and opening the inbox again retries.
    }
  }, []);

  if (signedOut) {
    return (
      <>
        {notice && <div className="entry-notice"><Notice notice={notice} onDismiss={() => setNotice(null)} /></div>}
        <SignIn
          action="/api/student/login"
          fields={[
            { name: "loginId", label: "Student ID", autoComplete: "username", maxLength: 20, placeholder: "KTR7-0012" },
            { name: "pin", label: "PIN", type: "password", autoComplete: "current-password", inputMode: "numeric", maxLength: 10 },
          ]}
          line="Ready when you are"
          support="Sit your exams, practise what you’re weakest on and see your scores."
          footer="No login slip, or lost it? Your teacher can give you a new PIN."
          onDone={() => void open()}
          other={{ href: "/staff/login", label: "Teacher sign-in" }}
          title="Student sign-in"
        >
          Use the student ID and PIN on the slip your teacher gave you.
        </SignIn>
      </>
    );
  }
  if (!data) {
    if (!notice) return <Loader label="Loading…" />;
    return (
      <div className="screen-loader" role="status">
        <div className="entry-card"><p>{notice.text}</p><button className="btn btn-primary" onClick={() => { setNotice(null); void open(); }} type="button">Try again</button></div>
      </div>
    );
  }

  const { attempts, organization, student } = data;
  const { settings } = organization;
  const toPractice = settings.practiceEnabled ? (topic?: Preset) => { setPreset(topic); goHome("practice"); } : undefined;

  if (stage.name === "exam") return <ExamRoom key={stage.sitting.attemptId} notice={examNotice} onFinish={finish} sitting={stage.sitting} />;
  if (stage.name === "opening") return <Loader label="Opening your exam…" />;
  if (stage.name === "sending") return <Loader label="Submitting your exam…" />;
  if (stage.name === "unsent") {
    return (
      <UnsentExam
        error={stage.error}
        onDiscard={() => { writeUnsent(student.id, null); goHome("exams"); }}
        onRetry={() => void send(stage.unsent)}
        rejected={stage.rejected}
      />
    );
  }
  if (stage.name === "result") {
    return <ExamResult attempt={stage.attempt} onClose={() => goHome(stage.attempt.examId ? "exams" : "history")} onPractise={toPractice} reason={stage.reason} />;
  }

  const unread = data.messages.filter((message) => message.sender === "teacher" && !message.read).length;
  const tabs = TABS.filter(({ id }) => id !== "practice" || settings.practiceEnabled);
  const shown = tabs.some(({ id }) => id === tab) ? tab : "exams";
  const start = ({ count, pool }: ExamChoice) =>
    void enter("/api/student/practice", settings.fullscreenRequired, { questionIds: drawQuestions(pool, count, seenIn(attempts)).map((question) => question.id) });
  const review = (attempt: Attempt) => setStage({ name: "result", attempt });
  return (
    <div className="student">
      <header className="student-bar">
        <Brand href="/student" />
        <motion.nav aria-label="Student" layoutRoot>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button aria-current={shown === id ? "page" : undefined} key={id} onClick={() => { setPreset(undefined); setTab(id); }} type="button">
              {shown === id && <Pill group="student-nav" />}<Icon aria-hidden="true" size={20} /><span>{label}</span>
              {id === "inbox" && unread > 0 && <span className="count">{unread}<span className="sr-only"> unread</span></span>}
            </button>
          ))}
        </motion.nav>
        <div className="student-who">
          <Avatar name={student.name} /><strong>{student.name}</strong>
          <button aria-label="Sign out" className="btn-icon" onClick={() => void signOut()} title="Sign out" type="button"><LogOut size={20} /></button>
        </div>
      </header>
      <main className="student-main">
        <Toast notice={notice} onDismiss={() => setNotice(null)} />
        <Page key={shown}>
          {shown === "exams" && (
            <ExamsView
              bank={bank ?? []}
              data={data}
              onInbox={() => setTab("inbox")}
              onOpen={review}
              onPractise={toPractice}
              onResume={(id, fullscreen) => void enter(`/api/student/attempts/${id}/resume`, fullscreen)}
              onStart={(exam) => void enter(`/api/student/exams/${exam.id}/start`, exam.fullscreenRequired)}
            />
          )}
          {shown === "practice" && (bank
            ? <PracticeView attempts={attempts} bank={bank} levels={data.levels} key={preset ? `${preset.subject}/${preset.topic}` : "any"} preset={preset} onStart={start} settings={settings} studentName={student.name} />
            : <Skeleton label="Loading questions…" />)}
          {shown === "progress" && <ProgressView attempts={attempts} bank={bank ?? []} levels={data.levels} onPractise={toPractice} />}
          {shown === "history" && <HistoryView attempts={attempts} onOpen={review} onPractise={toPractice} />}
          {shown === "inbox" && <InboxView data={data} onRead={markRead} onSend={sendMessage} />}
        </Page>
      </main>
    </div>
  );
}

function UnsentExam({ error, onDiscard, onRetry, rejected }: { error: string; onDiscard: () => void; onRetry: () => void; rejected: boolean }) {
  const [discarding, setDiscarding] = useState(false);
  return (
    <main className="entry">
      <header className="entry-bar"><Brand href="/student" /></header>
      <div className="entry-card">
        <h1>Your exam hasn’t been submitted yet</h1>
        <p>{error} {rejected
          ? "Trying again may not help. Tell your teacher before you discard it."
          : "Your answers are saved in this browser. Check your connection, then try again."}</p>
        <button className="btn btn-primary btn-large btn-wide" onClick={onRetry} type="button">Submit again</button>
        <button className="btn btn-danger btn-wide" onClick={() => (discarding ? onDiscard() : setDiscarding(true))} type="button">
          {discarding ? "Yes, delete these answers for good" : "Discard this exam"}
        </button>
      </div>
    </main>
  );
}
