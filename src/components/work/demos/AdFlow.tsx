"use client";

import { useEffect, useRef } from "react";

/** Station positions across the canvas, shared with the labels in paid-ads.css (.ax-stop). */
const X = { ad: 0.36, site: 0.64, sale: 0.9 };
interface Dot { x: number; y: number; ty: number; v: number; r: number; state: "crowd" | "missed" | "clicked" | "left" | "back" | "sold"; t: number }

const COLOR = { crowd: "150,170,215", missed: "95,105,130", clicked: "92,140,255", left: "120,110,150", back: "255,70,150", sold: "80,235,165" };

/**
 * Live picture of a campaign: people pass the ads, some click through to the website, some buy.
 * Focused targeting brings more of the right people; retargeting (pink) brings visitors back for another look.
 * Decoration only: the counters beside it carry the information. A still frame is drawn for reduced motion.
 */
export function AdFlow({ running, focused, retarget, still }: { running: boolean; focused: boolean; retarget: boolean; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ running, focused, retarget });
  useEffect(() => { live.current = { running, focused, retarget }; }, [running, focused, retarget]);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    let w = 0, h = 0, frame = 0, last = 0, due = 0, visible = true;
    let dots: Dot[] = [];
    let rings: { x: number; y: number; t: number }[] = [];
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * d; canvas.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
    };
    const lane = () => h * (Math.random() < 0.5 ? 0.33 : 0.67);
    const add = (x = -0.02): Dot => ({ x, y: h * (0.12 + Math.random() * 0.76), ty: h * (0.15 + Math.random() * 0.7), v: 0.1 + Math.random() * 0.07, r: 1.6 + Math.random() * 1.7, state: "crowd", t: 0 });

    const move = (p: Dot, dt: number) => {
      const { focused: f, retarget: rt } = live.current;
      p.t += dt;
      if (p.state === "back") {
        // Arc over the top, from the website to the ad.
        const k = Math.min(1, p.t / 1.5);
        p.x = X.site + (X.ad - X.site) * k;
        p.y = h * 0.5 - Math.sin(k * Math.PI) * h * 0.42;
        if (k === 1) { p.state = "clicked"; p.t = 1; }
        return;
      }
      p.x += p.v * dt * (p.state === "clicked" ? 1.9 : p.state === "sold" ? 1.5 : 1);
      p.y += (p.ty - p.y) * Math.min(1, dt * 2.4);
      if (p.state === "crowd" && p.x > X.ad - 0.13 && p.t < 50) {
        const match = Math.random() < (f ? 0.5 : 0.2);
        p.state = match ? "clicked" : "missed";
        p.ty = match ? lane() : Math.random() < 0.5 ? -20 : h + 20;
        p.t = 0;
      } else if (p.state === "clicked" && p.x > X.ad + 0.05 && p.x < X.site) p.ty = h * 0.5;
      else if (p.state === "clicked" && p.x >= X.site) {
        const buys = Math.random() < (p.t > 0.9 && rt ? 0.42 : 0.3);
        p.state = buys ? "sold" : rt && Math.random() < 0.7 ? "back" : "left";
        p.ty = buys ? h * 0.5 : h + 20;
        p.t = 0;
      }
    };
    const paint = (dt: number) => {
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = `rgba(0,0,0,${still ? 1 : 0.16})`;
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      for (const p of dots) {
        const x = p.x * w, a = p.state === "missed" || p.state === "left" ? 0.4 : 0.95;
        c.fillStyle = `rgba(${COLOR[p.state]},${a * 0.16})`;
        c.beginPath(); c.arc(x, p.y, p.r * 3.4, 0, 7); c.fill();
        c.fillStyle = `rgba(${COLOR[p.state]},${a})`;
        c.beginPath(); c.arc(x, p.y, p.r, 0, 7); c.fill();
      }
      for (const r of rings) {
        r.t += dt;
        c.strokeStyle = `rgba(80,235,165,${Math.max(0, 0.8 - r.t)})`;
        c.lineWidth = 2;
        c.beginPath(); c.arc(r.x, r.y, 10 + r.t * 46, 0, 7); c.stroke();
      }
      rings = rings.filter((r) => r.t < 0.8);
    };
    const advance = (dt: number) => {
      due += dt * (live.current.running ? 34 : 7);
      while (due > 1 && dots.length < 260) { dots.push(add()); due--; }
      due = Math.min(due, 1);
      for (const p of dots) move(p, dt);
      dots = dots.filter((p) => {
        if (p.state === "sold" && p.x >= X.sale) { rings.push({ x: X.sale * w, y: p.y, t: 0 }); return false; }
        return p.x < 1.02 && p.y > -10 && p.y < h + 10;
      });
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      advance(dt);
      paint(dt);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    size();
    // Start with people already on their way, so the picture is never empty.
    for (let i = 0; i < 160; i++) advance(0.05);
    rings = [];
    if (still) { paint(0); }
    else frame = requestAnimationFrame(loop);
    const ro = new ResizeObserver(() => { size(); if (still) paint(0); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting);
      if (visible && !frame && !still) { last = performance.now(); frame = requestAnimationFrame(loop); }
    });
    io.observe(canvas);
    return () => { cancelAnimationFrame(frame); visible = false; ro.disconnect(); io.disconnect(); };
  }, [still]);

  return <canvas ref={ref} aria-hidden="true" className="ax-canvas" />;
}
