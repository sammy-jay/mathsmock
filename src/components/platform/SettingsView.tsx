import { useCallback, useEffect, useState } from "react";

import type { Change } from "@/components/platform/shared";
import { Skeleton } from "@/components/ui";
import { formatDate, plural } from "@/lib/exam";
import { messageOf, request } from "@/lib/request";
import type { PlatformStatus } from "@/lib/types";

type Check = { title: string; on: boolean; detail: string; test?: "email" | "backup"; testLabel?: string };

const checksFor = ({ alerts, backups, email, lastBackup, payments, schedule }: PlatformStatus): Check[] => [
  {
    title: "Email", on: email, test: "email", testLabel: "Send a test email",
    detail: email ? "Sign-in links, password resets, parents’ logins and receipts go out by themselves." : "Off, so links have to be passed on by hand. Set RESEND_API_KEY, MAIL_FROM and APP_URL.",
  },
  {
    title: "Online payment", on: payments,
    detail: payments ? "Owners can pay invoices on Paystack." : "Off, so owners pay by bank transfer. Set PAYSTACK_SECRET_KEY.",
  },
  {
    title: "Backups", on: backups && Boolean(lastBackup?.ok), test: "backup", testLabel: "Back up now",
    detail: !backups ? "Off. Set the BACKUP_S3 keys, or run npm run backup yourself."
      : !lastBackup ? "Set up, but none has been made yet."
        : lastBackup.ok ? `Last one ${formatDate(lastBackup.startedAt)}, with ${plural(lastBackup.documents, "record")}.` : `The last one failed on ${formatDate(lastBackup.startedAt)}. ${lastBackup.error ?? ""}`,
  },
  {
    title: "Daily jobs", on: schedule,
    detail: schedule ? "Backups and renewal reminders run when your scheduler calls /api/cron/daily." : "Off, so backups and renewal reminders don’t run by themselves. Set CRON_SECRET and a daily schedule.",
  },
  {
    title: "Error alerts", on: alerts,
    detail: alerts ? "You’re emailed when something breaks, at most once an hour for each problem." : "Off. Problems are only listed below. Set ALERT_EMAIL, with email set up.",
  },
];

export default function SettingsView({ onChange }: { onChange: Change }) {
  const [status, setStatus] = useState<PlatformStatus | null>(null);
  const [error, setError] = useState("");
  const [testing, setTesting] = useState("");
  const [result, setResult] = useState<{ title: string; text: string; ok: boolean } | null>(null);
  const load = useCallback(async () => {
    try {
      setStatus(await request<PlatformStatus>("/api/platform/settings"));
    } catch (reason) {
      setError(messageOf(reason));
    }
  }, []);
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load]);
  if (!status) return error ? <p className="form-error" role="alert">{error}</p> : <Skeleton label="Loading settings…" rows={5} />;

  const test = async (check: Check) => {
    setTesting(check.title);
    setResult(null);
    try {
      const reply = await request<{ to?: string; documents?: number }>("/api/platform/settings/test", "POST", { what: check.test });
      setResult({ title: check.title, ok: true, text: reply.to ? `Sent to ${reply.to}. Check that it arrived.` : `Done. ${plural(reply.documents ?? 0, "record")} saved.` });
      await load();
    } catch (reason) {
      setResult({ title: check.title, ok: false, text: messageOf(reason) });
    }
    setTesting("");
  };
  const { bank, business } = status.settings;
  return (
    <>
      <header className="page-head"><div><h1>Settings</h1><p>Your business details, and whether everything behind the scenes is working.</p></div></header>
      <div className="two-up two-up-wide-left">
        <div className="stack">
          <section className="panel">
            <div className="panel-head"><h2>Services</h2></div>
            <ul className="services">
              {checksFor(status).map((check) => (
                <li key={check.title}>
                  <span className={`tag ${check.on ? "tag-strong" : "tag-building"}`}>{check.on ? "On" : check.title === "Backups" && status.backups ? "Check" : "Off"}</span>
                  <div>
                    <strong>{check.title}</strong><p>{check.detail}</p>
                    {result?.title === check.title && <p className={result.ok ? "" : "form-error"} role="status">{result.text}</p>}
                  </div>
                  {check.test && (check.test === "email" ? status.email : status.backups) && <button className="btn btn-small btn-outline" disabled={Boolean(testing)} onClick={() => void test(check)} type="button">{testing === check.title ? "Trying…" : check.testLabel}</button>}
                </li>
              ))}
            </ul>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div><h2>Recent errors</h2><p>Faults that people ran into, newest first</p></div>
              {status.errors.length > 0 && <button className="btn btn-small btn-outline" onClick={() => void onChange(() => request("/api/platform/errors", "DELETE"), "The list of errors is cleared.").then(load, (reason: unknown) => setError(messageOf(reason)))} type="button">Clear the list</button>}
            </div>
            {status.errors.length ? (
              <ul className="errors">
                {status.errors.map((item) => (
                  <li key={item.id}>
                    <details>
                      <summary><strong>{item.message}</strong><small>{item.source === "browser" ? "On someone’s screen" : "On the server"}, {item.where} · {plural(item.count, "time")}, last {formatDate(item.lastAt)}</small></summary>
                      <pre>{item.stack || "No more detail was recorded."}</pre>
                    </details>
                  </li>
                ))}
              </ul>
            ) : <p className="hint">Nothing has gone wrong since the list was last cleared.</p>}
          </section>
        </div>
        <div className="stack">
          <DetailsForm
            fields={[
              { name: "name", label: "Business name", value: business.name, max: 120 },
              { name: "email", label: "Email customers can write to", value: business.email, max: 200, type: "email" },
              { name: "phone", label: "Phone number", value: business.phone, max: 40, type: "tel" },
              { name: "address", label: "Address", value: business.address, max: 300 },
            ]}
            hint="Shown to the public in your privacy policy and terms, and on invoices."
            onSave={async (values) => { await onChange(() => request("/api/platform/settings", "PATCH", { business: values }), "Business details saved."); await load(); }}
            title="Business details"
          />
          <DetailsForm
            fields={[
              { name: "bank", label: "Bank", value: bank.bank, max: 80 },
              { name: "accountName", label: "Account name", value: bank.accountName, max: 120 },
              { name: "accountNumber", label: "Account number", value: bank.accountNumber, max: 20 },
            ]}
            hint="Shown to account owners on invoices they haven’t paid."
            onSave={async (values) => { await onChange(() => request("/api/platform/settings", "PATCH", { bank: values }), "Bank details saved."); await load(); }}
            title="Bank account for transfers"
          />
        </div>
      </div>
    </>
  );
}

function DetailsForm({ fields, hint, onSave, title }: {
  fields: { name: string; label: string; value: string; max: number; type?: string }[];
  hint: string;
  onSave: (values: Record<string, FormDataEntryValue>) => Promise<void>;
  title: string;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      await onSave(values);
    } catch (reason) {
      setError(messageOf(reason));
    }
    setSaving(false);
  };
  return (
    <form className="panel form" onSubmit={(event) => void submit(event)}>
      <div><h2>{title}</h2><p className="hint">{hint}</p></div>
      {fields.map((field) => <div className="field" key={field.name}><label htmlFor={`d-${field.name}`}>{field.label}</label><input autoComplete="off" className="input" defaultValue={field.value} id={`d-${field.name}`} maxLength={field.max} name={field.name} type={field.type ?? "text"} /></div>)}
      {error && <p className="form-error" role="alert">{error}</p>}
      <div><button className="btn btn-primary" disabled={saving} type="submit">{saving ? "Saving…" : "Save"}</button></div>
    </form>
  );
}
