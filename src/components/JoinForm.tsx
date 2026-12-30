"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Entry from "@/components/Entry";
import { messageOf, request } from "@/lib/request";

type Invite = { name: string; email: string; organization: string; returning: boolean };

export default function JoinForm() {
  const router = useRouter();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [problem, setProblem] = useState("");
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);

  // The token sits after the #, which browsers never send to a server or a log.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const token = window.location.hash.slice(1);
        if (!token) throw new Error("This link is incomplete. Open the whole link you were sent.");
        const found = await request<Invite>("/api/join", "POST", { token });
        if (!cancelled) setInvite(found);
      } catch (reason) {
        if (!cancelled) setProblem(messageOf(reason));
      }
    };
    void load();
    return () => { cancelled = true; };
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("again")) return setError("The two passwords are different.");
    setError("");
    setSaving(true);
    try {
      await request("/api/join", "POST", { token: window.location.hash.slice(1), password: form.get("password"), agreed });
      router.replace("/staff");
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };

  return (
    <Entry line="Your exam hall is ready" link={{ href: "/staff/login", label: "Teacher sign-in" }} support="Set a password, and you can start setting exams.">
      {problem ? (
        <div className="entry-card"><h1>This link doesn’t work</h1><p>{problem}</p><Link className="btn btn-outline btn-wide" href="/staff/login">Go to teacher sign-in</Link></div>
      ) : !invite ? <p className="hint" role="status" style={{ margin: "auto" }}>Checking your link…</p> : (
        <form className="entry-card" onSubmit={submit}>
          <h1>{invite.returning ? "Set a new password" : `Welcome, ${invite.name}`}</h1>
          <p>{invite.returning
            ? `This replaces your password for ${invite.organization} and signs out your other devices.`
            : `Set a password to join ${invite.organization} on MathsMock.`}</p>
          <div className="field"><label htmlFor="join-email">Email you’ll sign in with</label><input autoComplete="username" className="input" id="join-email" readOnly value={invite.email} /></div>
          <div className="field"><label htmlFor="join-password">Password</label><input autoComplete="new-password" autoFocus className="input" id="join-password" maxLength={200} minLength={10} name="password" required type="password" /><small>At least 10 characters.</small></div>
          <div className="field"><label htmlFor="join-again">Password again</label><input autoComplete="new-password" className="input" id="join-again" maxLength={200} name="again" required type="password" /></div>
          {!invite.returning && (
            <label className="check check-agree"><input checked={agreed} onChange={(event) => setAgreed(event.target.checked)} required type="checkbox" /><span>I agree to the <Link className="link" href="/terms" target="_blank">terms</Link> and have read the <Link className="link" href="/privacy" target="_blank">privacy policy</Link>.</span></label>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-large btn-wide" disabled={saving} type="submit">{saving ? "Saving…" : "Save and sign in"}</button>
        </form>
      )}
    </Entry>
  );
}
