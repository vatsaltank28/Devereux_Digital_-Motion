import { useId } from "react";
import { cn } from "@/lib/cn";
import { FESTIVE } from "@/lib/seasonal";

interface LogoMarkProps {
  size?: number;
  /** Fade the mark in on first paint. Skipped automatically for reduced motion. */
  animateOnMount?: boolean;
  className?: string;
}

/** Devereux Digitals "D" mark. Vector, with gradient stops themed in nav.css for dark and light mode. */
export function LogoMark({ size = 30, animateOnMount = true, className }: LogoMarkProps) {
  const gradient = `logo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const width = Math.round(size * 1.45);
  return (
    <svg
      width={width}
      height={Math.round((width * 713) / 1156)}
      viewBox="32 40 1156 713"
      aria-hidden="true"
      focusable="false"
      overflow="visible"
      className={cn("shrink-0", animateOnMount && "logo-draw", className)}
    >
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="200" y1="60" x2="1050" y2="720">
          <stop offset="0" style={{ stopColor: "var(--logo-1)" }} />
          <stop offset=".55" style={{ stopColor: "var(--logo-2)" }} />
          <stop offset=".9" style={{ stopColor: "var(--logo-3)" }} />
          <stop offset="1" style={{ stopColor: "var(--logo-4)" }} />
        </linearGradient>
      </defs>
      <g fill={`url(#${gradient})`}>
        <path d="M240 40H800C1020 40 1188 205 1188 398C1188 590 1020 753 800 753H340L655 305H833L622 606H810C925 606 1018 515 1018 410C1018 305 925 215 810 215H180Z" />
        <path d="M350 305H556L241 753H32Z" />
      </g>
      {FESTIVE && (
        // Santa cap resting on the D's top-left corner, tip flopping right. Drawn above the viewBox (overflow visible).
        <g transform="rotate(-10 360 40) translate(360 40) scale(1.2) translate(-360 -40)">
          <defs>
            <linearGradient id={`${gradient}-cap`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ef3b3b" />
              <stop offset="1" stopColor="#a8141c" />
            </linearGradient>
          </defs>
          <path
            d="M215 50C235 -60 320 -175 455 -190C535 -198 590 -150 612 -80C575 -112 525 -112 505 -60C492 -25 500 15 510 50Z"
            fill={`url(#${gradient}-cap)`}
          />
          <rect x="185" y="10" width="355" height="80" rx="40" fill="#fbfbfb" stroke="rgb(0 0 0 / 0.12)" strokeWidth="6" />
          <circle cx="616" cy="-72" r="44" fill="#fbfbfb" stroke="rgb(0 0 0 / 0.12)" strokeWidth="6" />
        </g>
      )}
    </svg>
  );
}
