"use client";

import { useEffect, useRef } from "react";

/** A faint graphite trail that follows the mouse and fades out. */
export default function PencilTrail({ disabled }: { disabled: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || disabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ctx = canvas.getContext("2d")!;
    const pts: { x: number; y: number; t: number }[] = [];
    let raf = 0;
    const LIFE = 700;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const frame = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      if (!pts.length) {
        raf = 0;
        return;
      }
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--pencil") || "#666";
      ctx.lineCap = "round";
      for (let i = 1; i < pts.length; i++) {
        const age = (now - pts[i].t) / LIFE;
        ctx.globalAlpha = Math.max(0, 0.55 * (1 - age));
        ctx.lineWidth = 2.2 * (1 - age) + 0.4;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (!raf) raf = requestAnimationFrame(frame);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [disabled]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[45]" />;
}
