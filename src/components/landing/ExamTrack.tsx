"use client";

import { ShieldAlert } from "lucide-react";
import { useRef } from "react";

import { enter, useEntrance } from "@/components/motion";

/** One student's 12-minute exam. Times are in seconds from the start. */
const EXAM_SECONDS = 720;
const SUBMITTED = 690;
const AWAY = [{ from: 252, to: 260 }, { from: 587, to: 610 }];
const LOG = [
  { at: 0, time: "0:00", text: "Exam opens in full screen" },
  { at: 252, time: "4:12", text: "Switches to another tab", warning: "Warning 1 of 3" },
  { at: 260, time: "4:20", text: "Comes back. The clock kept running" },
  { at: 587, time: "9:47", text: "Leaves full screen", warning: "Warning 2 of 3" },
  { at: 690, time: "11:30", text: "Submits, 10 of 10 answered" },
];

/** How long the whole exam takes to play back, in seconds. */
const PLAYBACK = 3.4;
const playedAt = (seconds: number) => (seconds / EXAM_SECONDS) * PLAYBACK;
const across = (seconds: number) => `${(seconds / EXAM_SECONDS) * 100}%`;

/** An exam played back on its own clock: the bar fills, and each event lands when it happened. */
export default function ExamTrack() {
  const ref = useRef<HTMLElement>(null);
  useEntrance(ref, (root) => {
    const track = root.querySelector(".track");
    const pop = { duration: 0.35, ease: [0.3, 1.7, 0.5, 1] } as const;
    const ends = [
      enter(root.querySelectorAll(".track-in"), { clipPath: ["inset(0 100% 0 0 round 13px)", "inset(0 0% 0 0 round 13px)"] }, { duration: playedAt(SUBMITTED), ease: "linear" }, track),
      ...AWAY.map((gap, index) => enter([root.querySelectorAll(".track-away")[index]], { opacity: ["0", "1"], transform: ["scaleY(0)", "scaleY(1)"] }, { ...pop, delay: playedAt(gap.from) }, track)),
      ...LOG.map((entry, index) => enter([root.querySelectorAll(".log li")[index]], { opacity: ["0.12", "1"], transform: ["translateY(14px)", "translateY(0px)"] }, { duration: 0.4, delay: playedAt(entry.at) }, track)),
    ];
    return () => ends.forEach((end) => end());
  });

  return (
    <figure ref={ref}>
      <figcaption>One student’s 12-minute exam, as an example</figcaption>
      <div aria-hidden="true" className="track">
        <span className="track-in" style={{ width: across(SUBMITTED) }} />
        {AWAY.map((gap, index) => <span className="track-away" key={gap.from} style={{ left: across(gap.from), width: `max(10px, ${across(gap.to - gap.from)})` }}><b>{index + 1}</b></span>)}
      </div>
      <ol className="log">
        {LOG.map((entry) => (
          <li className={entry.warning ? "log-warning" : ""} key={entry.time}>
            <span className="num">{entry.time}</span><p>{entry.text}</p>
            {entry.warning && <b><ShieldAlert aria-hidden="true" size={17} /> {entry.warning}</b>}
          </li>
        ))}
      </ol>
    </figure>
  );
}
