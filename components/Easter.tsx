"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";

/** Type "sketch" or press H anywhere (outside inputs) for a surprise. */
export default function Easter() {
  const [ball, setBall] = useState(0);
  const [toast, setToast] = useState("");
  const buf = useRef("");

  useEffect(() => {
    console.log(
      "%c👋 Hey dev! Press W to say hi, Ctrl+K for the command palette, or type “sketch”.",
      "font: 16px cursive; color: #ea6a1f",
    );

    const fire = (msg: string) => {
      setBall((n) => n + 1);
      setToast(msg);
      play("pop");
      window.setTimeout(() => setToast(""), 2600);
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]") || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === "h") return fire("⚽ GOAL! Thanks for finding the easter egg.");
      buf.current = (buf.current + e.key.toLowerCase()).slice(-6);
      if (buf.current === "sketch") {
        buf.current = "";
        fire("✏️ You typed the magic word. Nice.");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {ball > 0 && (
        <span
          key={ball}
          aria-hidden
          className="pointer-events-none fixed bottom-10 left-0 z-[70] text-5xl"
          style={{ animation: "kick 2.2s cubic-bezier(.3,.6,.4,1) forwards" }}
        >
          ⚽
        </span>
      )}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full border-2 border-ink bg-paper px-5 py-2 font-hand text-xl shadow-lg"
        >
          {toast}
        </div>
      )}
    </>
  );
}
