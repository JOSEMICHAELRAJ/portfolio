"use client";

import { useEffect, useState } from "react";
import { profile, now, playlist, designs } from "@/content/portfolio";
import { Reveal, RoughBox, Note } from "./sketch";

const isTodo = (s: string) => s.startsWith("TODO");

/** "Currently" sticky note. */
export function CurrentlyNote() {
  const rows: [string, string][] = [
    ["Learning", now.learning],
    ["Building", now.building],
    ["On repeat", now.listening],
  ];
  return (
    <div
      className="max-w-sm bg-[#ffe98a] p-5 font-hand text-2xl text-[#2b2616] shadow-lg"
      style={{ transform: "rotate(-1.5deg)" }}
    >
      <p className="mb-1 text-3xl">Currently…</p>
      {rows.map(([k, v]) => (
        <p key={k} className="leading-snug">
          <span className="font-bold">{k}:</span> {isTodo(v) ? "✏️ (add yours in content/portfolio.ts)" : v}
        </p>
      ))}
    </div>
  );
}

/** Playlist widget. */
export function Playlist() {
  return (
    <RoughBox className="p-5" seed={51}>
      <Note>on repeat 🎧</Note>
      {playlist.length === 0 ? (
        <p className="mt-2 text-pencil">Playlist coming soon. Add tracks in content/portfolio.ts.</p>
      ) : (
        <ol className="mt-2 space-y-1.5">
          {playlist.map((t, i) => (
            <li key={t.title} className="flex gap-3">
              <span className="font-mono text-pencil">{String(i + 1).padStart(2, "0")}</span>
              {t.url ? (
                <a href={t.url} target="_blank" rel="noreferrer" className="hover:text-accent">
                  {t.title} <span className="text-pencil">· {t.artist}</span>
                </a>
              ) : (
                <span>
                  {t.title} <span className="text-pencil">· {t.artist}</span>
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </RoughBox>
  );
}

/** Design gallery: polaroids taped to the page. */
export function DesignGallery() {
  const items = designs.length ? designs : [0, 1, 2].map(() => ({ src: "", caption: "your design here" }));
  return (
    <ul className="mt-2 flex flex-wrap gap-6">
      {items.map((d, i) => (
        <li
          key={i}
          className="relative w-52 bg-white p-2 pb-8 text-[#2b2616] shadow-lg"
          style={{ transform: `rotate(${[-3, 2, -1.5, 3][i % 4]}deg)` }}
        >
          <span
            aria-hidden
            className="absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 rotate-2 bg-[#f3e3a0]/80"
          />
          {d.src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.src} alt={d.caption} className="aspect-square w-full object-cover" />
          ) : (
            <div className="grid aspect-square place-items-center bg-[#efe5cf] text-center font-hand text-xl text-[#6b665d]">
              {d.caption} ✏️
            </div>
          )}
          <p className="mt-2 text-center font-hand text-xl">{d.caption}</p>
        </li>
      ))}
    </ul>
  );
}

type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null; pushed_at: string };

/** Recently pushed repos from the public GitHub API. */
export function GitHubActivity() {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://api.github.com/users/${profile.githubUser}/repos?sort=pushed&per_page=5`, {
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Repo[]) => setRepos(d))
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, []);

  return (
    <RoughBox className="p-5" seed={52}>
      <Note>latest from GitHub</Note>
      {failed && <p className="mt-2 text-pencil">Couldn&apos;t load activity right now.</p>}
      {!repos && !failed && <p className="mt-2 text-pencil">Loading…</p>}
      {repos && repos.length === 0 && <p className="mt-2 text-pencil">No public repositories yet.</p>}
      {repos && (
        <ul className="mt-2 space-y-2">
          {repos.map((r) => (
            <li key={r.id}>
              <a href={r.html_url} target="_blank" rel="noreferrer" className="font-semibold hover:text-accent">
                {r.name} ↗
              </a>
              <span className="ml-2 font-mono text-xs text-pencil">
                {r.language ?? "-"} · pushed {new Date(r.pushed_at).toLocaleDateString()}
              </span>
              {r.description && <p className="text-sm text-pencil">{r.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </RoughBox>
  );
}

/** Resume "contact sheet": inline preview, loaded only on request. */
export function ResumePreview() {
  const [open, setOpen] = useState(false);
  return (
    <Reveal>
      <Note>the contact sheet</Note>
      <div className="mt-2 flex flex-wrap gap-3">
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-full border-2 border-ink px-5 py-2 font-semibold transition hover:scale-105"
        >
          {open ? "Hide resume preview" : "Preview resume"}
        </button>
        <a
          href={profile.resume}
          download
          className="rounded-full border-2 border-ink bg-accent px-5 py-2 font-semibold text-paper transition hover:scale-105"
        >
          Download PDF
        </a>
      </div>
      {open && (
        <iframe
          src={`${profile.resume}#view=FitH`}
          title="Resume preview"
          className="mt-4 h-[70vh] w-full rounded border-2 border-ink bg-white"
        />
      )}
    </Reveal>
  );
}
