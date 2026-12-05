"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { profile } from "@/content/portfolio";
import { play } from "@/lib/sound";

/** Lily stickers on the cover. Sizes use min(vh, vw) so they stay clear of the face on phones too. */
const STICKERS: {
  src: string;
  width: string;
  pos: React.CSSProperties;
  rot: number;
  delay: number;
  tape?: boolean;
  wideOnly?: boolean; // hidden on phones so it never crowds the caption
}[] = [
  { src: "/stickers/lily-pink.png", width: "min(46vh,46vw)", pos: { left: "-5vw", bottom: "-7vh" }, rot: -14, delay: 700 },
  { src: "/stickers/lily-bw.png", width: "min(26vh,28vw)", pos: { right: "calc(7vw + 18px)", top: "11vh" }, rot: 5, delay: 950, tape: true },
  { src: "/stickers/lily-pink.png", width: "min(21vh,22vw)", pos: { right: "2vw", bottom: "13vh" }, rot: 28, delay: 1200, wideOnly: true },
];

type Phase = "closed" | "opening" | "open" | "closing";

// Lives for the tab's lifetime: a reload shows the cover again, but coming back to "/"
// from a case study (client navigation) does not replay the intro.
let wasOpened = false;
const getInitialPhase = (): Phase =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || wasOpened ? "open" : "closed";

const FLIP_MS = 1400;
const TOP_GUARD_MS = 450; // must have rested at the very top this long before scrolling up re-closes

/**
 * The sketchbook cover is the first thing visitors see. Opening it flips the
 * cover UP from its top edge (like a notepad page); it rests as a folded edge at
 * the top of the page. Scroll back to the top and push up (or click the folded
 * edge) and the cover flips back down.
 */
