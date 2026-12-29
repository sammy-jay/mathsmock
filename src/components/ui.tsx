"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { BAND_LABEL, bandOf, type TopicScore } from "@/lib/exam";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      <svg aria-hidden="true" viewBox="0 0 32 32">
        <rect fill="var(--green)" height="32" rx="7" width="32" />
        <g fill="none" stroke="#fff" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="4" />
          <circle cx="10.5" cy="21.5" r="4" />
          <circle cx="21.5" cy="21.5" r="4" />
        </g>
        <circle cx="21.5" cy="10.5" fill="#fff" r="5" />
      </svg>
      MathsMock
    </Link>
  );
}

export type NoticeState = { kind: "info" | "error" | "success"; text: string } | null;

export function Notice({ notice, onDismiss }: { notice: NoticeState; onDismiss: () => void }) {
  if (!notice) return null;
  return (
    <div className={`notice notice-${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
      <span>{notice.text}</span>
      <button aria-label="Dismiss" className="btn-icon" onClick={onDismiss} type="button"><X size={19} /></button>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p>{action}</div>;
}

export function ScoreTag({ percent }: { percent: number | null }) {
  if (percent === null) return <span className="tag tag-building">To be marked</span>;
  return <span className={`tag tag-${bandOf(percent)} num`}>{percent}%</span>;
}

/**
 * A modal built on the native dialog element, which supplies the focus trap
 * and keeps working while an exam is in full screen.
 */
export function Dialog({
  children,
  description,
  dismissible = true,
  onClose,
  title,
  wide = false,
}: {
  children: ReactNode;
  description?: ReactNode;
  dismissible?: boolean;
  onClose: () => void;
  title: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      aria-labelledby="dialog-title"
      className={`dialog ${wide ? "dialog-wide" : ""}`}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
      ref={ref}
    >
      <header className="dialog-head">
        <div>
          <h2 id="dialog-title">{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {dismissible && <button aria-label="Close" className="btn-icon" onClick={onClose} type="button"><X size={22} /></button>}
      </header>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}

export type ColumnDatum = { key: string; label: string; value: number; tip: string; detail?: string };

export function ColumnChart({
  caption,
  data,
  height = 220,
  markZero = false,
  max,
  suffix = "",
  ticks,
}: {
  caption: string;
  data: ColumnDatum[];
  height?: number;
  /** Draws a sliver for zero, for charts where zero is a result and not an absence. */
  markZero?: boolean;
  max: number;
  suffix?: string;
  ticks: number[];
}) {
  const labelEvery = Math.ceil(data.length / 10);
  return (
    <figure aria-label={caption} className="columns" style={{ margin: 0 }}>
      <div aria-hidden="true" className="columns-axis" style={{ height }}>
        {ticks.map((tick) => <span key={tick} style={{ bottom: `${(tick / max) * 100}%` }}>{tick}{suffix}</span>)}
      </div>
      <div className="columns-plot" style={{ height }}>
        {ticks.filter((tick) => tick > 0).map((tick) => (
          <i aria-hidden="true" className="columns-grid" key={tick} style={{ bottom: `${(tick / max) * 100}%` }} />
        ))}
        {data.map((item) => (
          <div aria-label={`${item.tip}${item.detail ? `, ${item.detail}` : ""}`} className="column" key={item.key} role="img" tabIndex={0}>
            <span className="column-bar" style={{ height: item.value || markZero ? `max(3px, ${(item.value / max) * 100}%)` : 0 }} />
            <span aria-hidden="true" className="column-tip"><b>{item.tip}</b>{item.detail}</span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="columns-labels">
        {data.map((item, index) => <span key={item.key}>{index % labelEvery === 0 ? item.label : ""}</span>)}
      </div>
    </figure>
  );
}

export function TopicBars({ columns = false, scores }: { columns?: boolean; scores: TopicScore[] }) {
  return (
    <ul className={`topics ${columns ? "topics-columns" : ""}`}>
      {scores.map(({ topic, percent, earned, total }) => (
        <li key={topic} title={total ? `${earned} of ${total} marks` : undefined}>
          <div className="topic-line">
            <span>{topic}</span>
            {percent === null
              ? <span className="hint">Not tried yet</span>
              : <span className="num"><span className={`tag tag-${bandOf(percent)}`}>{BAND_LABEL[bandOf(percent)]}</span>{percent}%</span>}
          </div>
          <div className="topic-track"><span style={{ width: `${percent ?? 0}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
