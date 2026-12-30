"use client";

import Link from "next/link";
import { useState } from "react";

import Entry from "@/components/Entry";
import { messageOf, request } from "@/lib/request";

export default function ForgotForm() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email"));
    setError("");
    setSending(true);
    try {
      await request("/api/staff/forgot", "POST", { email });
      setSentTo(email);
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSending(false);
  };
  return (
    <Entry line="Back in a minute" link={{ href: "/staff/login", label: "Teacher sign-in" }} support="We’ll send a link to the email you sign in with.">
      {sentTo ? (
        <div className="entry-card">
          <h1>Check your email</h1>
          <p>If {sentTo} has an account, a link is on its way. It works once and lasts 1 hour.</p>
          <p className="hint">Nothing after a few minutes? Look in your spam folder, or check that this is the address you sign in with.</p>
          <button className="btn btn-outline btn-wide" onClick={() => setSentTo("")} type="button">Try another address</button>
        </div>
      ) : (
        <form className="entry-card" onSubmit={submit}>
          <h1>Forgotten your password?</h1>
          <p>Enter your email and we’ll send you a link to set a new one.</p>
          <div className="field"><label htmlFor="email">Email you sign in with</label><input autoComplete="username" autoFocus className="input" id="email" maxLength={200} name="email" required type="email" /></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-large btn-wide" disabled={sending} type="submit">{sending ? "Sending…" : "Send me a link"}</button>
          <p className="hint">Students: ask your teacher for a new PIN. <Link className="link" href="/staff/login">Back to teacher sign-in</Link></p>
        </form>
      )}
    </Entry>
  );
}
