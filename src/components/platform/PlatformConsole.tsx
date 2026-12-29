"use client";

import { LogOut, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import ShareLink, { joinUrl } from "@/components/ShareLink";
import { Brand, Dialog, Empty, Notice, type NoticeState } from "@/components/ui";
import { formatDate, plural } from "@/lib/exam";
import { KIND_LABEL, KINDS } from "@/lib/labels";
import { messageOf, request, RequestError } from "@/lib/request";
import type { AccessRequest, OrganizationKind, OrganizationSummary, PlatformData } from "@/lib/types";

type Open =
  | { name: "create"; from?: AccessRequest }
  | { name: "manage"; id: string }
  | { name: "link"; organization: string; owner: string; token: string }
  | null;

export default function PlatformConsole() {
  const router = useRouter();
  const [data, setData] = useState<PlatformData | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const [open, setOpen] = useState<Open>(null);

  const refresh = useCallback(async () => {
    try {
      setData(await request<PlatformData>("/api/platform/data"));
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) router.replace("/platform/login");
      else setNotice({ kind: "error", text: messageOf(error) });
    }
  }, [router]);
  useEffect(() => {
    const first = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(first);
  }, [refresh]);

  const act = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      await refresh();
      setNotice(done ? { kind: "success", text: done } : null);
    } catch (error) {
      setNotice({ kind: "error", text: messageOf(error) });
    }
  };

  const waiting = data?.requests.filter((item) => item.status === "new") ?? [];
  const managed = open?.name === "manage" ? data?.organizations.find((item) => item.id === open.id) : undefined;
  const hasEarlier = Boolean(data && (data.earlier.attempts || data.earlier.questions));

  return (
    <div className="platform">
      <header className="platform-bar">
        <Brand href="/platform" />
        <button className="btn btn-outline btn-small" onClick={async () => { await request("/api/platform/logout", "POST").catch(() => undefined); router.replace("/platform/login"); }} type="button"><LogOut aria-hidden="true" size={17} /> Sign out</button>
      </header>
      <main className="platform-main">
        <Notice notice={notice} onDismiss={() => setNotice(null)} />
        <header className="page-head">
          <div><h1>Accounts</h1><p>Every school, tutorial centre and family on MathsMock. Each has its own private space.</p></div>
          <button className="btn btn-primary" onClick={() => setOpen({ name: "create" })} type="button"><Plus aria-hidden="true" size={20} /> New account</button>
        </header>
        {!data ? (notice?.kind === "error" ? <button className="btn btn-primary" onClick={() => void refresh()} type="button">Try again</button> : <p className="hint" role="status">Loading accounts…</p>) : (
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
                      <button className="btn btn-small btn-outline" onClick={() => void act(() => request(`/api/platform/requests/${item.id}`, "PATCH", { status: "dismissed" }), `Dismissed the request from ${item.organization}.`)} type="button">Dismiss</button>
                      <button className="btn btn-small btn-primary" onClick={() => setOpen({ name: "create", from: item })} type="button">Set up account</button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {hasEarlier && (
              <section className="panel">
                <div className="panel-head"><h2>Records from before accounts existed</h2></div>
                <p>{plural(data.earlier.attempts, "exam")} by {plural(data.earlier.students, "student")} and {plural(data.earlier.questions, "added question")} don’t belong to any account, so nobody can see them. {data.organizations.length ? "Open an account below to move them into it." : "Create an account first, then move them into it."}</p>
              </section>
            )}
            <section className="panel panel-flush">
              {data.organizations.length ? (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Name</th><th>Type</th><th>Students</th><th>Team</th><th>Exams set</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
                    <tbody>
                      {data.organizations.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.name}</strong></td>
                          <td data-label="Type">{KIND_LABEL[item.kind]}</td>
                          <td data-label="Students" className="num">{item.students} of {item.studentLimit}</td>
                          <td data-label="Team" className="num">{item.teachers}</td>
                          <td data-label="Exams set" className="num">{item.exams}</td>
                          <td data-label="Status">{item.status === "suspended"
                            ? <span className="tag tag-weak">Paused</span>
                            : item.owners.some((owner) => owner.status === "active") ? <span className="tag tag-strong">Active</span> : <span className="tag tag-building">Owner hasn’t signed in</span>}</td>
                          <td><button aria-label={`Manage ${item.name}`} className="btn btn-small btn-outline" onClick={() => setOpen({ name: "manage", id: item.id })} type="button">Manage</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <Empty title="No accounts yet">Create one for your first school, tutorial centre or family.</Empty>}
            </section>
          </div>
        )}
      </main>
      {open?.name === "create" && (
        <CreateAccount
          from={open.from}
          onClose={() => setOpen(null)}
          onCreated={async (organization, owner, token) => { setOpen({ name: "link", organization, owner, token }); await refresh(); }}
        />
      )}
      {open?.name === "link" && (
        <Dialog description="It works once and lasts 7 days. MathsMock doesn’t send email, so pass it on yourself." onClose={() => setOpen(null)} title={`Sign-in link for ${open.owner}`}>
          <ShareLink label="Sign-in link" message={`Your MathsMock account for ${open.organization} is ready. Set your password here:`} url={joinUrl(open.token)} />
        </Dialog>
      )}
      {managed && (
        <ManageAccount
          earlier={hasEarlier ? data!.earlier : null}
          key={managed.id}
          onAct={act}
          onClose={() => setOpen(null)}
          onLink={(owner, token) => setOpen({ name: "link", organization: managed.name, owner, token })}
          organization={managed}
        />
      )}
    </div>
  );
}

