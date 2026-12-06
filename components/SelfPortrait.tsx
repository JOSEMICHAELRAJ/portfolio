"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { profile } from "@/content/portfolio";

const KEY = "jmr-self-portrait";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};
const readSaved = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
// Controls are for the owner: always in dev, or on the live site by opening it with ?edit
const readEditable = () => process.env.NODE_ENV !== "production" || new URLSearchParams(location.search).has("edit");

/** Shrink to ~900px JPEG so it fits in localStorage. */
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

export default function SelfPortrait() {
  const saved = useSyncExternalStore(subscribe, readSaved, () => "");
  const editable = useSyncExternalStore(subscribe, readEditable, () => false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const src = profile.selfPortrait || saved;

  const pick = async (f?: File) => {
    if (!f) return;
    try {
      localStorage.setItem(KEY, await shrink(f));
      setErr("");
      listeners.forEach((l) => l());
    } catch {
      setErr("Couldn't save that image. Try a smaller JPG or PNG.");
    }
  };
  const clear = () => {
    localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
  };

  return (
    <figure className="relative mx-auto w-full max-w-[300px] -rotate-2 md:max-w-sm bg-white p-3 pb-4 text-[#2b2616] shadow-lg">
      <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-[#d9c98a]/80 shadow-sm" />
      <div className="relative aspect-[4/5] overflow-hidden bg-[#efe5cf]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={`Hand-drawn self-portrait of ${profile.name}`} className="h-full w-full object-cover object-[42%_50%]" />
        ) : (
          <div className="grid h-full place-items-center p-4 text-center font-hand text-2xl text-[#6b665d]">
            {editable ? (
              <button type="button" onClick={() => input.current?.click()} className="hover:text-[#ea6a1f]">
                ＋ add my self-portrait
                <span className="mt-1 block font-sans text-sm">pick your drawing</span>
              </button>
            ) : (
              <span>self-portrait in progress ✏️</span>
            )}
          </div>
        )}
      </div>
      <figcaption className="mt-2 text-center font-hand text-xl">self-portrait · pencil on paper</figcaption>
      {editable && (
        <>
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          {src && !profile.selfPortrait && (
            <div className="mt-1 flex justify-center gap-3 text-xs">
              <button type="button" onClick={() => input.current?.click()} className="underline hover:text-[#ea6a1f]">replace</button>
              <button type="button" onClick={clear} className="underline hover:text-red-600">remove</button>
            </div>
          )}
          {err && <p className="mt-1 text-center text-xs text-red-600">{err}</p>}
        </>
      )}
    </figure>
  );
}
