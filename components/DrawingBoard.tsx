"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { play } from "@/lib/sound";

const KEY = "guest-sketches";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const read = () => localStorage.getItem(KEY) ?? "[]";
const readServer = () => "[]";

function save(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(-12)));
  } catch {
    /* storage full: ignore */
  }
  listeners.forEach((l) => l());
}

const COLORS = ["#1f1d1a", "#ea6a1f", "#2563eb", "#16a34a", "#db2777"];
const W = 640;
const H = 360;

/** A real drawing board: sketch on the easel, then pin it to the guest gallery. */
export default function DrawingBoard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const history = useRef<ImageData[]>([]);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(4);
  const [hasInk, setHasInk] = useState(false);

  const raw = useSyncExternalStore(subscribe, read, readServer);
  const gallery = useMemo<string[]>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }, [raw]);

  const paintBackground = () => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#fbf7ec";
    ctx.fillRect(0, 0, W, H);
  };

  useEffect(paintBackground, []);

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const down = (e: React.PointerEvent) => {
    const c = ref.current!;
    c.setPointerCapture(e.pointerId);
    history.current.push(c.getContext("2d")!.getImageData(0, 0, W, H));
    if (history.current.length > 20) history.current.shift();
    drawing.current = true;
    last.current = pos(e);
    play("scratch");
  };

  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const ctx = ref.current!.getContext("2d")!;
    const p = pos(e);
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
    setHasInk(true);
  };

  const up = () => {
    drawing.current = false;
    last.current = null;
  };

  const undo = () => {
    const prev = history.current.pop();
    if (prev) ref.current!.getContext("2d")!.putImageData(prev, 0, 0);
    if (!history.current.length) setHasInk(false);
  };

  const clear = () => {
    history.current = [];
    paintBackground();
    setHasInk(false);
  };

  const pin = () => {
    if (!hasInk) return;
    play("page");
    save([...gallery, ref.current!.toDataURL("image/jpeg", 0.6)]);
    clear();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="flex items-center gap-1.5" role="group" aria-label="Pen colour">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              aria-label={`Colour ${c}`}
              aria-pressed={color === c}
              className="h-6 w-6 rounded-full border-2 transition hover:scale-110"
              style={{ background: c, borderColor: color === c ? "var(--ink)" : "transparent" }}
            />
          ))}
        </div>
        <label className="flex items-center gap-2 text-pencil">
          Pen
          <input
            type="range"
            min={2}
            max={14}
            value={size}
            onChange={(e) => setSize(+e.target.value)}
            className="accent-[var(--accent)]"
          />
        </label>
        <button onClick={undo} className="rounded-full border border-line px-3 py-1 text-pencil hover:text-ink">
          Undo
        </button>
        <button onClick={clear} className="rounded-full border border-line px-3 py-1 text-pencil hover:text-ink">
          Clear
        </button>
        <button
          onClick={pin}
          disabled={!hasInk}
          className="rounded-full border-2 border-ink bg-accent px-4 py-1 font-semibold text-paper transition enabled:hover:scale-105 disabled:opacity-40"
        >
          Leave my mark
        </button>
      </div>

      <canvas
        ref={ref}
        width={W}
        height={H}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label="Drawing canvas"
        className="mt-3 w-full max-w-[640px] touch-none cursor-crosshair rounded border-2 border-ink shadow-[4px_4px_0_var(--line)]"
        style={{ aspectRatio: `${W} / ${H}` }}
      />

      <p className="mt-6 font-hand text-xl text-accent">
        guest gallery <span className="text-pencil">(saved only in your browser)</span>
      </p>
      {gallery.length === 0 ? (
        <p className="mt-1 text-pencil">Nothing pinned yet. Be the first to leave a mark.</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-4">
          {gallery.map((src, i) => (
            <li
              key={i}
              className="bg-white p-1.5 pb-5 shadow-md"
              style={{ transform: `rotate(${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Guest sketch ${i + 1}`} className="h-24 w-auto" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
