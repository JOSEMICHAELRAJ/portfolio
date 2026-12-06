"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { profile } from "@/content/portfolio";
import { play } from "@/lib/sound";
import {
  atDeckStart,
  deckIdleMs,
  freshGesture,
  setDeckActive,
} from "@/lib/deck";

type Tile = { src: string; h: number; r: number; y: number };
/** "SKetCH": cropped straight from the ransom-note font sample (h = native height, px). */
const ROW1: Tile[] = [
  { src: "/ransom/0.png", h: 61, r: -4, y: 0 },
  { src: "/ransom/1.png", h: 54, r: 3, y: 3 },
  { src: "/ransom/2.png", h: 57, r: -2, y: -2 },
  { src: "/ransom/3.png", h: 59, r: 5, y: 2 },
  { src: "/ransom/4.png", h: 59, r: -3, y: -3 },
  { src: "/ransom/5.png", h: 60, r: 2, y: 1 },
];
/** "PoRtFOLiO": generated in the same cut-out style (different typefaces on grey paper). */
const ROW2: Tile[] = [
  { src: "/ransom/p0.png", h: 60, r: 3, y: 1 },
  { src: "/ransom/p1.png", h: 56, r: -4, y: 3 },
  { src: "/ransom/p2.png", h: 62, r: 2, y: -2 },
  { src: "/ransom/p3.png", h: 58, r: -3, y: 2 },
  { src: "/ransom/p4.png", h: 61, r: 4, y: -1 },
  { src: "/ransom/p5.png", h: 59, r: -2, y: 3 },
  { src: "/ransom/p6.png", h: 57, r: 3, y: -2 },
  { src: "/ransom/p7.png", h: 62, r: -5, y: 1 },
  { src: "/ransom/p8.png", h: 60, r: 2, y: -1 },
];
const KNOT_X = 0.62; // knot position (fraction of the cover)
const CORD_Y = 0.6;
const UNTIE_MS = 1800; // the cord loosens and is pulled away, then the cover swings open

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
  {
    src: "/stickers/lily-pink.png",
    width: "min(46vh,46vw)",
    pos: { left: "-5vw", bottom: "-7vh" },
    rot: -14,
    delay: 700,
  },
  {
    src: "/stickers/lily-bw.png",
    width: "min(26vh,28vw)",
    pos: { right: "calc(7vw + 18px)", top: "11vh" },
    rot: 5,
    delay: 950,
    tape: true,
  },
  {
    src: "/stickers/lily-pink.png",
    width: "min(21vh,22vw)",
    pos: { right: "2vw", bottom: "13vh" },
    rot: 28,
    delay: 1200,
    wideOnly: true,
  },
];

type Phase =
  "closed" | "opening" | "photo" | "turning" | "open" | "closing" | "shutting";

// Lives for the tab's lifetime: a reload shows the leather cover again, but coming back to "/"
// from a case study (client navigation) does not replay the intro.
let wasOpened = false;
const getInitialPhase = (): Phase =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || wasOpened
    ? "open"
    : "closed";

const FLIP_MS = 1500; // leather cover swinging open / shut
const TURN_MS = 1400; // photo page flipping up / down
const TOP_GUARD_MS = 450; // the deck must have been still this long before pushing up turns the photo page back
const PHOTO_GUARD_MS = 600; // ignore scroll momentum right after the photo page appears

/**
 * Page 1: the black leather notebook. Double-tap the knot and the cord comes undone, then the
 * leather cover swings open to the left.
 * Page 2: the photo cover (unchanged from before). It flips UP like a notepad page into the site and
 * rests as a folded edge at the top; scroll back up at the top (or click the edge) and it flips down.
 */
