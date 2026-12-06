"use client";

import { useRef, useState } from "react";
import { designs } from "@/content/portfolio";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const FLIPPED = 178;
const COILS = 9; // wire loops along the top
const REACH = 230; // px of dragging for a full page turn

/**
 * The design gallery as a mini booklet with a black twin-wire binding along the top. Drag the
 * arrow down and the top page turns UP to show the next design; drag it up (or use the arrow
 * keys) to bring a page back. The designs come from `designs` in content/portfolio.ts.
 */
export default function DesignBooklet() {
  const pages = designs.length
    ? designs
    : [0, 1, 2].map(() => ({ src: "", caption: "design coming soon" }));
  const N = pages.length;
  const [at, setAt] = useState(0);
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);

  const down = dy > 0 && at < N - 1 ? clamp(dy / REACH, 0, 1) : 0; // top page turning up
  const up = dy < 0 && at > 0 ? clamp(-dy / REACH, 0, 1) : 0; // previous page coming back
  const next = () => setAt((i) => Math.min(N - 1, i + 1));
  const prev = () => setAt((i) => Math.max(0, i - 1));

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (dragging) setDy(e.clientY - startY.current);
  };
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dy) < 6)
      next(); // a simple click turns one page
    else if (down > 0.3) next();
    else if (up > 0.3) prev();
    setDy(0);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (["ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      prev();
    }
  };

  const angle = (i: number) => {
    if (i < at - 1) return FLIPPED;
    if (i === at - 1) return up > 0 ? (1 - up) * FLIPPED : FLIPPED;
    if (i === at) return down * FLIPPED;
    return 0;
  };

  return (
    <div className="mt-3 flex flex-col items-start gap-3">
      <div className="mx-auto w-full max-w-[360px] pt-7 sm:mx-0">
        {/* the booklet */}
        <div
          className="relative aspect-[4/5] w-full select-none"
          style={{ perspective: "1400px" }}
        >
          {/* sheets peeking out underneath = thickness */}
          <span
            aria-hidden
            className="absolute inset-x-1 top-2 h-full rounded-sm border border-line bg-white/80 shadow"
          />
          <span
            aria-hidden
            className="absolute inset-x-2 top-3.5 h-full rounded-sm border border-line bg-white/60 shadow"
          />

          {pages.map((p, i) => {
            const a = angle(i);
            return (
              <figure
                key={p.src || i}
                className="absolute inset-0 m-0 flex flex-col rounded-sm bg-white p-2.5 pb-2 text-[#2b2616] shadow-lg"
                style={{
                  transformOrigin: "50% 0%",
                  backfaceVisibility: "hidden",
                  transform: `rotateX(${a}deg)`,
                  transition: dragging
                    ? "none"
                    : "transform 0.85s cubic-bezier(.5,.05,.25,1)",
                  zIndex: N - i,
                  visibility:
                    a >= FLIPPED - 0.5 && !dragging ? "hidden" : "visible",
                  boxShadow:
                    a > 2 ? "0 22px 30px -12px rgba(0,0,0,0.45)" : undefined,
                }}
                inert={i !== at}
              >
                {/* punched holes along the binding */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-[9px] flex justify-between px-[15px]"
                >
                  {Array.from({ length: COILS }).map((_, k) => (
                    <span
                      key={k}
                      className="h-3 w-[9px] rounded-[3px] bg-[#0b0b0c] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]"
                    />
                  ))}
                </div>
                <div className="relative mt-5 min-h-0 flex-1 overflow-hidden bg-[#efe5cf]">
                  {p.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.src}
                      alt={p.caption}
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="grid h-full place-items-center font-hand text-2xl text-[#6b665d]">
                      your design here
                    </div>
                  )}
                </div>
                <figcaption className="mt-1.5 text-center font-hand text-lg leading-tight">
                  {p.caption}
                </figcaption>
              </figure>
            );
          })}

          {/* black twin-wire binding along the top edge (stays put while pages turn) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-[26px] z-[200] flex h-11 items-start justify-between px-3"
          >
            {Array.from({ length: COILS }).map((_, i) => (
              <span
                key={i}
                className="block h-[40px] w-[17px]"
                style={{
                  borderRadius: "50%",
                  border: "3.5px solid #0c0c0d",
                  borderLeftColor: "#4a4a4d",
                  borderTopColor: "#2a2a2c",
                  boxShadow:
                    "3px 2px 3px rgba(0,0,0,0.45), inset 1px 0 1px rgba(255,255,255,0.12)",
                  transform: "rotate(-3deg)",
                }}
              />
            ))}
          </div>
        </div>

        {/* the handle: drag it down to turn the page up */}
        <div className="mt-5 flex flex-col items-center gap-1">
          <button
            type="button"
            role="slider"
            aria-label="Turn the page: drag down for the next design, up to go back"
            aria-valuemin={1}
            aria-valuemax={N}
            aria-valuenow={at + 1}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
            className="grid h-12 w-14 cursor-grab touch-none place-items-center rounded-b-2xl border-2 border-ink bg-accent text-paper shadow-md active:cursor-grabbing"
            style={{
              transform: `translateY(${clamp(dy, -40, 48) * 0.5}px)`,
              transition: dragging
                ? "none"
                : "transform 0.4s cubic-bezier(.3,1.5,.5,1)",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="26"
              height="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M12 4v15M6 13l6 6 6-6" />
            </svg>
          </button>
          <span className="font-hand text-lg text-pencil">
            {at + 1} / {N} · drag the arrow down to turn the page
          </span>
        </div>
      </div>
    </div>
  );
}
