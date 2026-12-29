import { useEffect } from "react";

import Conversation from "@/components/Conversation";
import { Avatar, Empty } from "@/components/ui";
import { formatDate } from "@/lib/exam";
import type { DashboardData } from "@/lib/types";

export default function MessagesView({
  data,
  onRead,
  onSend,
  onThread,
  threadId,
}: {
  data: DashboardData;
  onRead: (studentId: string) => Promise<void>;
  onSend: (studentId: string, message: string) => Promise<boolean>;
  onThread: (studentId: string) => void;
  threadId: string;
}) {
  // Messages arrive newest first, so the first one per student leads its thread.
  const latest = new Map<string, (typeof data.messages)[number]>();
  for (const message of data.messages) if (!latest.has(message.studentId)) latest.set(message.studentId, message);
  const threads = [...latest.values()];
  const others = data.students.filter((student) => student.status === "active" && !latest.has(student.id));
  const openId = threadId || threads[0]?.studentId || "";
  const openName = data.students.find((student) => student.id === openId)?.name ?? latest.get(openId)?.studentName;
  const messages = data.messages.filter((message) => message.studentId === openId).reverse();
  const unreadIn = (studentId: string) =>
    data.messages.filter((message) => message.studentId === studentId && message.sender === "student" && !message.read).length;
  const openUnread = unreadIn(openId);

  useEffect(() => {
    if (openUnread) void onRead(openId);
  }, [onRead, openId, openUnread]);

  return (
    <>
      <header className="page-head"><div><h1>Messages</h1><p>Your own conversations with students. They read and reply from their inbox.</p></div></header>
      {!data.students.length ? (
        <section className="panel"><Empty title="Nobody to message yet">Add students to a class first. You can then write to them here.</Empty></section>
      ) : (
        <section className="panel panel-flush inbox">
          <div className="inbox-list">
            {others.length > 0 && (
              <select aria-label="Start a new conversation" className="input" onChange={(event) => onThread(event.target.value)} value="">
                <option value="">New message to…</option>{others.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
              </select>
            )}
            {threads.map((message) => {
              const unread = unreadIn(message.studentId);
              return (
                <button aria-current={openId === message.studentId ? "true" : undefined} key={message.studentId} onClick={() => onThread(message.studentId)} type="button">
                  <Avatar name={message.studentName} />
                  <span className="row-main"><strong>{message.studentName}</strong><small>{message.sender === "teacher" && "You: "}{message.message}</small></span>
                  {unread > 0 ? <span className="count">{unread}</span> : <small>{formatDate(message.createdAt).split(",")[0]}</small>}
                </button>
              );
            })}
          </div>
          {openName ? (
            <div className="inbox-thread">
              <h2>{openName}</h2>
              <Conversation canSend={data.students.some((student) => student.id === openId && student.status === "active")} emptyText={`No messages with ${openName} yet.`} key={openId} messages={messages} onSend={(message) => onSend(openId, message)} otherName={openName} self="teacher" />
            </div>
          ) : <Empty title="No messages yet">Choose a student to write to.</Empty>}
        </section>
      )}
    </>
  );
}
