"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { deckActive, freshGesture, markDeckActivity } from "@/lib/deck";
import { play } from "@/lib/sound";

export type DeckPage = { id: string; label: string; node: ReactNode };

const TURN_MS = 2600; // keep in sync with .deck-page in globals.css
const STAGGER_MS = 110; // when jumping several pages, they turn one after another

/**
 * The portfolio as a stack of full-screen pages. Turning a page flips it UP from its top edge
 * (like the photo cover); turning back flips it down again. Long pages scroll inside themselves,
 * and only turn once you push past their end. In Express view it is a normal scrolling document.
 */
export default function Deck({
  pages,
  enabled,
}: {
  pages: DeckPage[];
  enabled: boolean;
}) {
  const N = pages.length;
  const idsKey = pages.map((p) => p.id).join(",");
  const ids = useMemo(() => idsKey.split(","), [idsKey]);

  const [index, setIndex] = useState(0);
  const [delays, setDelays] = useState<number[]>(() => Array(N).fill(0));
  const [instant, setInstant] = useState(false);
  const idx = useRef(0);
  const lock = useRef(0);
  const els = useRef<(HTMLDivElement | null)[]>([]);

  const goTo = useCallback(
    (target: number, instantly = false) => {
      const from = idx.current;
      if (target === from || target < 0 || target >= ids.length) return;
      const d: number[] = Array(ids.length).fill(0);
      if (!instantly) {
        if (target > from)
          for (let i = from; i < target; i++) d[i] = (i - from) * STAGGER_MS;
        else
          for (let i = target; i < from; i++)
            d[i] = (from - 1 - i) * STAGGER_MS;
      }
      idx.current = target;
      setDelays(d);
      setIndex(target);
      setInstant(instantly);
      lock.current =
        performance.now() + TURN_MS + Math.abs(target - from) * STAGGER_MS;
      markDeckActivity();
      if (!instantly) play("page");
      const el = els.current[target];
      if (el) el.scrollTop = 0;
      history.replaceState(
        null,
        "",
        target === 0 ? location.pathname + location.search : `#${ids[target]}`,
      );
    },
    [ids],
  );
  const goToId = useCallback(
    (id: string) => goTo(ids.indexOf(id)),
    [goTo, ids],
  );

  // snap back to normal transitions after an instant jump
  useEffect(() => {
    if (!instant) return;
    const t = window.setTimeout(() => setInstant(false), 120);
    return () => window.clearTimeout(t);
  }, [instant]);

  // tell reveal-on-scroll blocks that a page has come into view
  useEffect(() => {
    const t = window.setTimeout(
      () => window.dispatchEvent(new Event("deck:turned")),
      450,
    );
    return () => window.clearTimeout(t);
  }, [index]);

  useEffect(() => {
    if (!enabled) return;
    const cur = () => els.current[idx.current];
    const edges = () => {
      const el = cur();
      if (!el) return { top: true, bottom: true };
      return {
        top: el.scrollTop <= 0,
        bottom: el.scrollTop + el.clientHeight >= el.scrollHeight - 2,
      };
    };
    const locked = () => performance.now() < lock.current;
    const typing = (t: EventTarget | null) =>
      !!(t as HTMLElement | null)?.closest?.(
        "input, textarea, select, [contenteditable]",
      );

    const onGoto = (e: Event) => goToId((e as CustomEvent<string>).detail);
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return;
      const a = (e.target as HTMLElement).closest?.(
        "a[href^='#']",
      ) as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!ids.includes(id)) return;
      e.preventDefault();
      goToId(id);
    };
    const onHash = () => {
      const id = location.hash.slice(1);
      if (ids.includes(id)) goToId(id);
    };
    // pushing past the end of a page turns it: either a fresh gesture at the edge, or enough
    // continued scrolling past the edge (trackpads / free-spinning wheels never pause)
    let acc = 0;
    let accAt = 0;
    let spent = false; // this scroll already turned a page; wait for a pause before the next
    const onWheel = (e: WheelEvent) => {
      const fresh = freshGesture(e);
      if (fresh) spent = false;
      if (!deckActive() || Math.abs(e.deltaY) < 1) return;
      const { top, bottom } = edges();
      const dir = e.deltaY > 0 ? 1 : -1;
      const atEdge = dir > 0 ? bottom : top && idx.current > 0;
      const now = performance.now();
      if (!atEdge) {
        acc = 0;
        return;
      }
      if (now - accAt > 500 || Math.sign(acc) !== dir) acc = 0;
      accAt = now;
      acc += e.deltaY;
      if (locked() || spent) return;
      if ((fresh && Math.abs(e.deltaY) >= 10) || Math.abs(acc) >= 140) {
        acc = 0;
        spent = true;
        goTo(idx.current + dir);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (
        !deckActive() ||
        locked() ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        typing(e.target)
      )
        return;
      const { top, bottom } = edges();
      const onButton = !!(e.target as HTMLElement).closest?.("button, a");
      if (
        e.key === "ArrowRight" ||
        (["ArrowDown", "PageDown"].includes(e.key) && bottom && !e.repeat) ||
        (e.key === " " && bottom && !onButton && !e.repeat)
      ) {
        e.preventDefault();
        goTo(idx.current + 1);
      } else if (
        e.key === "ArrowLeft" ||
        (["ArrowUp", "PageUp"].includes(e.key) &&
          top &&
          idx.current > 0 &&
          !e.repeat)
      ) {
        e.preventDefault();
        goTo(idx.current - 1);
      }
    };
    let y0 = 0;
    let top0 = false;
    let bottom0 = false;
    const onTouchStart = (e: TouchEvent) => {
      y0 = e.touches[0].clientY;
      ({ top: top0, bottom: bottom0 } = edges());
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!deckActive() || locked()) return;
      const dy = y0 - e.changedTouches[0].clientY;
      if (dy > 60 && bottom0) goTo(idx.current + 1);
      else if (dy < -60 && top0 && idx.current > 0) goTo(idx.current - 1);
    };
    const onScroll = (e: Event) => {
      if ((e.target as HTMLElement)?.hasAttribute?.("data-deck-page"))
        markDeckActivity();
    };

    window.addEventListener("deck:goto", onGoto);
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("scroll", onScroll, true);
    // arriving with a #hash (e.g. "← All projects" from a case study) opens that page straight away
    const raf = requestAnimationFrame(() => {
      const id = location.hash.slice(1);
      if (ids.includes(id)) goTo(ids.indexOf(id), true);
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("deck:goto", onGoto);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [enabled, ids, goTo, goToId]);

  // Express view: a plain scrolling document
  if (!enabled) {
    return (
      <main className="mx-auto max-w-5xl px-5">
        {pages.map((p) => (
          <div key={p.id} id={p.id} className="scroll-mt-20 py-10">
            {p.node}
          </div>
        ))}
      </main>
    );
  }

  return (
    <>
      <main className={`deck ${instant ? "deck-instant" : ""}`}>
        {pages.map((p, i) => (
          <div
            key={p.id}
            id={p.id}
            ref={(el) => {
              els.current[i] = el;
            }}
            data-deck-page=""
            data-index={i}
            data-current={i === index}
            inert={i !== index}
            className={`deck-page ${i < index ? "flipped" : ""}`}
            style={{ ["--d" as string]: `${delays[i] ?? 0}ms`, zIndex: N - i }}
          >
            <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-5 pb-24 pt-28 sm:pt-20">
              {p.node}
            </div>
          </div>
        ))}
      </main>

      {/* page counter */}
      <nav
        aria-label="Pages"
        className="fixed bottom-3 left-1/2 z-[45] flex -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-paper/90 px-3 py-1 font-hand text-lg shadow backdrop-blur"
      >
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous page"
          className="px-1 text-pencil hover:text-accent disabled:opacity-30"
        >
          ‹
        </button>
        <span className="flex items-center gap-1.5">
          {pages.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to ${p.label}`}
              aria-current={i === index}
              title={p.label}
              className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-accent" : "w-2 bg-pencil/40 hover:bg-pencil"}`}
            />
          ))}
        </span>
        <span className="min-w-[4.5rem] text-center text-pencil">
          {pages[index]?.label}
        </span>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={index === N - 1}
          aria-label="Next page"
          className="px-1 text-pencil hover:text-accent disabled:opacity-30"
        >
          ›
        </button>
      </nav>
    </>
  );
}
