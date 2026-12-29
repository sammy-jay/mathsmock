import { useState } from "react";

import { Switch } from "@/components/staff/ExamEditor";
import type { Save } from "@/components/staff/shared";
import ShareLink from "@/components/ShareLink";
import { formatClock } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { DashboardData, SiteSettings } from "@/lib/types";

const SWITCHES: { name: "practiceEnabled" | "fullscreenRequired" | "autoSubmitOnWarnings" | "shuffleOptions" | "showSolutions"; title: string; copy: string }[] = [
  { name: "practiceEnabled", title: "Allow practice", copy: "Students can set themselves practice exams from the question bank, between the exams you set." },
  { name: "fullscreenRequired", title: "Require full screen", copy: "Exams open in full screen, and leaving it counts as a warning." },
  { name: "autoSubmitOnWarnings", title: "Submit at the warning limit", copy: "The exam is handed in as it stands when a student reaches the limit." },
  { name: "shuffleOptions", title: "Shuffle answer options", copy: "Each student sees options A to D in a different order." },
  { name: "showSolutions", title: "Show solutions afterwards", copy: "Students see correct answers and working once they submit." },
];

export default function SettingsView({ data, onSave }: { data: DashboardData; onSave: Save }) {
  const isOwner = data.me.role === "owner";
  return (
    <>
      <header className="page-head"><div><h1>Settings</h1><p>{isOwner ? `Practice rules for ${data.organization.name}, and your own password.` : "Your password and the student sign-in page."}</p></div></header>
      <div className={isOwner ? "two-up two-up-wide-left" : "two-up"}>
        {isOwner && <PracticeRules onSave={onSave} settings={data.organization.settings} />}
        <div className={isOwner ? "stack" : "contents"}>
          <section className="panel form">
            <h2>Student sign-in page</h2>
            <p>Students sign in here with the ID and PIN on their login slip. The page is no use to anyone who isn’t enrolled.</p>
            <ShareLink label="Student sign-in link" message="Sign in to MathsMock with your student ID and PIN:" url={`${window.location.origin}/student`} />
          </section>
          <PasswordForm email={data.me.email} onSave={onSave} />
        </div>
      </div>
    </>
  );
}

function PracticeRules({ onSave, settings }: { onSave: Save; settings: SiteSettings }) {
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave(() => request("/api/staff/settings", "PUT", draft), "Settings saved.");
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSaving(false);
  };
  return (
    <form className="panel form" onSubmit={submit}>
      <div><h2>Practice rules</h2><p className="hint">These cover practice exams started after you save. Exams set by teachers have their own rules, and start from the warning and full-screen choices here.</p></div>
      <div className="form-pair">
        <div className="field">
          <label htmlFor="s-seconds">Seconds per question</label>
          <input className="input" id="s-seconds" max={300} min={15} onChange={(event) => setDraft({ ...draft, secondsPerQuestion: event.target.valueAsNumber || 0 })} required type="number" value={draft.secondsPerQuestion || ""} />
          <small>{draft.secondsPerQuestion >= 15 ? `A 20-question exam lasts ${formatClock(draft.secondsPerQuestion * 20)}.` : "Between 15 and 300."}</small>
        </div>
        <div className="field">
          <label htmlFor="s-warnings">Warning limit</label>
          <input className="input" id="s-warnings" max={10} min={1} onChange={(event) => setDraft({ ...draft, warningLimit: event.target.valueAsNumber || 0 })} required type="number" value={draft.warningLimit || ""} />
          <small>Between 1 and 10.</small>
        </div>
      </div>
      {SWITCHES.map(({ copy, name, title }) => <Switch checked={draft[name]} copy={copy} key={name} onChange={(checked) => setDraft({ ...draft, [name]: checked })} title={title} />)}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Saving…" : "Save settings"}</button></div>
    </form>
  );
}

function PasswordForm({ email, onSave }: { email: string; onSave: Save }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError("");
    try {
      await onSave(() => request("/api/staff/password", "POST", Object.fromEntries(new FormData(form))), "Password changed. Your other devices are signed out.");
      form.reset();
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSaving(false);
  };
  return (
    <form className="panel form" onSubmit={submit}>
      <div><h2>Your password</h2><p className="hint">You sign in as {email}.</p></div>
      <input autoComplete="username" hidden readOnly value={email} />
      <div className="field"><label htmlFor="p-current">Current password</label><input autoComplete="current-password" className="input" id="p-current" name="current" required type="password" /></div>
      <div className="field"><label htmlFor="p-next">New password</label><input autoComplete="new-password" className="input" id="p-next" maxLength={200} minLength={10} name="next" required type="password" /><small>At least 10 characters.</small></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div><button className="btn btn-outline" disabled={saving} type="submit">{saving ? "Saving…" : "Change password"}</button></div>
    </form>
  );
}