export default function Cover({ skip }: { skip: boolean }) {
  const [phase, setPhase] = useState<Phase | null>(null);
  const [leatherUp, setLeatherUp] = useState(false);
  const [untied, setUntied] = useState(false);
  const [photoUp, setPhotoUp] = useState(false);
  const initial = useSyncExternalStore(
    () => () => {},
    getInitialPhase,
    () => "closed" as Phase,
  );
  const eff: Phase = phase ?? initial;

  const showLeather =
    !skip && (eff === "closed" || eff === "opening" || eff === "shutting");
  const showPhoto =
    !skip &&
    ["opening", "photo", "turning", "closing", "shutting"].includes(eff);
  const locked = !skip && eff !== "open";
  const closed = !skip && eff === "closed";

  // leather: untie the cord, then swing the cover open
  const open = useCallback(() => {
    if (eff !== "closed") return;
    setPhase("opening");
    setUntied(true);
    play("page");
    window.setTimeout(() => setLeatherUp(true), UNTIE_MS);
    window.setTimeout(() => setPhase("photo"), UNTIE_MS + FLIP_MS);
  }, [eff]);

  // photo page: flip up into the site
  const turn = useCallback(() => {
    if (eff !== "photo") return;
    setPhase("turning");
    setPhotoUp(true);
    play("page");
    window.setTimeout(() => {
      wasOpened = true;
      setPhase("open");
    }, TURN_MS);
  }, [eff]);

  // site -> photo page: flip it back down
  const back = useCallback(() => {
    if (eff !== "open") return;
    window.scrollTo({ top: 0 });
    setPhase("closing");
    setPhotoUp(true); // mount already flipped up...
    requestAnimationFrame(() => requestAnimationFrame(() => setPhotoUp(false))); // ...then swing down
    play("page");
    window.setTimeout(() => {
      wasOpened = false;
      setPhase("photo");
    }, TURN_MS);
  }, [eff]);

  // photo page -> leather cover: swing it shut and tie the cord again
  const shut = useCallback(() => {
    if (eff !== "photo") return;
    setPhase("shutting");
    setUntied(true);
    setLeatherUp(true); // mount already open...
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setLeatherUp(false)),
    ); // ...then swing shut
    play("page");
    window.setTimeout(() => {
      setPhase("closed");
      window.setTimeout(() => setUntied(false), 150);
    }, FLIP_MS);
  }, [eff]);

  // Double-tap on the knot (two quick taps close together).
  const [nudge, setNudge] = useState(0);
  const lastTap = useRef({ t: 0, x: 0, y: 0 });
  const knotTap = useCallback(
    (e: React.PointerEvent) => {
      const now = performance.now();
      const l = lastTap.current;
      if (
        now - l.t < 420 &&
        Math.hypot(e.clientX - l.x, e.clientY - l.y) < 50
      ) {
        lastTap.current = { t: 0, x: 0, y: 0 };
        open();
      } else {
        lastTap.current = { t: now, x: e.clientX, y: e.clientY };
        setNudge((n) => n + 1);
      }
    },
    [open],
  );

  // While a cover is up: lock scrolling and handle keys / wheel / swipe for the current page.
  useEffect(() => {
    if (!locked) return;
    document.documentElement.style.overflow = "hidden";
    const since = performance.now();
    const settled = () => performance.now() - since > PHOTO_GUARD_MS;
    const onKey = (e: KeyboardEvent) => {
      if (eff === "closed" && ["Enter", " "].includes(e.key)) {
        e.preventDefault();
        open();
      } else if (eff === "photo") {
        if (["Enter", " ", "ArrowDown", "PageDown"].includes(e.key)) {
          e.preventDefault();
          turn();
        } else if (["ArrowUp", "PageUp"].includes(e.key) && settled()) shut();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (eff !== "photo" || !settled()) return;
      if (e.deltaY > 10) turn();
      else if (e.deltaY < -10) shut();
    };
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (eff !== "photo" || !settled()) return;
      const dy = startY - e.touches[0].clientY;
      if (dy > 30) turn();
      else if (dy < -60) shut();
    };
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
  }, [locked, eff, open, turn, shut]);

  // The page deck only listens once the site is open.
  useEffect(() => {
    setDeckActive(skip || eff === "open");
    return () => setDeckActive(false);
  }, [skip, eff]);

  // While the site is open: pushing up from the very top of the first page brings the photo page back down.
  useEffect(() => {
    if (skip || eff !== "open") return;
    const restedAtTop = () => atDeckStart() && deckIdleMs() > TOP_GUARD_MS;
    const onWheel = (e: WheelEvent) => {
      const fresh = freshGesture(e);
      if (fresh && e.deltaY < -10 && restedAtTop()) back();
    };
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) =>
      e.touches[0].clientY - startY > 40 && restedAtTop() && back();
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (["ArrowUp", "PageUp"].includes(e.key) && restedAtTop()) back();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [skip, eff, back]);

  return (
    <>
      {/* The photo page, once flipped up, rests as a folded edge at the top of the page (as before). */}
      {!skip && eff === "open" && (
        <button
          type="button"
          onClick={back}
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

      {/* The leather cover, swung open, rests as a thin edge on the left of the photo page. */}
      {!skip && eff === "photo" && (
        <button
          type="button"
          onClick={shut}
          aria-label="Close the notebook (back to the leather cover)"
          title="Back to the leather cover"
          className="fixed inset-y-0 left-0 z-[53] w-3 cursor-pointer transition-[width] hover:w-4"
          style={{
            background:
              "repeating-linear-gradient(to bottom, transparent 0 9px, #8d2b2b 9px 15px, transparent 15px 24px) 4px 0 / 2px 100% no-repeat, linear-gradient(90deg, #050505, #232324)",
            boxShadow: "3px 0 8px rgba(0,0,0,0.35)",
          }}
        />
      )}

      {/* PAGE 2: the photo cover, exactly as it was */}
      {showPhoto && (
        <div
          role="dialog"
          aria-label="Sketchbook cover. Open it to enter the portfolio."
          className="fixed inset-0 z-50"
          style={{
            perspective: "2400px",
            pointerEvents: eff === "photo" ? "auto" : "none",
          }}
          onClick={turn}
        >
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              background: "#efe8d6",
              color: "#3a372f",
              transformOrigin: "50% 0%",
              backfaceVisibility: "hidden",
              transform: photoUp ? "rotateX(178deg)" : "rotateX(0deg)",
              transition: "transform 1.3s cubic-bezier(.6,.05,.3,1)",
              boxShadow: photoUp ? "0 40px 80px rgba(0,0,0,0.45)" : "none",
            }}
          >
            {/* paper grain */}
            <svg
              aria-hidden
              className="absolute inset-0 h-full w-full opacity-60 mix-blend-multiply"
            >
              <filter id="cover-paper">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.9"
                  numOctaves="3"
                  seed="7"
                />
                <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.40  0 0 0 0 0.30  0 0 0 0.35 0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#cover-paper)" />
            </svg>

            {/* spine: stitched binding */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 z-10 w-[clamp(36px,5vw,72px)]"
              style={{
                background:
                  "linear-gradient(90deg, #cbbf9f 0%, #ddd2b4 70%, rgba(221,210,180,0) 100%)",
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
                background:
                  "linear-gradient(90deg, #26251f, #3b392f 45%, #26251f)",
                boxShadow:
                  "-2px 0 5px rgba(0,0,0,0.25), 2px 0 5px rgba(0,0,0,0.25)",
              }}
            />

            {/* the photo: full-bleed cover */}
            {profile.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.photo}
                alt={`Portrait of ${profile.name}`}
                className="absolute inset-0 h-full w-full object-cover"
                style={{
                  objectPosition: "50% 30%",
                  filter: "contrast(1.05) saturate(0.92) brightness(0.9)",
                }}
              />
            )}
            {/* film grain + soft vignette so a small photo feels printed, not stretched */}
            <svg
              aria-hidden
              className="absolute inset-0 h-full w-full opacity-40 mix-blend-overlay"
            >
              <filter id="cover-grain">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.8"
                  numOctaves="2"
                  seed="11"
                />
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
              <span className="font-hand text-[clamp(30px,6vh,52px)] tracking-widest">
                {profile.photoCaption}
              </span>
              <span className="mx-auto mt-1 block h-px w-16 bg-white/80" />
              <span className="mt-2 block font-hand text-[clamp(20px,3.6vh,32px)] tracking-widest">
                welcome to my portfolio
              </span>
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
                  animation: `sticker-pop 0.75s cubic-bezier(.2,1.3,.4,1) ${st.delay + 2300}ms both`,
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
                  style={{
                    filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.45))",
                  }}
                />
              </div>
            ))}

            {/* taped title label */}
            <div className="absolute left-[clamp(52px,9vw,140px)] top-[5vh] -rotate-3">
              <span
                aria-hidden
                className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-3 bg-[#d9c98a]/80"
              />
              <div className="border border-[#cfc6ae] bg-[#fbf8ef] px-5 py-2 text-center shadow-sm">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7f63]">
                  sketchbook
                </p>
                <p className="font-hand text-3xl leading-none">Vol. 2027</p>
              </div>
            </div>

            {/* corner caps */}
            <span
              aria-hidden
              className="absolute right-0 top-0 h-12 w-12 bg-[#bfa77a] [clip-path:polygon(0_0,100%_0,100%_100%)]"
            />
            <span
              aria-hidden
              className="absolute bottom-0 right-0 h-12 w-12 bg-[#bfa77a] [clip-path:polygon(100%_0,100%_100%,0_100%)]"
            />

            {/* open */}
            <div className="absolute inset-x-0 bottom-[3vh] z-30 flex flex-col items-center gap-1">
              <span className="font-hand text-lg text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">
                tap · scroll · press Enter to open
              </span>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 1: the black leather notebook (on top until it swings open) */}
      {showLeather && (
        <div
          role="dialog"
          aria-label="Sketchbook cover. Double-tap the knot to untie the cord and open the portfolio."
          className="fixed inset-0 z-[52]"
          style={{
            perspective: "2600px",
            pointerEvents: closed ? "auto" : "none",
          }}
        >
          {/* the black leather cover: hinged on the spine, swings open to the left */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              ["--u" as string]: "min(1vh, 1vw)",
              background:
                "linear-gradient(100deg, #070707 0%, #171718 22%, #111112 62%, #09090a 100%)",
              transformOrigin: "0% 50%",
              backfaceVisibility: "hidden",
              transform: leatherUp ? "rotateY(-168deg)" : "rotateY(0deg)",
              transition:
                "transform 1.5s cubic-bezier(.5,0,.2,1), box-shadow 1.5s",
              boxShadow: leatherUp
                ? "30px 0 90px rgba(0,0,0,0.55)"
                : "0 0 0 rgba(0,0,0,0)",
            }}
          >
            {/* leather grain */}
            <svg
              aria-hidden
              className="absolute inset-0 h-full w-full opacity-70 mix-blend-overlay"
            >
              <filter id="cover-leather">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.65"
                  numOctaves="3"
                  seed="5"
                />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#cover-leather)" />
            </svg>
            {/* sheen, edge darkening */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(115deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 35%), radial-gradient(ellipse at 55% 45%, transparent 50%, rgba(0,0,0,0.55) 100%)",
              }}
            />

            {/* spine on the left with red binding thread */}
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 w-[clamp(26px,4.2vw,64px)]"
              style={{
                background:
                  "linear-gradient(90deg, #020202, #131314 75%, rgba(19,19,20,0))",
                boxShadow: "inset -6px 0 10px -6px rgba(0,0,0,0.6)",
              }}
            >
              <span
                className="absolute inset-y-[6%] left-[38%] w-[3px] rounded"
                style={{
                  background:
                    "repeating-linear-gradient(to bottom, #9b2f2f 0 14px, transparent 14px 30px)",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.6)",
                }}
              />
            </div>
            {/* stitched border */}
            <span
              aria-hidden
              className="absolute rounded-[10px] border border-dashed border-[#d8c9a0]/25"
              style={{
                inset:
                  "calc(var(--u) * 2.2) calc(var(--u) * 2.2) calc(var(--u) * 2.2) clamp(40px,5.4vw,80px)",
              }}
            />

            {/* title: ransom-note letters */}
            <h1
              aria-label="Sketch Portfolio"
              className="absolute inset-x-0 flex flex-col items-center"
              style={{
                top: "13%",
                gap: "calc(var(--u) * 2.6)",
                ["--t1" as string]: "min(13vh, 16vw)",
                ["--t2" as string]: "min(8vh, 9.4vw)",
              }}
            >
              {[
                { tiles: ROW1, unit: "var(--t1)", from: 0 },
                { tiles: ROW2, unit: "var(--t2)", from: ROW1.length },
              ].map((row, ri) => (
                <span
                  key={ri}
                  aria-hidden
                  className="flex items-center justify-center"
                  style={{ gap: "calc(var(--u) * 0.45)" }}
                >
                  {row.tiles.map((t, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={t.src}
                      alt=""
                      draggable={false}
                      className="sticker-pop block w-auto"
                      style={{
                        height: `calc(${row.unit} * ${(t.h / 60).toFixed(3)})`,
                        transform: `translateY(calc(${row.unit} * ${t.y * 0.05})) rotate(${t.r}deg)`,
                        boxShadow: "0 4px 8px rgba(0,0,0,0.65)",
                        ["--r" as string]: `${t.r}deg`,
                        animation: `sticker-pop 0.6s cubic-bezier(.2,1.3,.4,1) ${250 + (row.from + i) * 90}ms both`,
                      }}
                    />
                  ))}
                </span>
              ))}
            </h1>

            {/* debossed name */}
            <div className="absolute inset-x-0 bottom-[7%] text-center text-[#d8c9a0]/60">
              <p
                className="font-hand leading-none"
                style={{ fontSize: "calc(var(--u) * 4.4)" }}
              >
                {profile.name}
              </p>
              <span className="mx-auto mt-2 block h-px w-24 bg-[#d8c9a0]/35" />
            </div>

            {/* the wrap cord (drawn and animated on a canvas) */}
            <RopeCanvas untied={untied} nudge={nudge} />

            {/* the knot: double-tap it to untie */}
            <button
              type="button"
              aria-label="Untie the knot to open the portfolio (double-tap)"
              onPointerUp={knotTap}
              className="absolute z-20 cursor-pointer touch-manipulation rounded-full"
              style={{
                left: `${KNOT_X * 100}%`,
                top: `${CORD_Y * 100}%`,
                width: "calc(var(--u) * 16)",
                height: "calc(var(--u) * 16)",
                transform: "translate(-50%, -50%)",
                pointerEvents: closed ? "auto" : "none",
              }}
            >
              {closed && (
                <span
                  className="cord-ping absolute left-1/2 top-1/2 rounded-full border-2 border-[#d8c9a0]/70"
                  style={{
                    width: "calc(var(--u) * 9)",
                    height: "calc(var(--u) * 9)",
                    marginLeft: "calc(var(--u) * -4.5)",
                    marginTop: "calc(var(--u) * -4.5)",
                  }}
                />
              )}
            </button>

            {/* the tip */}
            <div
              aria-hidden
              className="cord-bob pointer-events-none absolute z-30 text-center text-[#e2d3a6] [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]"
              style={{
                left: `${KNOT_X * 100}%`,
                top: `calc(${CORD_Y * 100}% + var(--u) * 19)`,
                transform: "translateX(-50%)",
                width: "max-content",
                maxWidth: "80vw",
              }}
            >
              <p
                className="font-hand leading-none"
                style={{ fontSize: "calc(var(--u) * 4.4)" }}
              >
                {nudge > 0
                  ? "twice, quickly!"
                  : "double-tap the knot to untie ↑"}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.25em] text-[#d8c9a0]/55">
                or press enter
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const UNTIE_SECONDS = UNTIE_MS / 1000;

/**
 * A leather cord drawn on a canvas. Untying: the knot loosens and falls apart, then
 * the cord slides through along its own path, lifting and whipping as it's pulled
 * off to the right. Tying again plays the same thing backwards.
 */
function RopeCanvas({ untied, nudge }: { untied: boolean; nudge: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = useRef({
    t: untied ? 1 : 0,
    target: untied ? 1 : 0,
    wob: 0,
    vel: 0,
    raf: 0,
    last: 0,
  });

  const draw = useCallback(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const u = Math.min(w, h) / 100;
    const { t, wob } = s.current;
    const k = smooth(0, 0.3, t); // knot looseness
    const q = Math.pow(smooth(0.22, 1, t), 1.35); // how far the cord has slid
    const y0 = h * CORD_Y;
    const kx = w * KNOT_X;

    const yAt = (x: number) => {
      const sag = 0.9 * u * Math.sin((x / w) * 6 + 0.6);
      const slack =
        k * (1 - q) * 1.6 * u * Math.exp(-(((x - kx) / (9 * u)) ** 2));
      const lift = q * smooth(0.5 * w, 1.3 * w, x) * 22 * u;
      const whip =
        Math.sin((x / w) * 13 - q * 17) *
        1.5 *
        u *
        Math.sin(Math.PI * Math.min(1, q)) *
        (x / w);
      return y0 + sag + slack - lift + whip;
    };

    const x0 = -0.06 * w;
    const len = 1.12 * w;
    const slide = q * 1.34 * w;
    const N = 90;
    const pts: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const x = x0 + (i / N) * len + slide;
      pts.push([x, yAt(x)]);
    }
    const trace = (dy: number) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1] + dy);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2 + dy;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1] + dy, mx, my);
      }
      ctx.lineTo(pts[N][0], pts[N][1] + dy);
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // cast shadow, body, highlight
    trace(0.9 * u);
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 1.7 * u;
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 1.4 * u;
    ctx.stroke();
    ctx.shadowBlur = 0;
    trace(0);
    ctx.strokeStyle = "#4a2f1d";
    ctx.lineWidth = 1.5 * u;
    ctx.stroke();
    trace(-0.3 * u);
    ctx.strokeStyle = "rgba(214,160,112,0.55)";
    ctx.lineWidth = 0.45 * u;
    ctx.stroke();

    // the knot: two loops, a wrap and two tails
    const kOpacity = 1 - smooth(0.55, 1, k);
    if (kOpacity > 0.01) {
      ctx.save();
      ctx.globalAlpha = kOpacity;
      ctx.translate(kx, yAt(kx));
      ctx.rotate(wob);
      const sc = 1 + 0.25 * k;
      ctx.scale(sc, sc);
      const lace = (a: string, b: string, wd: number, draw2: () => void) => {
        ctx.lineWidth = wd * u;
        ctx.strokeStyle = a;
        draw2();
        ctx.stroke();
        ctx.lineWidth = wd * 0.3 * u;
        ctx.strokeStyle = b;
        ctx.translate(0, -0.25 * u);
        draw2();
        ctx.stroke();
        ctx.translate(0, 0.25 * u);
      };
      const tailLen = (1 - 0.5 * k) * u;
      // tails
      lace("#3b2415", "rgba(214,160,112,0.5)", 1.5, () => {
        ctx.beginPath();
        ctx.moveTo(1 * u, 0);
        ctx.bezierCurveTo(
          5 * u,
          6 * tailLen,
          3 * u,
          12 * tailLen,
          7 * u,
          18 * tailLen,
        );
      });
      lace("#3b2415", "rgba(214,160,112,0.5)", 1.5, () => {
        ctx.beginPath();
        ctx.moveTo(1 * u, -1 * u);
        ctx.bezierCurveTo(
          1 * u,
          -8 * tailLen,
          4 * u,
          -14 * tailLen,
          2 * u,
          -20 * tailLen,
        );
      });
      // loops (open up as the knot loosens)
      for (const side of [-1, 1]) {
        lace("#3b2415", "rgba(214,160,112,0.5)", 1.5, () => {
          ctx.beginPath();
          ctx.ellipse(
            side * 4.6 * u * (1 + 0.5 * k),
            0.2 * u,
            4.8 * u * (1 + 0.3 * k),
            2.5 * u,
            side * (0.45 + 0.7 * k),
            0,
            Math.PI * 2,
          );
        });
      }
      // the wrap in the middle
      ctx.fillStyle = "#2a190f";
      ctx.strokeStyle = "rgba(0,0,0,0.6)";
      ctx.lineWidth = 0.2 * u;
      ctx.beginPath();
      ctx.roundRect(
        -2.2 * u * (1 - k),
        -2.6 * u * (1 - k),
        4.4 * u * (1 - k),
        5.2 * u * (1 - k),
        1.2 * u,
      );
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }, []);

  // animate towards the target (also backwards, to tie the cord again)
  useEffect(() => {
    const st = s.current;
    st.target = untied ? 1 : 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - (st.last || now)) / 1000);
      st.last = now;
      if (st.t !== st.target) {
        const dir = Math.sign(st.target - st.t);
        st.t = Math.min(1, Math.max(0, st.t + (dir * dt) / UNTIE_SECONDS));
        if (Math.abs(st.t - st.target) < 1e-3) st.t = st.target;
      }
      st.vel += (-60 * st.wob - 5 * st.vel) * dt; // spring: the knot wobbles after a single tap
      st.wob += st.vel * dt;
      draw();
      if (
        st.t !== st.target ||
        Math.abs(st.wob) > 0.002 ||
        Math.abs(st.vel) > 0.01
      )
        st.raf = requestAnimationFrame(step);
      else st.last = 0;
    };
    cancelAnimationFrame(st.raf);
    st.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(st.raf);
  }, [untied, nudge, draw]);

  // a single tap gives the knot a nudge
  useEffect(() => {
    if (nudge > 0) s.current.vel += 2.6;
  }, [nudge]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    return () => ro.disconnect();
  }, [draw]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
