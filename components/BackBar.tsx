"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { profile } from "@/content/portfolio";

/** Slim header for sub-pages (case studies, secret sketches). */
export default function BackBar() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const dark = mounted && resolvedTheme === "dark";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3 text-sm">
        <Link href="/" className="font-hand text-2xl text-accent">
          ← JMR<span className="text-ink">.sketch</span>
        </Link>
        <div className="flex gap-2">
          <a href={profile.resume} className="rounded-full border border-line px-3 py-1 text-pencil hover:text-ink">
            Resume
          </a>
          <button
            onClick={() => setTheme(dark ? "light" : "dark")}
            className="rounded-full border border-line px-3 py-1 text-pencil hover:text-ink"
          >
            {dark ? "☀ Sketchbook" : "☾ Blueprint"}
          </button>
        </div>
      </div>
    </header>
  );
}
