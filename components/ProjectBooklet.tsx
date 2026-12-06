"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { projects, projectUsesSkill } from "@/content/portfolio";
import { RoughBox, Note } from "./sketch";
import CompareSlider from "./CompareSlider";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const FLIPPED = 178;
const COILS = 12; // spiral rings down the left edge
const REACH = 440; // px of dragging for a full page turn

function Tag({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 font-mono text-xs transition ${
        active
          ? "border-accent bg-accent text-paper"
          : "border-line text-pencil"
      }`}
    >
      {children}
    </span>
  );
}

/**
 * The projects as a mini booklet with a spiral binding down its left edge. Drag the arrow to the
 * LEFT and the top page turns from right to left to show the next project; drag it right to go
 * back. The description under the booklet changes with the project on show.
 */
export default function ProjectBooklet({
  focusSkill,
}: {
  focusSkill: string | null;
}) {
  const N = projects.length;
  const [at, setAt] = useState(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);

  const fwd = dx < 0 && at < N - 1 ? clamp(-dx / REACH, 0, 1) : 0; // top page turning over to the left
  const back = dx > 0 && at > 0 ? clamp(dx / REACH, 0, 1) : 0; // previous page coming back
  const next = () => setAt((i) => Math.min(N - 1, i + 1));
  const prev = () => setAt((i) => Math.max(0, i - 1));

  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (dragging) setDx(e.clientX - startX.current);
  };
  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (Math.abs(dx) < 6)
      next(); // a simple click turns one page
    else if (fwd > 0.3) next();
    else if (back > 0.3) prev();
    setDx(0);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (["ArrowLeft", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      prev();
    }
  };

  const angle = (i: number) => {
    if (i < at - 1) return FLIPPED;
    if (i === at - 1) return back > 0 ? (1 - back) * FLIPPED : FLIPPED;
    if (i === at) return fwd * FLIPPED;
    return 0;
  };

  const p = projects[at];
  const lit = focusSkill ? projectUsesSkill(p, focusSkill) : false;

  return (
    <div className="mt-2 flex flex-col items-center gap-6">
      {/* the booklet */}
      <div className="w-full max-w-[880px] pl-8">
        <div
          className="relative aspect-[4/3] w-full select-none sm:aspect-[2/1]"
          style={{ perspective: "1800px" }}
        >
          {/* sheets peeking out on the right = thickness */}
          <span
            aria-hidden
            className="absolute -right-1.5 bottom-0 top-1.5 left-2 rounded-sm border border-line bg-white/80 shadow"
          />
          <span
            aria-hidden
            className="absolute -right-3 bottom-0 top-3 left-4 rounded-sm border border-line bg-white/60 shadow"
          />

          {projects.map((pr, i) => {
            const a = angle(i);
            return (
              <article
                key={pr.slug}
                className={`absolute inset-0 flex flex-col rounded-sm bg-white py-3 pl-9 pr-4 text-[#2b2616] shadow-lg transition-shadow ${
                  lit && i === at ? "ring-4 ring-accent" : ""
                }`}
                style={{
                  transformOrigin: "0% 50%",
                  backfaceVisibility: "hidden",
                  transform: `rotateY(${-a}deg)`,
                  transition: dragging
                    ? "none"
                    : "transform 0.9s cubic-bezier(.5,.05,.25,1)",
                  zIndex: N - i,
                  visibility:
                    a >= FLIPPED - 0.5 && !dragging ? "hidden" : "visible",
                  boxShadow:
                    a > 2 ? "-22px 0 30px -12px rgba(0,0,0,0.45)" : undefined,
                }}
                inert={i !== at}
              >
                {/* punched holes down the spine side */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-[9px] flex flex-col justify-between py-[15px]"
                >
                  {Array.from({ length: COILS }).map((_, k) => (
                    <span
                      key={k}
                      className="h-[9px] w-3 rounded-[3px] bg-[#0b0b0c] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]"
                    />
                  ))}
                </div>

                <header className="flex items-baseline justify-between gap-3">
                  <Note>project 0{i + 1}</Note>
                  <h3 className="truncate text-lg font-bold tracking-tight sm:text-xl">
                    {pr.short}
                  </h3>
                </header>
                <div className="mt-2 min-h-0 flex-1">
                  <CompareSlider
                    sketch={pr.images.sketch}
                    shipped={pr.images.shipped}
                    label={pr.short}
                    fill
                  />
                </div>
              </article>
            );
          })}

          {/* black twin-wire binding down the left edge (stays put while pages turn) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-[26px] z-[200] flex w-11 flex-col items-start justify-between py-3"
          >
            {Array.from({ length: COILS }).map((_, i) => (
              <span
                key={i}
                className="block h-[17px] w-[40px]"
                style={{
                  borderRadius: "50%",
                  border: "3.5px solid #0c0c0d",
                  borderTopColor: "#4a4a4d",
                  borderLeftColor: "#2a2a2c",
                  boxShadow:
                    "0 3px 3px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.12)",
                  transform: "rotate(-3deg)",
                }}
              />
            ))}
          </div>
        </div>

        {/* the handle: drag it to the left to turn the page */}
        <div className="mt-5 flex flex-col items-center gap-1">
          <button
            type="button"
            role="slider"
            aria-label="Turn the page: drag left for the next project, right to go back"
            aria-valuemin={1}
            aria-valuemax={N}
            aria-valuenow={at + 1}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
            className="grid h-11 w-16 cursor-grab touch-none place-items-center rounded-r-2xl border-2 border-ink bg-accent text-paper shadow-md active:cursor-grabbing"
            style={{
              transform: `translateX(${clamp(dx, -48, 40) * 0.5}px)`,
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
              <path d="M20 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <span className="font-hand text-lg text-pencil">
            {at + 1} / {N} · drag the arrow left to turn the page
          </span>
        </div>
      </div>

      {/* the description: changes with the project on show */}
      <div
        key={at}
        className="in desc-in w-full max-w-[880px]"
        aria-live="polite"
      >
        <RoughBox className="p-6 sm:p-7" seed={at + 21} roughness={1.9}>
          <Note>project 0{at + 1}</Note>
          <h3 className="text-2xl font-bold tracking-tight">{p.title}</h3>
          <p className="mt-2 text-lg text-pencil">{p.pitch}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            {p.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {p.stack.map((s) => (
              <Tag
                key={s}
                active={
                  focusSkill
                    ? projectUsesSkill(p, focusSkill) &&
                      s.toLowerCase().includes(focusSkill.toLowerCase())
                    : false
                }
              >
                {s}
              </Tag>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-semibold">
            <Link
              href={`/projects/${p.slug}`}
              className="text-accent hover:underline"
            >
              Read the case study →
            </Link>
            {p.links.live && <a href={p.links.live}>Live ↗</a>}
            {p.links.code && <a href={p.links.code}>Code ↗</a>}
            {p.links.demo && <a href={p.links.demo}>Demo ↗</a>}
            {!p.links.live && !p.links.code && (
              <span className="font-hand text-lg font-normal text-pencil">
                links coming soon ✏️
              </span>
            )}
          </div>
        </RoughBox>
      </div>
    </div>
  );
}
