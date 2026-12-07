"use client";

import { useRef, useState } from "react";

/** Drag to wipe between the original sketch and the shipped screenshot. */
export default function CompareSlider({
  sketch,
  shipped,
  label,
  fill = false,
  shippedBg = "#0d1117",
}: {
  sketch: string;
  shipped: string;
  label: string;
  fill?: boolean;
  shippedBg?: string;
}) {
  const [pct, setPct] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFrom = (clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setPct(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={box}
      className={`relative ${fill ? "h-full" : "aspect-video"} w-full select-none overflow-hidden rounded border-2 border-ink bg-paper2`}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && setFrom(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      role="group"
      aria-label={`${label}: sketch compared with shipped`}
    >
      {/* Shipped (full) */}
      <Pane
        src={shipped}
        fallback="shipped screenshot goes here"
        tint="bg-paper"
        fit="contain"
        bg={shippedBg}
      />
      {/* Sketch (clipped) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        <Pane
          src={sketch}
          fallback="your pencil sketch goes here ✏️"
          tint="bg-paper2"
          fit="contain"
          bg="#ffffff"
        />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-accent"
        style={{ left: `${pct}%` }}
      >
        <span className="absolute left-1/2 top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-accent text-sm text-paper">
          ⇆
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        onChange={(e) => setPct(+e.target.value)}
        aria-label="Sketch to ship slider"
        className="sr-only"
      />
      <span
        className="absolute left-2 top-2 rounded-full bg-paper/90 px-2.5 font-hand text-lg text-ink shadow-sm transition-opacity duration-200"
        style={{ opacity: pct > 14 ? 1 : 0 }}
      >
        sketch
      </span>
      <span
        className="absolute right-2 top-2 rounded-full bg-paper/90 px-2.5 font-hand text-lg text-ink shadow-sm transition-opacity duration-200"
        style={{ opacity: pct < 86 ? 1 : 0 }}
      >
        shipped
      </span>
    </div>
  );
}

function Pane({
  src,
  fallback,
  tint,
  fit = "cover",
  bg,
}: {
  src: string;
  fallback: string;
  tint: string;
  fit?: "cover" | "contain";
  bg?: string;
}) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      draggable={false}
      className={`absolute inset-0 h-full w-full ${fit === "contain" ? "object-contain pt-7" : "object-cover"}`}
      style={bg ? { backgroundColor: bg } : undefined}
    />
  ) : (
    <div
      className={`absolute inset-0 grid place-items-center p-6 text-center font-hand text-2xl text-pencil ${tint}`}
    >
      {fallback}
    </div>
  );
}
