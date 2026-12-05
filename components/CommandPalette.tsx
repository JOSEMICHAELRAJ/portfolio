"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { nav, projects, profile } from "@/content/portfolio";

type Cmd = { label: string; hint: string; run: () => void };

export default function CommandPalette({
  open,
  setOpen,
  actions,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  actions: { toggleTheme: () => void; toggleExpress: () => void; toggleSound: () => void; openWave: () => void };
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  // Ctrl/Cmd+K toggles the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const cmds = useMemo<Cmd[]>(() => {
    const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    return [
      ...nav.map((n) => ({ label: `Go to ${n.label}`, hint: "section", run: go(n.id) })),
      { label: "Go to Draw on the canvas", hint: "section", run: go("canvas") },
      ...projects.map((p) => ({
        label: `Open case study: ${p.short}`,
        hint: "project",
        run: () => router.push(`/projects/${p.slug}`),
      })),
      { label: "Say hi in sign (webcam wave)", hint: "feature", run: actions.openWave },
      { label: "Toggle Sketchbook / Blueprint mode", hint: "theme", run: actions.toggleTheme },
      { label: "Toggle Express view", hint: "view", run: actions.toggleExpress },
      { label: "Toggle sound effects", hint: "sound", run: actions.toggleSound },
      { label: "Download resume", hint: "action", run: () => window.open(profile.resume, "_blank") },
      { label: "Send an email", hint: "action", run: () => (location.href = `mailto:${profile.email}`) },
      { label: "Open GitHub", hint: "link", run: () => window.open(profile.github, "_blank") },
      { label: "Open LinkedIn", hint: "link", run: () => window.open(profile.linkedin, "_blank") },
    ];
  }, [router, actions]);

  const shown = cmds.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
  const active = Math.min(idx, Math.max(shown.length - 1, 0));

  if (!open) return null;

  const run = (c?: Cmd) => {
    if (!c) return;
    setOpen(false);
    setQ("");
    c.run();
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-start bg-black/40 px-4 pt-[15vh]"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal
      aria-label="Command palette"
    >
      <div
        className="mx-auto w-full max-w-lg overflow-hidden rounded-lg border-2 border-ink bg-paper shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx(Math.min(active + 1, shown.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx(Math.max(active - 1, 0));
            } else if (e.key === "Enter") run(shown[active]);
          }}
          placeholder="Type a command…  (Esc to close)"
          className="w-full border-b border-line bg-transparent px-4 py-3 text-lg outline-none placeholder:text-pencil"
        />
        <ul className="max-h-80 overflow-y-auto p-1">
          {shown.length === 0 && <li className="px-3 py-4 text-pencil">No matches.</li>}
          {shown.map((c, i) => (
            <li key={c.label}>
              <button
                onClick={() => run(c)}
                onMouseEnter={() => setIdx(i)}
                className={`flex w-full items-center justify-between rounded px-3 py-2 text-left ${
                  i === active ? "bg-accent text-paper" : ""
                }`}
              >
                <span>{c.label}</span>
                <span className="font-mono text-xs opacity-70">{c.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
