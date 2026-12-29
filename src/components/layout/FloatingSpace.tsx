"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const FLOATS = ".pr-tab, .wa-fab, .as-fab, .to-top";
const CONTROLS = "a, button, input, select, textarea, summary, label";
/** Room left on each side of a tucked button inside the page margin. */
const EDGE = 4;

/** True when a control, or visible words, sit inside the given box. */
function covers(left: number, top: number, width: number, height: number): boolean {
  const seen = new Set<Element>();
  // Five by five points from edge to edge, close enough together to find a single line of small text.
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      for (const el of document.elementsFromPoint(left + 1 + ((width - 2) * i) / 4, top + 1 + ((height - 2) * j) / 4)) {
        if (seen.has(el) || !el.closest("#site-content")) continue;
        seen.add(el);
        if (el.closest(CONTROLS)) return true;
        for (const node of el.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const r of range.getClientRects()) {
            if (r.left < left + width && r.right > left && r.top < top + height && r.bottom > top) return true;
          }
        }
      }
    }
  }
  return false;
}

/**
 * Keeps the floating buttons (Request Proposal, back to top, assistant, WhatsApp) off the page's words and controls. Styles: floating.css.
 * Below 1024px they share a solid bar at the bottom, which leaves while the visitor reads down or types and returns on the way up.
 * From 1024px each one shrinks into the page margin while something is underneath it.
 */
export function FloatingSpace() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const wide = window.matchMedia("(min-width: 1024px)");
    let last = window.scrollY;
    let height = root.scrollHeight;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let checked = 0;

    const check = () => {
      checked = performance.now();
      const page = document.querySelector("#main .wrap-wide, #main .wrap");
      const floats = document.querySelectorAll<HTMLElement>(FLOATS);
      if (!wide.matches || !page) {
        floats.forEach((el) => el.removeAttribute("data-tuck"));
        return;
      }
      const margin = Math.max(28, page.getBoundingClientRect().left);
      floats.forEach((el) => {
        // offset* ignores transforms, so this is always the full size resting place.
        const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = el;
        el.style.setProperty("--fit", String(Math.min(1, (margin - EDGE * 2) / w)));
        el.toggleAttribute("data-tuck", covers(x, y, w, h));
      });
    };
    const soon = (ms = 120) => {
      clearTimeout(timer);
      timer = setTimeout(check, ms);
    };
    const onScroll = () => {
      const y = window.scrollY;
      const end = y + window.innerHeight >= root.scrollHeight - 8;
      // When a section above changes height the browser moves the page to compensate. That is not the visitor scrolling.
      const shifted = root.scrollHeight !== height;
      height = root.scrollHeight;
      if (end) root.removeAttribute("data-dock-away");
      else if (!shifted && Math.abs(y - last) >= 8) root.toggleAttribute("data-dock-away", y > last && y > 80);
      if (Math.abs(y - last) >= 8) last = y;
      if (performance.now() - checked > 160) check();
      soon();
    };
    // On a phone the keyboard takes half the screen, so the bar gives its space to the field.
    const typing = () => root.toggleAttribute("data-typing", Boolean(document.activeElement?.closest("#site-content")?.contains(document.activeElement)) && Boolean(document.activeElement?.matches("input:not([type=checkbox], [type=radio], [type=range]), textarea, select")));
    const later = () => soon(200);

    soon(0);
    // The assistant arrives after the page is idle, and the Studio, demos and forms change their content in place.
    const changes = new MutationObserver(later);
    changes.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", later);
    document.addEventListener("focusin", typing);
    document.addEventListener("focusout", typing);
    return () => {
      clearTimeout(timer);
      changes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", later);
      document.removeEventListener("focusin", typing);
      document.removeEventListener("focusout", typing);
      root.removeAttribute("data-dock-away");
      root.removeAttribute("data-typing");
    };
  }, [pathname]);
  return null;
}
