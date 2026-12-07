"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useTheme } from "next-themes";
import {
  profile,
  skills,
  projects,
  experience,
  education,
  certifications,
  nav,
  projectUsesSkill,
} from "@/content/portfolio";
import {
  getSound,
  getSoundServer,
  play,
  setSound,
  subscribeSound,
} from "@/lib/sound";
import { Reveal, RoughBox, Note } from "./sketch";
import PencilTrail from "./PencilTrail";
import { Sticker } from "./Stickers";
import Cover from "./Cover";
import Deck from "./Deck";
import DesignBooklet from "./DesignBooklet";
import ProjectBooklet from "./ProjectBooklet";
import DrawingBoard from "./DrawingBoard";
import CommandPalette from "./CommandPalette";
import Easter from "./Easter";
import SayHi from "./SayHi";
import ContactForm from "./ContactForm";
import SelfPortrait from "./SelfPortrait";
import {
  CurrentlyNote,
  Playlist,
  GitHubActivity,
  ResumePreview,
} from "./Extras";

function SectionTitle({
  kicker,
  children,
}: {
  kicker: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal className="mb-10">
      <Note>{kicker}</Note>
      <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
        {children}
      </h2>
      <svg
        aria-hidden
        viewBox="0 0 160 10"
        className="pencil mt-2 h-2.5 w-40 overflow-visible"
      >
        <path
          d="M2 6 C 30 1, 60 9, 90 4 S 140 3, 158 6"
          pathLength={1}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ stroke: "var(--accent)" }}
        />
      </svg>
    </Reveal>
  );
}

