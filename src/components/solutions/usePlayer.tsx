"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

/**
 * Drives the animated infographics like a short looping video: it plays only while on screen, can be
 * paused, and any step can be selected. With reduced motion it rests on the finished frame until played.
 */
export function usePlayer(count: number, ms = 2000) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [current, setCurrent] = useState(0);
  const [inView, setInView] = useState(false);
  /** null: follow the visitor's motion preference. true/false: they chose play or pause. */
  const [choice, setChoice] = useState<boolean | null>(null);

  const playing = choice ?? !reduced;
  const running = playing && inView;
  const step = reduced && choice === null ? count - 1 : current;

  useEffect(() => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [el]);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setCurrent((c) => (c + 1) % count), current === count - 1 ? ms * 1.6 : ms);
    return () => clearTimeout(t);
  }, [running, current, count, ms]);

  return {
    watch: setEl,
    step,
    playing,
    toggle: () => setChoice(!playing),
    go: (i: number) => {
      setChoice(false);
      setCurrent(i);
    },
  };
}

/** Play/pause button, one segment per step, and the name of the current step. */
export function PlayerBar({ labels, step, playing, onToggle, onGo, name }: { labels: string[]; step: number; playing: boolean; onToggle: () => void; onGo: (i: number) => void; name: string }) {
  return (
    <div className="ig-bar">
      <button type="button" className="ig-play" onClick={onToggle} aria-label={`${playing ? "Pause" : "Play"}: ${name}`}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5l11 7-11 7z"} />
        </svg>
      </button>
      <div className="min-w-0 flex-1">
        <p className="ig-now"><span>{step + 1}/{labels.length}</span>{labels[step]}</p>
        <div className="ig-segs">
          {labels.map((l, i) => (
            <button key={i} type="button" onClick={() => onGo(i)} aria-label={`Step ${i + 1}: ${l}`} aria-current={i === step ? "step" : undefined} className={cn("ig-seg", i <= step && "is-done")} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Fades and lifts its content in once `on` is true. */
export function Pop({ on, className, children }: { on: boolean; className?: string; children?: ReactNode }) {
  return <div className={cn("ig-pop", on && "is-on", className)}>{children}</div>;
}

/** Small official app mark used inside the illustrations. */
export function Logo({ name, size = 18 }: { name: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- tiny static brand marks, no optimisation needed
  return <img src={`/tools/${name}`} alt="" width={size} height={size} loading="lazy" className="ig-logo" />;
}