export default function Cover({ skip }: { skip: boolean }) {
  const [phase, setPhase] = useState<Phase | null>(null);
  const [flipped, setFlipped] = useState(false);
  const initial = useSyncExternalStore(
    () => () => {},
    getInitialPhase,
    () => "closed" as Phase,
  );
  const eff: Phase = phase ?? initial;

  const showing = !skip && eff !== "open";
  const closed = showing && eff === "closed";

  const open = useCallback(() => {
    if (eff !== "closed") return;
    setPhase("opening");
    setFlipped(true);
    play("page");
    window.setTimeout(() => {
      wasOpened = true;
      setPhase("open");
    }, FLIP_MS);
  }, [eff]);

  const close = useCallback(() => {
    if (eff !== "open") return;
    window.scrollTo({ top: 0 });
    setPhase("closing");
    setFlipped(true); // mount already flipped up...
    requestAnimationFrame(() => requestAnimationFrame(() => setFlipped(false))); // ...then swing down
    play("page");
    window.setTimeout(() => {
      wasOpened = false;
      setPhase("closed");
    }, FLIP_MS);
  }, [eff]);

  // While the cover is up: lock scrolling; any "go" gesture opens it.
  useEffect(() => {
    if (!showing) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowDown", "PageDown"].includes(e.key)) {
        e.preventDefault();
        open();
      }
    };
    const onWheel = (e: WheelEvent) => e.deltaY > 10 && open();
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => startY - e.touches[0].clientY > 30 && open();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, [showing, open]);

  // While the site is open: pushing up from the very top brings the cover back down.
  useEffect(() => {
    if (skip || eff !== "open") return;
    let topSince = window.scrollY <= 0 ? performance.now() : Infinity;
    const restedAtTop = () => window.scrollY <= 0 && performance.now() - topSince > TOP_GUARD_MS;
    const onScroll = () => {
      if (window.scrollY <= 0) {
        if (topSince === Infinity) topSince = performance.now();
      } else topSince = Infinity;
    };
    const onWheel = (e: WheelEvent) => e.deltaY < -10 && restedAtTop() && close();
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => e.touches[0].clientY - startY > 40 && restedAtTop() && close();
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (["ArrowUp", "PageUp"].includes(e.key) && restedAtTop()) close();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [skip, eff, close]);

  return (
    <>
      {/* The cover, once flipped up, rests as a folded edge at the top of the page. */}
      {!skip && eff === "open" && (
        <button
          type="button"
          onClick={close}
          aria-label="Close the sketchbook (back to the cover)"
          title="Back to the cover"
          className="absolute inset-x-0 top-0 z-[41] h-3 cursor-pointer transition-[height] hover:h-4"
          style={{
            background: "linear-gradient(#bfa77a, #d9cfb4)",
            boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
            borderBottom: "1px dashed #8a7f63",
          }}
        />
      )}

      {showing && (
        <div
          role="dialog"
          aria-label="Sketchbook cover. Open it to enter the portfolio."
          className="fixed inset-0 z-50"
          style={{ perspective: "2400px", pointerEvents: closed ? "auto" : "none" }}
          onClick={open}
        >
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              background: "#efe8d6",
              color: "#3a372f",
              transformOrigin: "50% 0%",
              backfaceVisibility: "hidden",
              transform: flipped ? "rotateX(178deg)" : "rotateX(0deg)",
              transition: "transform 1.3s cubic-bezier(.6,.05,.3,1)",
              boxShadow: flipped ? "0 40px 80px rgba(0,0,0,0.45)" : "none",
            }}
          >
            {/* paper grain */}
            <svg aria-hidden className="absolute inset-0 h-full w-full opacity-60 mix-blend-multiply">
              <filter id="cover-paper">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7" />
                <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.30  0 0 0 0.35 0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#cover-paper)" />
            </svg>

            {/* spine: stitched binding */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-10 w-[clamp(36px,5vw,72px)]"
              style={{
                background: "linear-gradient(90deg, #cbbf9f 0%, #ddd2b4 70%, rgba(221,210,180,0) 100%)",
                boxShadow: "inset -8px 0 10px -8px rgba(0,0,0,0.3)",
              }}
            >
              <span className="absolute inset-y-6 left-[44%] border-l-2 border-dashed border-[#8a7f63]" />
            </div>

            {/* elastic band (behind the photo) */}
            <div
              aria-hidden
              className="absolute inset-y-0 right-[clamp(28px,7vw,110px)] z-10 w-[clamp(18px,2.6vw,40px)]"
              style={{
                background: "linear-gradient(90deg, #26251f, #3b392f 45%, #26251f)",
                boxShadow: "-2px 0 5px rgba(0,0,0,0.25), 2px 0 5px rgba(0,0,0,0.25)",
              }}
            />

            {/* the photo: full-bleed cover */}
            {profile.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: "50% 30%", filter: "contrast(1.05) saturate(0.92) brightness(0.9)" }}
              />
            )}
            {/* film grain + soft vignette so a small photo feels printed, not stretched */}
            <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40 mix-blend-overlay">
              <filter id="cover-grain">
                <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="11" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#cover-grain)" />
            </svg>
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 38%, transparent 55%, rgba(20,16,12,0.35) 100%), linear-gradient(to top, rgba(20,16,12,0.65) 0%, rgba(20,16,12,0) 34%)",
              }}
            />

            <p className="absolute inset-x-0 bottom-[17vh] z-30 text-center text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.7)]">
              <span className="font-hand text-[clamp(30px,6vh,52px)] tracking-widest">{profile.photoCaption}</span>
              <span className="mx-auto mt-1 block h-px w-16 bg-white/80" />
            </p>

            {/* flower stickers */}
            {STICKERS.map((st, i) => (
              <div
                key={i}
                aria-hidden
                className={`sticker-pop pointer-events-none absolute z-20 ${st.wideOnly ? "hidden sm:block" : ""}`}
                style={{
                  ...st.pos,
                  width: st.width,
                  ["--r" as string]: `${st.rot}deg`,
                  animation: `sticker-pop 0.75s cubic-bezier(.2,1.3,.4,1) ${st.delay}ms both`,
                }}
              >
                {st.tape && (
                  <span className="absolute -top-2 left-1/2 z-10 h-4 w-14 -translate-x-1/2 rotate-2 bg-[#e9dfa8]/85 shadow-sm" />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={st.src}
                  alt=""
                  draggable={false}
                  className="block h-auto w-full"
                  style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.45))" }}
                />
              </div>
            ))}

            {/* taped title label */}
            <div className="absolute left-[clamp(52px,9vw,140px)] top-[5vh] -rotate-3">
              <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-3 bg-[#d9c98a]/80" />
              <div className="border border-[#cfc6ae] bg-[#fbf8ef] px-5 py-2 text-center shadow-sm">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7f63]">sketchbook</p>
                <p className="font-hand text-3xl leading-none">Vol. 2027</p>
              </div>
            </div>

            {/* corner caps */}
            <span aria-hidden className="absolute right-0 top-0 h-12 w-12 bg-[#bfa77a] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
            <span aria-hidden className="absolute bottom-0 right-0 h-12 w-12 bg-[#bfa77a] [clip-path:polygon(100%_0,100%_100%,0_100%)]" />

            {/* open */}
            <div className="absolute inset-x-0 bottom-[3vh] z-30 flex flex-col items-center gap-1">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  open();
                }}
                className="rounded-full border-2 border-[#3a372f] bg-[#ea6a1f] px-6 py-2 font-semibold text-white transition hover:scale-105"
              >
                Open the sketchbook ↑
              </button>
              <span className="font-hand text-lg text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">or scroll · press Enter · tap</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
