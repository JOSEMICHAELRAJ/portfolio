"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { WaveDetector, HAND_BONES } from "@/lib/wave";
import { play } from "@/lib/sound";
import { goToPage } from "@/lib/deck";

type Phase = "ask" | "loading" | "live" | "error";

const GESTURE_HELP: [string, string][] = [
  ["👋 Wave", "I wave back"],
  ["👍 Thumbs up", "a little thank-you"],
  ["✌️ Victory", "switch theme"],
  ["☝️ Point up", "back to top"],
  ["🤟 I-love-you", "secret sketch page"],
  ["✊ Fist", "camera off"],
];

/**
 * Hidden feature: wave at your webcam and the site waves back.
 * Everything runs in the browser (MediaPipe); nothing is recorded or uploaded.
 */
export default function SayHi({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const video = useRef<HTMLVideoElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);
  const cooldown = useRef(0);
  const themeRef = useRef(resolvedTheme);
  const [phase, setPhase] = useState<Phase>("ask");
  const [waving, setWaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    themeRef.current = resolvedTheme;
  }, [resolvedTheme]);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }, []);

  const close = useCallback(() => {
    stop();
    setPhase("ask");
    setWaving(false);
    setMessage("");
    onClose();
  }, [stop, onClose]);

  // Camera must stop when the tab is hidden or the component unmounts.
  useEffect(() => {
    const hide = () => document.hidden && stop();
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, close]);

  const wave = useCallback(() => {
    setWaving(true);
    setMessage(
      "Hey! 👋 You just used the same kind of tech behind my Sign Language Emergency Communicator.",
    );
    play("pop");
    window.setTimeout(() => setWaving(false), 3500);
  }, []);

  const start = async () => {
    setPhase("loading");
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      stream.current = media;
      const el = video.current!;
      el.srcObject = media;
      await el.play();

      // MediaPipe prints harmless "INFO: ..." lines through console.error, which the Next dev
      // overlay shows as errors. Drop just those.
      if (!(console.error as { __mp?: boolean }).__mp) {
        const orig = console.error;
        const filtered = (...a: unknown[]) => {
          if (typeof a[0] === "string" && a[0].startsWith("INFO:")) return;
          orig.apply(console, a);
        };
        (filtered as { __mp?: boolean }).__mp = true;
        console.error = filtered;
      }
      const { FilesetResolver, GestureRecognizer } =
        await import("@mediapipe/tasks-vision");
      const fileset = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      const recognizer = await GestureRecognizer.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: "/mediapipe/gesture_recognizer.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
      });
      setPhase("live");

      const detector = new WaveDetector();
      let lastVideoTime = -1;

      const loop = () => {
        raf.current = requestAnimationFrame(loop);
        if (el.readyState < 2 || el.currentTime === lastVideoTime) return;
        lastVideoTime = el.currentTime;
        const now = performance.now();
        const res = recognizer.recognizeForVideo(el, now);

        const cv = overlay.current;
        const ctx = cv?.getContext("2d");
        if (cv && ctx) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          const lm = res.landmarks[0];
          if (lm) {
            ctx.strokeStyle = "#ea6a1f";
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath();
            for (const [a, b] of HAND_BONES) {
              ctx.moveTo(lm[a].x * cv.width, lm[a].y * cv.height);
              ctx.lineTo(lm[b].x * cv.width, lm[b].y * cv.height);
            }
            ctx.stroke();
          }
        }

        const lm = res.landmarks[0];
        const g = res.gestures[0]?.[0]?.categoryName ?? "None";
        if (!lm) {
          detector.reset();
          return;
        }

        if (detector.push(lm[0].x, now, g === "Open_Palm")) return wave();

        if (now < cooldown.current) return;
        const fire = (ms = 1800) => (cooldown.current = now + ms);
        switch (g) {
          case "Thumb_Up":
            fire();
            setMessage("💛 Thank you!");
            play("pop");
            break;
          case "Victory":
            fire(2500);
            setTheme(themeRef.current === "dark" ? "light" : "dark");
            break;
          case "Pointing_Up":
            fire();
            goToPage("top");
            close();
            break;
          case "ILoveYou":
            fire(4000);
            close();
            router.push("/sketches");
            break;
          case "Closed_Fist":
            fire(4000);
            close();
            break;
        }
      };
      loop();
    } catch {
      stop();
      setPhase("error");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[65] grid place-items-center bg-black/50 p-4"
      role="dialog"
      aria-modal
      aria-label="Say hi in sign"
      onClick={close}
    >
      <div
        className="relative w-full max-w-xl rounded-lg border-2 border-ink bg-paper p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          aria-label="Close"
          className="absolute right-3 top-3 text-xl text-pencil hover:text-ink"
        >
          ✕
        </button>
        <h2 className="font-hand text-3xl text-accent">Say hi in sign 🤟</h2>

        {/* The camera is mounted from the start so the stream can attach to it. */}
        <div
          className={`relative mt-3 overflow-hidden rounded border-2 border-ink bg-black ${phase === "live" ? "" : "hidden"}`}
        >
          <video
            ref={video}
            playsInline
            muted
            className="aspect-[4/3] w-full -scale-x-100 object-cover"
          />
          <canvas
            ref={overlay}
            width={640}
            height={480}
            className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100"
          />
          <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white">
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />{" "}
            camera on
          </span>
        </div>

        {phase === "ask" && (
          <div className="mt-3 space-y-3">
            <p>
              Wave at your camera and the site waves back. It runs 100% in your
              browser using MediaPipe, the same family of tech as my Sign
              Language project.{" "}
              <strong>Nothing is recorded or uploaded.</strong>
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={start}
                className="rounded-full border-2 border-ink bg-accent px-5 py-2 font-semibold text-paper transition hover:scale-105"
              >
                Turn on camera
              </button>
              <button
                onClick={wave}
                className="rounded-full border-2 border-ink px-5 py-2 font-semibold transition hover:scale-105"
              >
                Just wave for me
              </button>
            </div>
          </div>
        )}
        {phase === "loading" && (
          <p className="mt-3 text-pencil">
            Starting camera and loading the hand model…
          </p>
        )}
        {phase === "error" && (
          <div className="mt-3 space-y-3">
            <p role="alert">
              Couldn&apos;t use the camera (permission denied or no camera
              found). No problem, you can still say hi:
            </p>
            <button
              onClick={wave}
              className="rounded-full border-2 border-ink px-5 py-2 font-semibold transition hover:scale-105"
            >
              Just wave for me
            </button>
          </div>
        )}
        {phase === "live" && (
          <div className="mt-3">
            <p className="text-pencil">
              Wave your open hand, or try a gesture:
            </p>
            <ul className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
              {GESTURE_HELP.map(([g, what]) => (
                <li key={g}>
                  <span className="font-semibold">{g}</span>{" "}
                  <span className="text-pencil">→ {what}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={close}
              className="mt-3 text-sm text-pencil underline underline-offset-4 hover:text-ink"
            >
              Turn camera off
            </button>
          </div>
        )}

        {/* The site waves back */}
        {(waving || message) && (
          <div className="mt-4 flex items-center gap-4 border-t border-line pt-4">
            <svg
              viewBox="0 0 100 120"
              className="h-24 w-20 shrink-0"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ stroke: "var(--ink)" }}
            >
              <circle cx="50" cy="26" r="16" />
              <path d="M50 42 V84 M50 56 L26 74 M50 84 L34 114 M50 84 L66 114" />
              <g
                className={waving ? "wave-arm" : ""}
                style={{
                  transformOrigin: "50px 56px",
                  stroke: "var(--accent)",
                }}
              >
                <path d="M50 56 L76 36" />
                <path d="M76 36 L84 28 M76 36 L88 36 M76 36 L84 44" />
              </g>
            </svg>
            <p className="font-hand text-2xl leading-snug">{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
