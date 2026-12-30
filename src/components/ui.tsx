"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { AnimatePresence, motion, stagger, useIsPresent } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Count, enter, EASE, SPRING, Track, useEntrance } from "@/components/motion";
import { BAND_LABEL, bandOf, type TopicScore } from "@/lib/exam";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href}>
      <svg aria-hidden="true" viewBox="0 0 32 32">
        <rect className="brand-back" fill="var(--blue)" height="32" rx="9" width="32" />
        <g className="brand-rings" fill="none" stroke="#fff" strokeWidth="2.2">
          <circle cx="10.5" cy="10.5" r="3.9" />
          <circle cx="10.5" cy="21.5" r="3.9" />
          <circle cx="21.5" cy="21.5" r="3.9" />
        </g>
        <circle cx="21.5" cy="10.5" fill="var(--yellow)" r="5" />
      </svg>
      MathsMock
    </Link>
  );
}

const AVATAR_TINTS = 5;

/** Initials on a colour that stays the same for the same name. */
export function Avatar({ name }: { name: string }) {
  const words = name.replace(/\(.*?\)/g, "").trim().split(/\s+/);
  const initials = `${words[0]?.[0] ?? ""}${words.length > 1 ? words.at(-1)?.[0] ?? "" : ""}`.toUpperCase();
  const tint = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % AVATAR_TINTS;
  return <span aria-hidden="true" className={`avatar avatar-${tint}`}>{initials}</span>;
}

export function Person({ detail, name }: { detail?: ReactNode; name: string }) {
  return (
    <span className="person">
      <Avatar name={name} />
      <span><strong>{name}</strong>{detail && <small>{detail}</small>}</span>
    </span>
  );
}

