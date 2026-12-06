"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Saved = { id: string; blob: Blob; caption: string; t: number };
type View = Saved & { url: string };
type Item = { id: string; src: string; caption: string; own: boolean };

/* ---- tiny IndexedDB store: photos stay in this browser, no upload anywhere ---- */
const DB = "jmr-sketchbook";
const STORE = "items";
const db = () =>
  new Promise<IDBDatabase>((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
const tx = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) => {
  const d = await db();
  return new Promise<T>((res, rej) => {
    const r = fn(d.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
};

/** Shrink big phone photos so they fit comfortably in the browser's storage. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/jpeg", 0.88));
}

export default function SketchGallery({ initial }: { initial: { src: string; caption: string }[] }) {
  const [saved, setSaved] = useState<View[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    tx<Saved[]>("readonly", (s) => s.getAll() as IDBRequest<Saved[]>)
      .then((all) => live && setSaved(all.sort((a, b) => a.t - b.t).map((r) => ({ ...r, url: URL.createObjectURL(r.blob) }))))
      .catch(() => live && setMsg("Your browser blocks local storage, so sketches can't be saved here."));
    return () => {
      live = false;
    };
  }, []);

  const add = useCallback(async (files: FileList | File[]) => {
    const imgs = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!imgs.length) return setMsg("Pick an image file (JPG, PNG, WebP).");
    setBusy(true);
    setMsg("");
    const made: View[] = [];
    for (const f of imgs) {
      try {
        const rec: Saved = { id: crypto.randomUUID(), blob: await shrink(f), caption: f.name.replace(/\.[^.]+$/, ""), t: Date.now() + made.length };
        await tx("readwrite", (s) => s.put(rec));
        made.push({ ...rec, url: URL.createObjectURL(rec.blob) });
      } catch {
        setMsg(`Couldn't read "${f.name}". Try a JPG or PNG.`);
      }
    }
    setSaved((p) => [...p, ...made]);
    setBusy(false);
  }, []);

  const rename = (id: string, caption: string) => {
    setSaved((p) => p.map((s) => (s.id === id ? { ...s, caption } : s)));
    const s = saved.find((x) => x.id === id);
    if (s) tx("readwrite", (st) => st.put({ id: s.id, blob: s.blob, caption, t: s.t })).catch(() => {});
  };
  const remove = (id: string) => {
    const gone = saved.find((s) => s.id === id);
    if (gone) URL.revokeObjectURL(gone.url);
    setSaved((p) => p.filter((s) => s.id !== id));
    tx("readwrite", (st) => st.delete(id)).catch(() => {});
  };

  const items: Item[] = [
    ...initial.map((s, i) => ({ id: `c${i}`, src: s.src, caption: s.caption, own: false })),
    ...saved.map((s) => ({ id: s.id, src: s.url, caption: s.caption, own: true })),
  ];

  return (
    <>
      <ul className="mt-10 grid gap-8 sm:grid-cols-2">
        {items.map((s, i) => (
          <li
            key={s.id}
            className="group relative bg-white p-2 pb-3 text-[#2b2616] shadow-lg"
            style={{ transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.caption} className="aspect-[4/3] w-full object-cover" />
            {s.own ? (
              <>
                <input
                  value={s.caption}
                  onChange={(e) => rename(s.id, e.target.value)}
                  aria-label="Caption"
                  maxLength={60}
                  className="mt-2 w-full bg-transparent text-center font-hand text-xl outline-none focus:bg-[#efe5cf]"
                />
                <button
                  type="button"
                  onClick={() => remove(s.id)}
                  aria-label={`Remove ${s.caption}`}
                  className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-[#2b2616] text-sm text-white opacity-100 shadow transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"
                >
                  ×
                </button>
              </>
            ) : (
              <p className="mt-2 text-center font-hand text-xl">{s.caption}</p>
            )}
          </li>
        ))}

        {/* add a sketch: click, or drop files here */}
        <li>
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              add(e.dataTransfer.files);
            }}
            className={`grid aspect-[4/3] w-full place-items-center rounded border-2 border-dashed p-4 text-center font-hand text-2xl text-pencil transition hover:border-accent hover:text-accent ${
              over ? "border-accent bg-accent/10 text-accent" : "border-line"
            }`}
          >
            <span>
              {busy ? "adding…" : "＋ add a sketch"}
              <span className="mt-1 block font-sans text-sm">click, or drop photos here</span>
            </span>
          </button>
          <input
            ref={input}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files) add(e.target.files);
              e.target.value = "";
            }}
          />
        </li>
      </ul>
      {msg && <p className="mt-4 text-sm text-red-500">{msg}</p>}
      <p className="mt-8 text-sm text-pencil">
        Sketches you add are saved in this browser only. To show them to everyone, add the files to the{" "}
        <code className="font-mono">sketches</code> list in <code className="font-mono">content/portfolio.ts</code>.
      </p>
    </>
  );
}