function CreateAccount({ from, onClose, onCreated }: { from?: AccessRequest; onClose: () => void; onCreated: (organization: string, owner: string, token: string) => Promise<void> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError("");
    setSaving(true);
    try {
      const { token } = await request<{ token: string }>("/api/platform/organizations", "POST", { ...values, studentLimit: Number(values.studentLimit), requestId: from?.id });
      await onCreated(String(values.name), String(values.ownerName), token);
    } catch (reason) {
      setError(messageOf(reason));
      setSaving(false);
    }
  };
  return (
    <Dialog description="You’ll get a link to send to the owner, who sets their own password." onClose={onClose} title="New account">
      <form className="form" onSubmit={submit}>
        <div className="field"><label htmlFor="c-name">School, centre or family name</label><input className="input" defaultValue={from?.organization} id="c-name" maxLength={120} name="name" required /></div>
        <div className="form-pair">
          <div className="field"><label htmlFor="c-kind">Type</label><select className="input" defaultValue={from?.kind ?? ("school" satisfies OrganizationKind)} id="c-kind" name="kind">{KINDS.map((kind) => <option key={kind} value={kind}>{KIND_LABEL[kind]}</option>)}</select></div>
          <div className="field"><label htmlFor="c-limit">Student limit</label><input className="input" defaultValue={from?.students ?? 50} id="c-limit" max={20000} min={1} name="studentLimit" required type="number" /></div>
        </div>
        <div className="field"><label htmlFor="c-owner">Owner’s name</label><input className="input" defaultValue={from?.name} id="c-owner" maxLength={80} name="ownerName" required /></div>
        <div className="field"><label htmlFor="c-email">Owner’s email</label><input className="input" defaultValue={from?.email} id="c-email" maxLength={200} name="ownerEmail" required type="email" /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={onClose} type="button">Cancel</button>
          <button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Creating…" : "Create account"}</button>
        </div>
      </form>
    </Dialog>
  );
}

function ManageAccount({ earlier, onAct, onClose, onLink, organization }: {
  earlier: PlatformData["earlier"] | null;
  onAct: (action: () => Promise<unknown>, done?: string) => Promise<void>;
  onClose: () => void;
  onLink: (owner: string, token: string) => void;
  organization: OrganizationSummary;
}) {
  const [limit, setLimit] = useState(String(organization.studentLimit));
  const [confirming, setConfirming] = useState<"pause" | "move" | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const url = `/api/platform/organizations/${organization.id}`;
  const active = organization.status === "active";
  const run = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true);
    await onAct(action, done);
    onClose();
  };
  const link = async (owner: OrganizationSummary["owners"][number]) => {
    setError("");
    try {
      onLink(owner.name, (await request<{ token: string }>(`${url}/link`, "POST", { staffId: owner.id })).token);
    } catch (reason) {
      setError(messageOf(reason));
    }
  };
  return (
    <Dialog description={`${KIND_LABEL[organization.kind]}, since ${formatDate(organization.createdAt)}. Student IDs start with ${organization.code}.`} onClose={onClose} title={organization.name}>
      <div className="form">
        <form className="inline-form" onSubmit={(event) => { event.preventDefault(); void run(() => request(url, "PATCH", { studentLimit: Number(limit) }), `${organization.name} can now enrol up to ${limit} students.`); }}>
          <div className="field"><label htmlFor="m-limit">Student limit</label><input className="input" id="m-limit" max={20000} min={1} onChange={(event) => setLimit(event.target.value)} required type="number" value={limit} /></div>
          <button className="btn btn-primary" disabled={busy || limit === String(organization.studentLimit)} type="submit">Save limit</button>
        </form>
        <section>
          <h3>Owners</h3>
          <ul className="rows rows-inset">
            {organization.owners.map((owner) => (
              <li className="row row-wrap" key={owner.id}>
                <span className="row-main"><strong>{owner.name}</strong><small>{owner.email}{owner.status === "invited" && " · hasn’t signed in yet"}</small></span>
                <button className="btn btn-small btn-outline" onClick={() => void link(owner)} type="button">New sign-in link</button>
              </li>
            ))}
          </ul>
        </section>
        {error && <p className="form-error" role="alert">{error}</p>}
        {earlier && (
          <section className="form-section">
            <h3>Move earlier records here</h3>
            <p>Gives {organization.name} the {plural(earlier.attempts, "exam")}, {plural(earlier.students, "student")} and {plural(earlier.questions, "added question")} from before accounts existed. Students with the same name become one student. This can’t be undone.</p>
            <button className="btn btn-outline" disabled={busy} onClick={() => confirming === "move" ? void run(() => request(`${url}/import`, "POST"), `Earlier records now belong to ${organization.name}.`) : setConfirming("move")} type="button">{confirming === "move" ? `Yes, move them to ${organization.name}` : "Move earlier records"}</button>
          </section>
        )}
        <section className="form-section">
          <h3>{active ? "Pause this account" : "Turn this account back on"}</h3>
          <p>{active ? "Everyone is signed out and nobody can sign in, including students in the middle of an exam. Nothing is deleted." : "Teachers and students can sign in again, with everything as they left it."}</p>
          <button
            className={`btn ${active ? "btn-danger" : "btn-outline"}`}
            disabled={busy}
            onClick={() => active && confirming !== "pause" ? setConfirming("pause") : void run(() => request(url, "PATCH", { status: active ? "suspended" : "active" }), `${organization.name} is ${active ? "paused" : "active again"}.`)}
            type="button"
          >{active ? confirming === "pause" ? `Yes, pause ${organization.name}` : "Pause account" : "Turn back on"}</button>
        </section>
      </div>
    </Dialog>
  );
}