function Tag({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 font-mono text-xs transition ${
        active
          ? "border-accent bg-accent text-paper"
          : "border-line text-pencil"
      }`}
    >
      {children}
    </span>
  );
}

export default function Site() {
  const { resolvedTheme, setTheme } = useTheme();
  const [express, setExpress] = useState(false);
  const [palette, setPalette] = useState(false);
  const [wave, setWave] = useState(false);
  const [focusSkill, setFocusSkill] = useState<string | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sound = useSyncExternalStore(subscribeSound, getSound, getSoundServer);

  useEffect(() => {
    document.body.classList.toggle("express", express);
  }, [express]);

  // Press W anywhere (outside form fields) to open the hidden wave feature.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        t.closest("input, textarea, [contenteditable]") ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (e.key.toLowerCase() === "w") setWave(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dark = mounted && resolvedTheme === "dark";
  const toggleTheme = useCallback(
    () => setTheme(dark ? "light" : "dark"),
    [dark, setTheme],
  );
  const toggleExpress = useCallback(() => setExpress((v) => !v), []);
  const toggleSound = useCallback(() => setSound(!getSound()), []);
  const openWave = useCallback(() => setWave(true), []);
  const closeWave = useCallback(() => setWave(false), []);

  const actions = useMemo(
    () => ({ toggleTheme, toggleExpress, toggleSound, openWave }),
    [toggleTheme, toggleExpress, toggleSound, openWave],
  );

  const btn =
    "rounded-full border border-line px-3 py-1 text-pencil transition hover:text-ink";

  return (
    <>
      <Cover skip={express} />
      <PencilTrail disabled={express} />
      <Easter />
      <CommandPalette open={palette} setOpen={setPalette} actions={actions} />
      <SayHi open={wave} onClose={closeWave} />

      {/* Top bar */}
      <header
        className={`${express ? "sticky" : "fixed inset-x-0"} top-0 z-40 border-b border-line bg-paper/85 backdrop-blur`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3">
          <a href="#top" className="font-hand text-2xl text-accent">
            JMR<span className="text-ink">.sketch</span>
          </a>
          <nav aria-label="Sections" className="hidden gap-6 text-sm lg:flex">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={() => play("page")}
                className="text-pencil transition hover:text-ink"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <button
              onClick={() => setPalette(true)}
              className={`${btn} hidden sm:block`}
              title="Command palette"
            >
              Ctrl K
            </button>
            <button
              onClick={toggleSound}
              aria-pressed={sound}
              className={btn}
              title="Sound effects (off by default)"
            >
              {sound ? "🔊" : "🔇"}
            </button>
            <button
              onClick={toggleExpress}
              aria-pressed={express}
              className={btn}
              title="Plain, fast summary"
            >
              {express ? "Sketch view" : "⚡ Express"}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle sketchbook / blueprint mode"
              className={btn}
            >
              {dark ? "☀ Sketchbook" : "☾ Blueprint"}
            </button>
          </div>
        </div>
      </header>

      <Deck
        enabled={!express}
        pages={[
          {
            id: "top",
            label: "Home",
            node: (
              <section className="relative grid items-center gap-10 py-4 md:grid-cols-[1.5fr_1fr]">
                <Sticker
                  name="film"
                  width="clamp(54px,6vw,78px)"
                  rot={7}
                  className="z-10 right-[-1%] top-[5%] hidden md:block"
                  delay={350}
                />
                <Sticker
                  name="butterfly"
                  width="clamp(90px,10vw,130px)"
                  rot={12}
                  className="z-10 bottom-[4%] right-[-2%] hidden md:block"
                  delay={650}
                />
                <Sticker
                  name="sparkle"
                  width="clamp(44px,5vw,70px)"
                  rot={0}
                  className="z-10 bottom-[16%] left-[44%] hidden md:block"
                  delay={500}
                />
                <div className="flex flex-col items-start gap-8">
                  <Reveal>
                    <p className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />{" "}
                      {profile.status}
                    </p>
                    <h1 className="mt-5 whitespace-nowrap text-[clamp(24px,8vw,45px)] font-extrabold leading-[1.05] tracking-tight md:text-[clamp(34px,4.4vw,57px)]">
                      {profile.name}
                    </h1>
                    <p className="mt-4 text-xl text-pencil">
                      {profile.roles.join(" · ")}
                    </p>
                    <p className="mt-2 font-hand text-3xl text-accent">
                      {profile.tagline}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      <a
                        href="#projects"
                        className="rounded-full border-2 border-ink bg-accent px-6 py-2.5 font-semibold text-paper transition hover:scale-105"
                      >
                        View projects
                      </a>
                      <a
                        href={profile.resume}
                        className="rounded-full border-2 border-ink px-6 py-2.5 font-semibold transition hover:scale-105"
                      >
                        Download resume
                      </a>
                      <a
                        href={profile.github}
                        className="px-3 py-2.5 text-pencil hover:text-ink"
                      >
                        GitHub ↗
                      </a>
                      <a
                        href={profile.linkedin}
                        className="px-3 py-2.5 text-pencil hover:text-ink"
                      >
                        LinkedIn ↗
                      </a>
                    </div>
                  </Reveal>

                  <Reveal delay={150}>
                    {/* Hidden feature entry point */}
                    <button
                      onClick={openWave}
                      className="flex items-center gap-2 rounded-full border-2 border-dashed border-accent bg-paper/70 px-4 py-1.5 font-hand text-xl text-accent shadow-sm transition hover:bg-accent hover:text-paper"
                      aria-label="Say hi in sign: wave at your webcam"
                    >
                      <span className="wave-hand inline-block text-3xl">
                        ✋
                      </span>{" "}
                      press here to wave
                    </button>
                  </Reveal>
                </div>

                <Reveal delay={200} className="px-2 md:px-6">
                  <SelfPortrait />
                </Reveal>
              </section>
            ),
          },
          {
            id: "about",
            label: "About",
            node: (
              <section className="relative py-4">
                <Sticker
                  name="headphones"
                  width="clamp(70px,9vw,110px)"
                  rot={-10}
                  className="right-[2%] top-10 hidden sm:block"
                />
                <Sticker
                  name="notes"
                  width="clamp(80px,10vw,120px)"
                  rot={9}
                  className="right-[16%] top-6 hidden md:block"
                  delay={150}
                />
                <SectionTitle kicker="notes about me">About</SectionTitle>
                <div className="grid gap-8 md:grid-cols-[1.5fr_1fr]">
                  <Reveal className="space-y-4 text-lg leading-relaxed">
                    {profile.bio.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    <div className="pt-4">
                      <CurrentlyNote />
                    </div>
                  </Reveal>
                  <Reveal delay={120} className="space-y-3">
                    {profile.notes.map((n, i) => (
                      <RoughBox
                        key={n}
                        seed={i + 7}
                        className="p-4 font-hand text-2xl"
                      >
                        {n}
                      </RoughBox>
                    ))}
                    <Playlist />
                  </Reveal>
                </div>
              </section>
            ),
          },
          {
            id: "skills",
            label: "Skills",
            node: (
              <section className="relative py-4">
                <Sticker
                  name="stars"
                  width="clamp(64px,8vw,96px)"
                  rot={8}
                  className="right-[1%] top-8 hidden sm:block"
                />
                <SectionTitle kicker="my toolbox">Skills</SectionTitle>
                <Reveal>
                  <p className="-mt-6 mb-6 text-pencil">
                    Hover a skill to see which project used it.
                  </p>
                </Reveal>
                <div className="grid gap-5 sm:grid-cols-2">
                  {skills.map((g, i) => (
                    <Reveal key={g.group} delay={i * 80}>
                      <RoughBox className="h-full p-6" seed={i + 11}>
                        <h3 className="font-hand text-2xl text-accent">
                          {g.group}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {g.items.map((s) => {
                            const used = projects.some((p) =>
                              projectUsesSkill(p, s),
                            );
                            return (
                              <button
                                key={s}
                                type="button"
                                onMouseEnter={() => setFocusSkill(s)}
                                onMouseLeave={() => setFocusSkill(null)}
                                onFocus={() => setFocusSkill(s)}
                                onBlur={() => setFocusSkill(null)}
                                title={
                                  used
                                    ? "Used in a project"
                                    : "Used outside the listed projects"
                                }
                              >
                                <Tag active={focusSkill === s}>{s}</Tag>
                              </button>
                            );
                          })}
                        </div>
                      </RoughBox>
                    </Reveal>
                  ))}
                </div>
              </section>
            ),
          },
          {
            id: "projects",
            label: "Projects",
            node: (
              <section className="relative py-4">
                <Sticker
                  name="sparkle"
                  width="clamp(46px,6vw,72px)"
                  rot={-6}
                  className="right-[3%] top-10 hidden sm:block"
                />
                <SectionTitle kicker="from the sketchbook">
                  Projects
                </SectionTitle>
                <Reveal>
                  <ProjectBooklet focusSkill={focusSkill} />
                </Reveal>
                <Reveal className="mt-10">
                  <GitHubActivity />
                </Reveal>
              </section>
            ),
          },
          {
            id: "experience",
            label: "Experience",
            node: (
              <section className="relative py-4">
                <Sticker
                  name="camera"
                  width="clamp(86px,10vw,128px)"
                  rot={7}
                  className="right-[2%] top-6 hidden sm:block"
                />
                <SectionTitle kicker="studio work">
                  Experience &amp; education
                </SectionTitle>
                <div className="grid gap-6 md:grid-cols-2">
                  {experience.map((e) => (
                    <Reveal key={e.org}>
                      <RoughBox className="h-full p-6" seed={31}>
                        <Note>{e.period}</Note>
                        <h3 className="text-xl font-bold">{e.role}</h3>
                        <p className="text-pencil">{e.org}</p>
                        <ul className="mt-3 list-disc space-y-1 pl-5">
                          {e.points.map((pt) => (
                            <li key={pt}>{pt}</li>
                          ))}
                        </ul>
                      </RoughBox>
                    </Reveal>
                  ))}
                  <Reveal delay={100}>
                    <RoughBox className="h-full p-6" seed={32}>
                      <Note>{education.period}</Note>
                      <h3 className="text-xl font-bold">{education.degree}</h3>
                      <p className="text-pencil">
                        {education.school}, {education.place}
                      </p>
                    </RoughBox>
                  </Reveal>
                </div>

                <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,440px)_1fr]">
                  <Reveal>
                    <Note>design gallery (internship work)</Note>
                    <DesignBooklet />
                  </Reveal>

                  <Reveal delay={120} className="md:pt-8">
                    <Note>certificates</Note>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {certifications.map((c, i) => (
                        <span
                          key={c}
                          className="border-2 border-dashed border-accent px-3 py-1.5 font-hand text-xl"
                          style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
                        >
                          ★ {c}
                        </span>
                      ))}
                    </div>
                  </Reveal>
                </div>
              </section>
            ),
          },
          {
            id: "canvas",
            label: "Canvas",
            node: (
              <section className="relative py-4">
                <Sticker
                  name="butterfly"
                  width="clamp(80px,9vw,116px)"
                  rot={-9}
                  className="right-[3%] top-8 hidden sm:block"
                />
                <SectionTitle kicker="the easel is yours">
                  Draw on the canvas
                </SectionTitle>
                <Reveal>
                  <DrawingBoard />
                </Reveal>
              </section>
            ),
          },
          {
            id: "contact",
            label: "Contact",
            node: (
              <>
                <section className="relative py-4">
                  <Sticker
                    name="heart"
                    width="clamp(70px,9vw,110px)"
                    rot={8}
                    className="right-[3%] top-8 hidden sm:block"
                  />
                  <SectionTitle kicker="a blank page">
                    Got an idea? Let&apos;s sketch it together.
                  </SectionTitle>
                  <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
                    <Reveal>
                      <RoughBox className="p-6 sm:p-8" seed={41}>
                        <ContactForm />
                      </RoughBox>
                    </Reveal>
                    <Reveal delay={120} className="space-y-4">
                      <p className="text-lg">
                        I&apos;m looking for 2027 roles and internships. Prefer
                        plain email?
                      </p>
                      <a
                        href={`mailto:${profile.email}`}
                        className="inline-block break-all rounded-full border-2 border-ink bg-accent px-5 py-2 font-semibold text-paper transition hover:scale-105"
                      >
                        {profile.email}
                      </a>
                      <div className="flex gap-4">
                        <a
                          href={profile.linkedin}
                          className="text-pencil hover:text-ink"
                        >
                          LinkedIn ↗
                        </a>
                        <a
                          href={profile.github}
                          className="text-pencil hover:text-ink"
                        >
                          GitHub ↗
                        </a>
                      </div>
                      <ResumePreview />
                    </Reveal>
                  </div>
                </section>
                <footer className="relative mt-10 border-t border-line py-6 text-center font-hand text-xl text-pencil">
                  <Sticker
                    name="controls"
                    width="clamp(80px,9vw,110px)"
                    rot={-4}
                    className="right-[6%] -top-5 hidden sm:block"
                  />
                  sketched &amp; shipped by {profile.name} · {profile.location}
                  <p className="mt-1 text-base">
                    tip: press Ctrl K · W · or type “sketch”
                  </p>
                </footer>
              </>
            ),
          },
        ]}
      />
    </>
  );
}