/** A score as a ring that fills up. The number inside carries the meaning. */
export function Ring({ percent, size = 120 }: { percent: number; size?: number }) {
  const length = 2 * Math.PI * 45;
  const filled = (percent / 100) * length;
  const ref = useRef<HTMLSpanElement>(null);
  useEntrance(ref, (root) => enter(root.querySelectorAll("circle + circle"), { strokeDashoffset: [`${filled}`, "0"] }, { duration: 1 }, root), percent);
  return (
    <span className="score-ring" ref={ref} style={{ width: size, height: size }}>
      <svg aria-hidden="true" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" />
        {percent > 0 && <circle cx="50" cy="50" r="45" strokeDasharray={`${filled} ${length}`} />}
      </svg>
      <strong className="num" style={{ fontSize: size * 0.27 }}><Count suffix="%" value={percent} /></strong>
    </span>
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

const TOAST_MS = 6000;

/** The result of something just done. Good news leaves by itself, problems wait to be read. */
export function Toast({ notice, onDismiss }: { notice: NoticeState; onDismiss: () => void }) {
  return <AnimatePresence>{notice && <ToastCard key={notice.text} notice={notice} onDismiss={onDismiss} />}</AnimatePresence>;
}

function ToastCard({ notice, onDismiss }: { notice: NonNullable<NoticeState>; onDismiss: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const dismiss = useRef(onDismiss);
  const [held, setHeld] = useState(false);
  const leaves = notice.kind === "success" && !held;
  useEffect(() => { dismiss.current = onDismiss; });
  // A popover sits above an open dialog, which would otherwise cover it.
  useEffect(() => { ref.current?.showPopover?.(); }, []);
  useEffect(() => {
    if (!leaves) return;
    const timer = window.setTimeout(() => dismiss.current(), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [leaves]);
  return (
    <motion.div
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`notice toast notice-${notice.kind}`}
      exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.16 } }}
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      onBlur={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      popover="manual"
      ref={ref}
      role={notice.kind === "error" ? "alert" : "status"}
      transition={SPRING}
    >
      {notice.kind === "error" ? <CircleAlert aria-hidden="true" size={21} /> : <CircleCheck aria-hidden="true" size={21} />}
      <span>{notice.text}</span>
      <button aria-label="Dismiss" className="btn-icon" onClick={onDismiss} type="button"><X size={19} /></button>
    </motion.div>
  );
}

/** A row of answer bubbles being shaded, for a wait that fills the screen. */
export function Loader({ label }: { label: string }) {
  return (
    <div className="screen-loader" role="status">
      <div className="loader"><span aria-hidden="true">{["A", "B", "C", "D"].map((letter) => <i className="bubble" key={letter}>{letter}</i>)}</span>{label}</div>
    </div>
  );
}

/** The outline of a page while its contents load. */
export function Skeleton({ label, rows }: { label: string; rows?: number }) {
  return (
    <div className="skeleton" role="status">
      <span className="sr-only">{label}</span>
      {rows ? Array.from({ length: rows }, (_, index) => <i className="skeleton-row" key={index} />) : (
        <>
          <i className="skeleton-hero" />
          <div className="stats"><i /><i /><i /><i /></div>
          <div className="two-up"><i className="skeleton-panel" /><i className="skeleton-panel" /></div>
        </>
      )}
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="empty"><h3>{title}</h3><p>{children}</p>{action}</div>;
}

const PAGE = 30;

/** Shows a long list a part at a time. A change of filters, which is what the key stands for, starts it over. */
export function useParts(key: string): [number, () => void] {
  const [shown, setShown] = useState({ key, limit: PAGE });
  const limit = shown.key === key ? shown.limit : PAGE;
  return [limit, () => setShown({ key, limit: limit + PAGE })];
}

export function ShowMore({ limit, onMore, total }: { limit: number; onMore: () => void; total: number }) {
  if (total <= limit) return null;
  return <div className="more"><button className="btn btn-outline" onClick={onMore} type="button">Show more ({(total - limit).toLocaleString()} left)</button></div>;
}

export function ScoreTag({ percent }: { percent: number | null }) {
  if (percent === null) return <span className="tag tag-building">To be marked</span>;
  return <span className={`tag tag-${bandOf(percent)} num`}>{percent}%</span>;
}

/**
 * A modal built on the native dialog element, which supplies the focus trap
 * and keeps working while an exam is in full screen. Put it in an
 * AnimatePresence to have it leave as smoothly as it arrives.
 */
export function Dialog({
  children,
  description,
  dismissible = true,
  onClose,
  opened = false,
  title,
  wide = false,
}: {
  children: ReactNode;
  description?: ReactNode;
  dismissible?: boolean;
  onClose: () => void;
  /** Takes over from a dialog already on screen, so it doesn't arrive again. */
  opened?: boolean;
  title: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const present = useIsPresent();
  const away = wide ? { opacity: 0, x: 90 } : { opacity: 0, y: 18, scale: 0.97 };
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <motion.dialog
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      aria-hidden={present ? undefined : true}
      aria-labelledby="dialog-title"
      className={`dialog ${wide ? "dialog-wide" : ""} ${present ? "" : "dialog-leaving"}`}
      exit={{ ...away, transition: { duration: 0.16, ease: "easeIn" } }}
      inert={!present}
      initial={opened ? false : away}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
      ref={ref}
      transition={{ duration: 0.28, ease: EASE }}
    >
      <header className="dialog-head">
        <div>
          <h2 id="dialog-title">{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {dismissible && <button aria-label="Close" className="btn-icon" onClick={onClose} type="button"><X size={22} /></button>}
      </header>
      <div className="dialog-body">{children}</div>
    </motion.dialog>
  );
}

export type ColumnDatum = { key: string; label: string; value: number; tip: string; detail?: string };

export function ColumnChart({
  caption,
  data,
  format,
  height = 220,
  markZero = false,
  max,
  suffix = "",
  ticks,
}: {
  caption: string;
  data: ColumnDatum[];
  /** How to write the values beside the axis, when they need more room than a plain number. */
  format?: (tick: number) => string;
  height?: number;
  /** Draws a sliver for zero, for charts where zero is a result and not an absence. */
  markZero?: boolean;
  max: number;
  suffix?: string;
  ticks: number[];
}) {
  const labelEvery = Math.ceil(data.length / 10);
  const ref = useRef<HTMLElement>(null);
  useEntrance(ref, (root) => enter(root.querySelectorAll(".column-bar"), { transform: ["scaleY(0)", "scaleY(1)"] }, { duration: 0.6, delay: stagger(0.035) }, root));
  return (
    <figure aria-label={caption} className={`columns ${format ? "columns-roomy" : ""}`} ref={ref} style={{ margin: 0 }}>
      <div aria-hidden="true" className="columns-axis" style={{ height }}>
        {ticks.map((tick) => <span key={tick} style={{ bottom: `${(tick / max) * 100}%` }}>{format ? format(tick) : <>{tick}{suffix}</>}</span>)}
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
      {scores.map(({ topic, percent, earned, total }, index) => (
        <li key={topic} title={total ? `${earned} of ${total} marks` : undefined}>
          <div className="topic-line">
            <span>{topic}</span>
            {percent === null
              ? <span className="hint">Not tried yet</span>
              : <span className="num"><span className={`tag tag-${bandOf(percent)}`}>{BAND_LABEL[bandOf(percent)]}</span>{percent}%</span>}
          </div>
          <Track delay={Math.min(index, 8) * 0.05} percent={percent ?? 0} />
        </li>
      ))}
    </ul>
  );
}
