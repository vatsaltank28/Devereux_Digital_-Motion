"use client";

import { useEffect, useRef, useState } from "react";

export interface SectionLink { id: string; label: string }

/**
 * Links to the main sections of a long page. From 1024px it stays under the header and marks the section being read;
 * on smaller screens it is a plain row, so it never takes reading space. Works as ordinary links without JavaScript.
 */
export function SectionNav({ items }: { items: SectionLink[] }) {
  const [now, setNow] = useState("");
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const targets = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => Boolean(e));
    const seen = new Set<string>();
    // A thin band just under the bar: whichever section crosses it is the one being read.
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target.id);
        else seen.delete(e.target.id);
      }
      setNow(items.filter((i) => seen.has(i.id)).at(-1)?.id ?? "");
    }, { rootMargin: "-20% 0px -75% 0px" });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="sn">
      <div className="wrap-wide">
        <ul ref={row} className="sn-row">
          {items.map((i) => (
            <li key={i.id}><a href={`#${i.id}`} aria-current={now === i.id ? "location" : undefined} className="sn-link">{i.label}</a></li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
