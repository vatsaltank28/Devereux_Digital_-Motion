import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number, props: SVGProps<SVGSVGElement>): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
  ...props,
});

/** Directional arrow. Carries the `.arrow` class so hover nudges (globals.css) apply. */
export function ArrowRight({ size = 18, className, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} className={["arrow", className].filter(Boolean).join(" ")}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowUpRight({ size = 18, className, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} className={["arrow", className].filter(Boolean).join(" ")}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function PlusIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function CloseIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function CheckIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Headset with a small smile: "talk to us" */
export function HeadsetIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M4 13.5V11a8 8 0 0 1 16 0v2.5" />
      <path d="M4 12.5h1.5A1.5 1.5 0 0 1 7 14v2.5A1.5 1.5 0 0 1 5.5 18 2.5 2.5 0 0 1 3 15.5v-2a1 1 0 0 1 1-1ZM20 12.5h-1.5A1.5 1.5 0 0 0 17 14v2.5a1.5 1.5 0 0 0 1.5 1.5 2.5 2.5 0 0 0 2.5-2.5v-2a1 1 0 0 0-1-1Z" />
      <path d="M18.5 18a3.5 3.5 0 0 1-3.5 3h-2M9.8 14.2c.6.6 1.3.9 2.2.9s1.6-.3 2.2-.9" />
    </svg>
  );
}

export function AlertIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5M12 16.5v.01" />
    </svg>
  );
}

/** Filled five point star. */
export function StarIcon({ size = 20, className }: { size?: number; className?: string }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={className}><path d="M12 1.8l3.15 6.4 7.05 1.02-5.1 4.97 1.2 7.02L12 17.9l-6.3 3.31 1.2-7.02-5.1-4.97 7.05-1.02z" /></svg>;
}
