"use client";

import { SendHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { SPRING } from "@/components/motion";
import { formatDate } from "@/lib/exam";
import type { TeacherMessage } from "@/lib/types";

/** A message thread, used from both sides. `messages` run oldest to newest. */
export default function Conversation({
  canSend = true,
  emptyText,
  messages,
  onSend,
  otherName,
  self,
}: {
  canSend?: boolean;
  emptyText: string;
  messages: TeacherMessage[];
  onSend: (message: string) => Promise<boolean>;
  otherName: string;
  self: TeacherMessage["sender"];
}) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages.length]);

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    const message = draft.trim();
    if (!message) return;
    setSending(true);
    if (await onSend(message)) setDraft("");
    setSending(false);
  };

  return (
    <div className="conversation">
      <div className="conversation-list" ref={list}>
        {messages.length ? <AnimatePresence initial={false}>{messages.map((message) => (
          <motion.article animate={{ opacity: 1, y: 0, scale: 1 }} className={`message ${message.sender === self ? "message-own" : ""}`} initial={{ opacity: 0, y: 18, scale: 0.96 }} key={message.id} transition={SPRING}>
            <p>{message.message}</p>
            <small>{message.sender === self ? "You" : otherName} · {formatDate(message.createdAt)}</small>
          </motion.article>
        ))}</AnimatePresence> : <p className="hint conversation-empty">{emptyText}</p>}
      </div>
      {!canSend ? <p className="hint conversation-closed">You can’t write to {otherName} any more.</p> : <form className="conversation-form" onSubmit={send}>
        <label className="sr-only" htmlFor="message-draft">Message</label>
        <textarea
          className="input"
          id="message-draft"
          maxLength={1000}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`Write to ${otherName}`}
          rows={2}
          value={draft}
        />
        <button className="btn btn-primary" disabled={sending || !draft.trim()} type="submit">{sending ? "Sending…" : "Send"} <SendHorizontal aria-hidden="true" size={18} /></button>
      </form>}
    </div>
  );
}
