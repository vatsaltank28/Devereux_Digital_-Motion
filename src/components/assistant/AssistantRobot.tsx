import { useId } from "react";

/**
 * The assistant's face. Purely presentational: the eyes follow the inherited --look-x / --look-y variables
 * (set in Assistant.tsx) and the moods are CSS states in styles/assistant.css.
 */
export function AssistantRobot({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 80 84" className={className ? `rb ${className}` : "rb"} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfdcff" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14245c" />
          <stop offset="1" stopColor="#060b1f" />
        </linearGradient>
      </defs>
      <g className="rb-body">
        <rect x="25" y="62" width="30" height="19" rx="9.5" fill={`url(#${id}-shell)`} />
        <rect x="14.5" y="65" width="8" height="13" rx="4" fill={`url(#${id}-shell)`} />
        <rect x="57.5" y="65" width="8" height="13" rx="4" fill={`url(#${id}-shell)`} className="rb-arm" />
        <circle cx="40" cy="72.5" r="2.8" fill="#2f5fff" />
      </g>
      <g className="rb-head">
        <path d="M40 16V8" stroke="#9db4f5" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="6" r="4" fill="#2f5fff" className="rb-signal" />
        <rect x="3" y="32" width="10" height="18" rx="5" fill="#2f5fff" />
        <rect x="67" y="32" width="10" height="18" rx="5" fill="#2f5fff" />
        <rect x="8" y="14" width="64" height="50" rx="23" fill={`url(#${id}-shell)`} />
        <rect x="16" y="22.5" width="48" height="33" rx="16" fill={`url(#${id}-visor)`} />
        <path d="M24 29.5c3-2.8 7-3.8 11-3.8" stroke="#ffffff" strokeOpacity=".28" strokeWidth="2" strokeLinecap="round" fill="none" />
        <g className="rb-look">
          <g className="rb-eyes" fill="#9fc0ff">
            <ellipse cx="31.5" cy="39" rx="4.4" ry="6.2" />
            <ellipse cx="48.5" cy="39" rx="4.4" ry="6.2" />
          </g>
          <path className="rb-smile" d="M26.5 41c1.6-5 8.4-5 10 0M43.5 41c1.6-5 8.4-5 10 0" stroke="#9fc0ff" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  );
}
