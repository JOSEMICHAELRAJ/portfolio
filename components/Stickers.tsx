"use client";

import { useEffect, useRef, useState } from "react";

export type StickerName =
  | "stars"
  | "camera"
  | "film"
  | "sparkle"
  | "heart"
  | "notes"
  | "butterfly"
  | "headphones"
  | "controls";

/**
 * A die-cut sticker that "sticks on" when it scrolls into view.
 * Position it with `className` (it is absolutely positioned inside a `relative` parent).
 * Purely decorative: ignored by screen readers and never blocks clicks.
 */
export function Sticker({
  name,
  width,
  rot = 0,
  className = "",
  delay = 0,
}: {
  name: StickerName;
  /** Any CSS width, e.g. "110px" or "clamp(60px, 8vw, 120px)". */
  width: string;
  rot?: number;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`sticker sticker-pop pointer-events-none absolute select-none ${className}`}
      style={{
        width,
        ["--r" as string]: `${rot}deg`,
        transform: `rotate(${rot}deg)`,
        opacity: seen ? undefined : 0,
        animation: seen ? `sticker-pop 0.7s cubic-bezier(.2,1.3,.4,1) ${delay}ms both` : undefined,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/stickers/${name}.png`}
        alt=""
        draggable={false}
        className="block h-auto w-full"
        style={{ filter: "drop-shadow(0 6px 9px rgba(0,0,0,0.28))" }}
      />
    </span>
  );
}
