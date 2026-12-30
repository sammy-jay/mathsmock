"use client";

import { animate as play } from "motion/mini";
import { animate, inView, motion, MotionConfig, stagger } from "motion/react";
import { useId, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode, type RefObject } from "react";

/** Things that arrive on screen slow down into place. */
export const EASE = [0.2, 0.8, 0.3, 1] as const;
/** Things that move from one place to another. */
export const SPRING = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

/** Turns movement off for anyone whose device asks for less of it. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: EASE }}>{children}</MotionConfig>;
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Frames = { [property in "clipPath" | "opacity" | "strokeDashoffset" | "transform"]?: [string, string] };
type Timing = { delay?: number | ReturnType<typeof stagger>; duration: number; ease?: "linear" | readonly [number, number, number, number] };

/**
 * Plays an entrance, straight away or once `watch` scrolls into view. The page
 * is always rendered finished, and this holds it back for a moment, so nothing
 * goes missing if scripts are slow, or on paper. Returns a way to end it early.
 */
export function enter(elements: Iterable<Element>, frames: Frames, timing: Timing, watch?: Element | null, margin = "0px"): () => void {
  const targets = [...elements] as (HTMLElement | SVGElement)[];
  if (!targets.length || prefersStill()) return () => undefined;
  const properties = Object.keys(frames) as (keyof Frames)[];
  let playing: ReturnType<typeof play> | undefined;
  let unwatch = () => {};
  const end = () => {
    unwatch();
    window.removeEventListener("beforeprint", end);
    playing?.cancel();
    for (const target of targets) for (const property of properties) target.style[property] = "";
  };
  const start = () => {
    playing = play(targets, frames, { ease: EASE, ...timing } as Parameters<typeof play>[2]);
    void playing.then(end);
  };

  for (const target of targets) for (const property of properties) target.style[property] = frames[property]![0];
  window.addEventListener("beforeprint", end);
  if (watch) unwatch = inView(watch, start, { margin: margin as "0px" });
  else start();
  return end;
}

/** Runs an entrance for parts of `ref` each time `key` changes. */
export function useEntrance<T extends Element>(ref: RefObject<T | null>, entrance: (root: T) => () => void, key?: string | number) {
  const latest = useRef(entrance);
  useLayoutEffect(() => { latest.current = entrance; });
  useLayoutEffect(() => (ref.current ? latest.current(ref.current) : undefined), [key, ref]);
}

const RISE: Frames = { opacity: ["0", "1"], transform: ["translateY(16px)", "translateY(0px)"] };
/** Containers whose contents arrive one by one, not as a block. */
const GROUPS = ".stats, .home, .home > .stack, .two-up, .cards";
const LATEST = 0.4;

const partsOf = (root: Element): Element[] => [...root.children]
  .filter((child) => !child.matches("dialog, .slips, [popover]"))
  .flatMap((child) => child.matches(GROUPS) ? partsOf(child) : [child]);

/** One page of a dashboard. Its sections arrive in reading order. Give it a `key` per page. */
export function Page({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEntrance(ref, (root) => {
    const parts = partsOf(root);
    return enter(parts, RISE, { duration: 0.42, delay: stagger(Math.min(0.05, LATEST / parts.length)) });
  });
  return <div ref={ref}>{children}</div>;
}

type RevealProps<T extends ElementType> = { as?: T; children: ReactNode; pick?: string; step?: number } & Omit<ComponentPropsWithoutRef<T>, "as" | "children">;

/** Brings a section in as the reader scrolls to it. `pick` chooses parts of it to bring in one after another. */
export function Reveal<T extends ElementType = "div">({ as, children, pick, step = 0.08, ...rest }: RevealProps<T>) {
  const ref = useRef<HTMLElement>(null);
  const Tag: ElementType = as ?? "div";
  useEntrance(ref, (root) => {
    // Hiding what is already being read would look like a flicker.
    if (root.getBoundingClientRect().top < window.innerHeight) return () => undefined;
    return enter(pick ? root.querySelectorAll(pick) : [root], { opacity: ["0", "1"], transform: ["translateY(32px)", "translateY(0px)"] }, { duration: 0.65, delay: pick ? stagger(step) : 0 }, root, "0px 0px -8% 0px");
  });
  return <Tag ref={ref} {...rest}>{children}</Tag>;
}

const plain = (value: number) => value.toLocaleString("en-GB");

/** A number that counts to its value when it appears, and again when it changes. */
export function Count({ suffix = "", value }: { suffix?: string; value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || shown.current === value || prefersStill()) return;
    const write = (next: number) => { element.textContent = `${plain(Math.round(next))}${suffix}`; };
    let counting: ReturnType<typeof animate> | undefined;
    const from = shown.current;
    const finish = () => {
      window.removeEventListener("beforeprint", finish);
      counting?.stop();
      write(value);
    };
    write(from);
    window.addEventListener("beforeprint", finish);
    const unwatch = inView(element, () => {
      counting = animate(from, value, { duration: 0.8, ease: EASE, onUpdate: write, onComplete: () => { shown.current = value; } });
    });
    return () => { unwatch(); finish(); };
  }, [suffix, value]);
  return <span ref={ref}>{plain(value)}{suffix}</span>;
}

/** A bar filled to a percentage. */
export function Track({ delay = 0, percent }: { delay?: number; percent: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEntrance(ref, (root) => enter(root.children, { transform: ["scaleX(0)", "scaleX(1)"] }, { duration: 0.8, delay }, root));
  return <span className="topic-track" ref={ref}><span style={{ width: `${percent}%` }} /></span>;
}

/** The highlight behind the chosen item. It slides when the choice moves to another item in the same `group`. */
export function Pill({ group }: { group: string }) {
  // An id for each item means it slides from one to another, and not when the page around it shifts.
  return <motion.span aria-hidden="true" className="pill" layoutDependency={useId()} layoutId={group} transition={SPRING} />;
}

const PIECES = 18;
/** They set off from the edge of the score ring, so the number stays readable. */
const RING = 96;

/** A small shower of answer bubbles, for a strong result. */
export function Burst() {
  return (
    <span aria-hidden="true" className="burst">
      {Array.from({ length: PIECES }, (_, index) => {
        const angle = (index / PIECES) * Math.PI * 2;
        const [x, y] = [Math.cos(angle), Math.sin(angle)];
        const reach = 128 + (index % 3) * 22;
        return (
          <motion.i
            animate={{ x: x * reach, y: y * reach, scale: [0, 1, 0.9, 0], opacity: [0, 1, 1, 0] }}
            className={`burst-${index % 3}`}
            initial={{ x: x * RING, y: y * RING, scale: 0, opacity: 0 }}
            key={index}
            transition={{ duration: 1.1, delay: 0.55 + (index % 4) * 0.03, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}
