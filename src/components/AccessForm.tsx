"use client";

import Link from "next/link";
import { useState } from "react";

import Entry from "@/components/Entry";
import { KIND_LABEL, KINDS } from "@/lib/labels";
import { messageOf, request } from "@/lib/request";
import type { OrganizationKind } from "@/lib/types";

const COPY: Record<OrganizationKind, { detail: string; name: string; students: string }> = {
  school: { detail: "Several teachers and classes", name: "School name", students: "About how many students?" },
  centre: { detail: "Tutors and exam groups", name: "Centre name", students: "About how many students?" },
  family: { detail: "Your own children at home", name: "Family name", students: "How many children?" },
};

export default function AccessForm() {
  const [kind, setKind] = useState<OrganizationKind>("school");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setSending(true);
    try {
      await request("/api/access-requests", "POST", { ...values, kind, students: Number(values.students) });
      setSentTo(String(values.email));
    } catch (reason) {
      setError(messageOf(reason));
      setSending(false);
    }
  };

  return (
    <Entry line="A private exam hall for your students" link={{ href: "/staff/login", label: "Teacher sign-in" }} support="Your teachers, your classes, your questions. Nobody else can get in.">
      {sentTo ? (
        <div className="entry-card">
          <h1>Request received</h1>
          <p>We’ll set up your account and reply to {sentTo} with a link to sign in. You can then add your classes, teachers and students.</p>
          <Link className="btn btn-outline btn-wide" href="/">Back to the home page</Link>
        </div>
      ) : (
        <form className="entry-card entry-card-wide" onSubmit={submit}>
          <h1>Get MathsMock</h1>
          <p>Tell us who it’s for. We set up a private account that only your own teachers and students can use.</p>
          <fieldset>
            <legend>Who is it for?</legend>
            <div className="choices choices-three">
              {KINDS.map((item) => (
                <label className="choice" key={item}>
                  <input checked={kind === item} name="kind" onChange={() => setKind(item)} type="radio" />
                  <span><strong>{KIND_LABEL[item]}</strong><small>{COPY[item].detail}</small></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="form-pair">
            <div className="field"><label htmlFor="a-organization">{COPY[kind].name}</label><input autoComplete="organization" className="input" id="a-organization" maxLength={120} name="organization" required /></div>
            <div className="field"><label htmlFor="a-students">{COPY[kind].students}</label><input className="input" id="a-students" max={20000} min={1} name="students" required type="number" /></div>
            <div className="field"><label htmlFor="a-name">Your name</label><input autoComplete="name" className="input" id="a-name" maxLength={80} name="name" required /></div>
            <div className="field"><label htmlFor="a-email">Your email</label><input autoComplete="email" className="input" id="a-email" maxLength={200} name="email" required type="email" /></div>
          </div>
          <div className="field"><label htmlFor="a-phone">Phone or WhatsApp number (optional)</label><input autoComplete="tel" className="input" id="a-phone" maxLength={40} name="phone" type="tel" /></div>
          <div className="field"><label htmlFor="a-note">Anything we should know? (optional)</label><textarea className="input" id="a-note" maxLength={1000} name="note" rows={3} /></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-large btn-wide" disabled={sending} type="submit">{sending ? "Sending…" : "Send request"}</button>
          <p className="hint">We use these details to reply to you and set up your account. Read our <Link className="link" href="/privacy">privacy policy</Link>.</p>
        </form>
      )}
    </Entry>
  );
}
