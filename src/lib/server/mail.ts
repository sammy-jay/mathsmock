import { mailReady } from "@/lib/server/config";

/* Email goes through Resend's HTTP API. */

const API = () => process.env.RESEND_API_URL?.trim() || "https://api.resend.com";
const TIMEOUT_MS = 10_000;
/** The most messages Resend takes in one call. */
const BATCH = 100;

export type Mail = {
  to: string;
  subject: string;
  /** Paragraphs of plain text. */
  lines: string[];
  action?: { label: string; url: string };
  /** Shown larger, for details to be copied down. */
  details?: [label: string, value: string][];
};

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function html({ action, details, lines }: Mail): string {
  const paragraph = (line: string) => `<p style="margin:0 0 16px">${escape(line)}</p>`;
  return `<!doctype html><html lang="en"><body style="margin:0;background:#f4f5fb;padding:24px 12px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#12142b">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;padding:28px">
<p style="margin:0 0 20px;font-size:18px;font-weight:700;color:#2540f0">MathsMock</p>
${lines.map(paragraph).join("\n")}
${details?.length ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;font-size:17px">${details.map(([label, value]) => `<tr><td style="padding:4px 20px 4px 0;color:#565b7a">${escape(label)}</td><td style="padding:4px 0;font-weight:700">${escape(value)}</td></tr>`).join("")}</table>` : ""}
${action ? `<p style="margin:0 0 16px"><a href="${escape(action.url)}" style="display:inline-block;background:#2540f0;color:#fff;text-decoration:none;font-weight:700;border-radius:10px;padding:13px 20px">${escape(action.label)}</a></p><p style="margin:0;font-size:14px;color:#565b7a">If the button doesn’t work, copy this address into your browser:<br><span style="word-break:break-all">${escape(action.url)}</span></p>` : ""}
</div></body></html>`;
}

const plain = ({ action, details, lines }: Mail) => [
  "MathsMock", ...lines, ...(details?.length ? [details.map(([label, value]) => `${label}: ${value}`).join("\n")] : []), ...(action ? [`${action.label}: ${action.url}`] : []),
].join("\n\n");

const payload = (mail: Mail) => ({
  from: process.env.MAIL_FROM?.trim(),
  to: [mail.to],
  subject: mail.subject.replace(/[\r\n]+/g, " ").slice(0, 200),
  html: html(mail),
  text: plain(mail),
});

async function post(path: string, body: unknown): Promise<boolean> {
  try {
    const response = await fetch(`${API()}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return true;
    // Resend's reply says what is wrong, such as a sending address that isn't verified.
    console.error(`Email was refused (${response.status}):`, (await response.text()).slice(0, 300));
  } catch (error) {
    console.error("Email could not be sent:", error);
  }
  return false;
}

/** Sends one email. False, and never an error, when it could not be sent, so that the caller can offer another way. */
export const sendMail = async (mail: Mail): Promise<boolean> => mailReady() && post("/emails", payload(mail));

/** Sends each person their own email, and returns how many were accepted. */
export async function sendMails(mails: Mail[]): Promise<number> {
  if (!mailReady()) return 0;
  let sent = 0;
  for (let from = 0; from < mails.length; from += BATCH) {
    const batch = mails.slice(from, from + BATCH);
    if (await post("/emails/batch", batch.map(payload))) sent += batch.length;
  }
  return sent;
}
