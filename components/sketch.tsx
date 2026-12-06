"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import rough from "roughjs";

/** Fades/inks a block in once it scrolls into view (sketch -> ship). */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let io: IntersectionObserver | undefined;
    const start = () => {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setSeen(true);
            io?.disconnect();
          }
        },
        { threshold: 0.15 },
      );
      io.observe(el);
    };
    // Inside a deck page, wait until that page is the one being shown.
    const page = el.closest<HTMLElement>("[data-deck-page]");
    const ready = () => !page || page.dataset.current === "true";
    const onTurn = () => {
      if (ready() && !io) {
        window.removeEventListener("deck:turned", onTurn);
        start();
      }
    };
    if (ready()) start();
    else window.addEventListener("deck:turned", onTurn);
    return () => {
      window.removeEventListener("deck:turned", onTurn);
      io?.disconnect();
    };
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={`reveal ${seen ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/** A hand-drawn (rough.js) rectangle that traces itself behind its children. */
export function RoughBox({
  children,
  className = "",
  seed = 1,
  roughness = 1.6,
}: {
  children: ReactNode;
  className?: string;
  seed?: number;
  roughness?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<string[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const gen = rough.generator();
    const draw = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      setSize({ w, h });
      const d = gen.rectangle(3, 3, w - 6, h - 6, { roughness, seed, bowing: 1.2 });
      setPaths(gen.toPaths(d).map((p) => p.d));
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [roughness, seed]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <svg
        aria-hidden
        className="pencil pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${size.w || 1} ${size.h || 1}`}
      >
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            pathLength={1}
            fill="none"
            strokeWidth={1.6}
            strokeLinecap="round"
            style={{ stroke: "var(--pencil)" }}
          />
        ))}
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}

/** Handwritten margin note. */
export function Note({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-hand text-xl text-accent ${className}`}>{children}</span>;
}
