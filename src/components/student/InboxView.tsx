"use client";

import { useEffect, useState } from "react";

import Conversation from "@/components/Conversation";
import { Pill } from "@/components/motion";
import { Empty } from "@/components/ui";
import type { StudentData } from "@/lib/types";

/** One conversation per teacher. */
export default function InboxView({ data, onRead, onSend }: { data: StudentData; onRead: (staffId: string) => Promise<void>; onSend: (staffId: string, message: string) => Promise<boolean> }) {
  const people = new Map(data.contacts.map((contact) => [contact.id, contact.name]));
  for (const { staffId, staffName } of data.messages) if (!people.has(staffId)) people.set(staffId, staffName);
  const unreadFrom = (id: string) => data.messages.filter((message) => message.staffId === id && message.sender === "teacher" && !message.read).length;
  const [picked, setPicked] = useState(() => [...people.keys()].find(unreadFrom) ?? data.messages.at(-1)?.staffId ?? "");
  const openId = people.has(picked) ? picked : [...people.keys()][0] ?? "";
  const unread = unreadFrom(openId);
  useEffect(() => {
    if (openId && unread) void onRead(openId);
  }, [onRead, openId, unread]);

  return (
    <>
      <header className="page-head"><div><h1>Inbox</h1><p>Notes and corrections from your teachers. You can reply here.</p></div></header>
      {openId ? (
        <section className="panel panel-flush">
          {people.size > 1 && (
            <div aria-label="Teacher" className="segments inbox-people" role="group">
              {[...people].map(([id, name]) => <button aria-pressed={id === openId} key={id} onClick={() => setPicked(id)} type="button">{id === openId && <Pill group="inbox-teacher" />}{name}{unreadFrom(id) > 0 && <> <span className="num">{unreadFrom(id)}</span></>}</button>)}
            </div>
          )}
          <Conversation
            emptyText={`No messages with ${people.get(openId)} yet. Ask a question to start.`}
            key={openId}
            messages={data.messages.filter((message) => message.staffId === openId)}
            onSend={(message) => onSend(openId, message)}
            otherName={people.get(openId) ?? "your teacher"}
            self="student"
          />
        </section>
      ) : <section className="panel"><Empty title="Nobody to write to yet">Once a teacher is added to your class, you can message them here.</Empty></section>}
    </>
  );
}
