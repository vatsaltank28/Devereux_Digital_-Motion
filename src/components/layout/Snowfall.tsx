"use client";

import { useEffect, useRef } from "react";

interface Flake {
  x: number;
  y: number;
  r: number;
  depth: number; // 0 (far) .. 1 (near): drives speed, size and opacity
  phase: number;
  sway: number;
  crystal: boolean;
  spin: number;
  angle: number;
}

/**
 * Soft, sparse snowfall drawn on one fixed canvas. Never intercepts clicks, sits under the header and
 * dialogs, keeps flakes small and translucent so text stays readable, pauses in background tabs and
 * is skipped entirely for reduced-motion users. Flake colour comes from CSS (.snowfall) per theme.
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const flakes: Flake[] = [];
    let raf = 0;
    let last = performance.now();
    let color = "255,255,255";
    let frame = 0;

    const make = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: 0.8 + depth * 2.2,
        depth,
        phase: Math.random() * Math.PI * 2,
        sway: 0.3 + Math.random() * 0.7,
        crystal: depth > 0.72 && Math.random() < 0.45,
        spin: (Math.random() - 0.5) * 0.6,
        angle: Math.random() * Math.PI,
      };
    };

    const readColor = () => {
      const c = getComputedStyle(canvas).color.match(/\d+(\.\d+)?/g);
      if (c) color = `${c[0]},${c[1]},${c[2]}`;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(90, Math.max(28, (w * h) / 16000)));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    };

    const drawCrystal = (f: Flake, size: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -size);
        ctx.moveTo(0, -size * 0.55);
        ctx.lineTo(size * 0.28, -size * 0.75);
        ctx.moveTo(0, -size * 0.55);
        ctx.lineTo(-size * 0.28, -size * 0.75);
        ctx.rotate(Math.PI / 3);
      }
      ctx.lineWidth = 0.9;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;
      if (frame++ % 90 === 0) readColor();
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;
      for (const f of flakes) {
        f.y += (0.35 + f.depth * 0.9) * dt;
        f.x += Math.sin(t * f.sway + f.phase) * 0.35 * dt;
        f.angle += f.spin * 0.01 * dt;
        if (f.y > h + 10) Object.assign(f, make(false));
        if (f.x > w + 10) f.x = -10;
        else if (f.x < -10) f.x = w + 10;
        const alpha = 0.25 + f.depth * 0.45;
        if (f.crystal) {
          ctx.strokeStyle = `rgba(${color},${alpha})`;
          drawCrystal(f, f.r * 2.6);
        } else {
          ctx.fillStyle = `rgba(${color},${alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    readColor();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
