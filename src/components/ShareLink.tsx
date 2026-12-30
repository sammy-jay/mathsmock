"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function CopyButton({ label = "Copy link", text }: { label?: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Without clipboard access, the link is still there to select by hand.
    }
  };
  return (
    <button className="btn btn-primary" onClick={() => void copy()} type="button">
      {copied ? <><Check aria-hidden="true" size={18} /> Copied</> : <><Copy aria-hidden="true" size={18} /> {label}</>}
    </button>
  );
}

/** A link to pass on by hand. */
export default function ShareLink({ label, message, url }: { label: string; message: string; url: string }) {
  return (
    <div className="share">
      <input aria-label={label} className="input" onFocus={(event) => event.target.select()} readOnly value={url} />
      <div>
        <CopyButton text={url} />
        <a className="btn btn-outline" href={`https://wa.me/?text=${encodeURIComponent(`${message} ${url}`)}`} rel="noreferrer" target="_blank">
          <Share2 aria-hidden="true" size={18} /> Send on WhatsApp
        </a>
      </div>
    </div>
  );
}

/** What to say about a new sign-in link, which is only emailed when the server can send email. */
export const linkNote = (email: string, emailed: boolean): string =>
  `${emailed ? `We’ve emailed it to ${email}. You can pass it on yourself as well.` : "Pass it on yourself, as it hasn’t been emailed."} It works once and lasts 7 days.`;

export const joinUrl = (token: string) => `${window.location.origin}/join#${token}`;
