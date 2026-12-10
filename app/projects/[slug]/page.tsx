import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { projects, profile } from "@/content/portfolio";
import BackBar from "@/components/BackBar";
import CompareSlider from "@/components/CompareSlider";
import { Sticker } from "@/components/Stickers";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: `${p.title} | ${profile.name}`, description: p.pitch } : {};
}

function Step({ n, icon, title, children }: { n: number; icon: string; title: string; children: React.ReactNode }) {
  return (
    <section className="py-10">
      <p className="font-hand text-xl text-accent">
        step {n} {icon}
      </p>
      <h2 className="mt-1 text-3xl font-extrabold tracking-tight">{title}</h2>
      <div className="mt-5 space-y-4 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

/** "Title: detail" entries get a bold title. */
function Titled({ text }: { text: string }) {
  const at = text.indexOf(": ");
  if (at < 0) return <>{text}</>;
  return (
    <>
      <strong className="block">{text.slice(0, at)}</strong>
      {text.charAt(at + 2).toUpperCase() + text.slice(at + 3)}
    </>
  );
}

const card = "rounded-lg border-2 border-ink bg-paper2 p-4 shadow-[4px_4px_0_var(--line)]";

export default function CaseStudyPage({ params }: PageProps<"/projects/[slug]">) {
  // The page shell (header) is instant; the params-dependent body streams in.
  return (
    <>
      <BackBar />
      <Suspense
        fallback={<main className="mx-auto max-w-3xl px-5 py-12 font-hand text-2xl text-pencil">sketching…</main>}
      >
        <CaseStudy params={params} />
      </Suspense>
    </>
  );
}

async function CaseStudy({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  const { links, images, caseStudy: cs } = p;
  const isVideo = /\.(mp4|webm)$/i.test(links.demo);
  // sections with nothing to show are skipped, and the step numbers close up
  let step = 0;

  return (
    <main className="relative mx-auto max-w-3xl px-5 py-12">
      <Sticker name="sparkle" width="clamp(46px,8vw,76px)" rot={-6} className="right-[4%] top-10 hidden sm:block" />
      <p className="font-hand text-2xl text-accent">trip log · project 0{i + 1}</p>
      <h1 className="mt-1 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{p.title}</h1>
      <p className="mt-4 text-xl text-pencil">{p.pitch}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {p.stack.map((s) => (
          <span key={s} className="rounded-full border border-line bg-paper2 px-3 py-1 font-mono text-xs text-pencil">
            {s}
          </span>
        ))}
      </div>

      {/* hero screenshot, taped into the log */}
      {images.shipped && (
        <figure className="relative mt-10 -rotate-1 bg-white p-3 shadow-xl transition duration-500 hover:rotate-0">
          <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-[#d9c98a]/80" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images.shipped} alt={`${p.short} screenshot`} className="w-full" />
        </figure>
      )}

      <Step n={++step} icon="💡" title="The problem">
        <p className="border-l-4 border-accent pl-4 text-xl">{cs.problem}</p>
      </Step>

      {(images.sketch || images.shipped) && (
        <Step n={++step} icon="✏️" title="The sketch → the ship">
          <CompareSlider
            sketch={images.sketch}
            shipped={images.shipped}
            shippedBg={images.shippedBg}
            label={p.short}
          />
          <p className="text-center font-hand text-xl text-pencil">drag to compare the plan with the real thing ⇆</p>
        </Step>
      )}

      <Step n={++step} icon="🛠️" title="The build">
        <ul className="list-disc space-y-2 pl-5">
          {cs.approach.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <p className="pt-3 font-hand text-2xl text-accent">key features</p>
        <ul className="grid gap-4 sm:grid-cols-2">
          {cs.features.map((f) => (
            <li key={f} className={`${card} text-base transition hover:-translate-y-1`}>
              <span className="mr-2 float-left text-accent">★</span>
              <Titled text={f} />
            </li>
          ))}
        </ul>
      </Step>

      {cs.roadblocks.length > 0 && (
        <Step n={++step} icon="🚧" title="Roadblocks">
          <ol className="space-y-4">
            {cs.roadblocks.map((r, k) => (
              <li key={r} className={`${card} flex gap-4`}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent font-hand text-xl text-paper">
                  {k + 1}
                </span>
                <span>
                  <Titled text={r} />
                </span>
              </li>
            ))}
          </ol>
        </Step>
      )}

      {(links.demo || links.live || links.code) && (
        <Step n={++step} icon="🚀" title="Shipped">
          {links.demo &&
            (isVideo ? (
              <video src={links.demo} controls className="w-full rounded border-2 border-ink" />
            ) : (
              <a href={links.demo} className="font-semibold text-accent hover:underline">
                Watch the demo ↗
              </a>
            ))}
          {links.live && (
            <iframe
              src={links.live}
              title={`${p.title} live demo`}
              className="h-[60vh] w-full rounded border-2 border-ink bg-white"
              loading="lazy"
            />
          )}
          <div className="flex flex-wrap gap-4 font-semibold">
            {links.live && (
              <a href={links.live} className="text-accent hover:underline">
                Open live ↗
              </a>
            )}
            {links.code && (
              <a href={links.code} className="text-accent hover:underline">
                Source code ↗
              </a>
            )}
          </div>
        </Step>
      )}

      {cs.learned.length > 0 && (
        <Step n={++step} icon="📝" title="What I learned">
          <ul className="list-disc space-y-2 pl-5">
            {cs.learned.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </Step>
      )}

      {cs.note && <p className="pt-6 text-sm italic text-pencil">Disclaimer: {cs.note}</p>}

      <nav className="relative mt-10 flex justify-between border-t border-line pt-6 font-semibold">
        <Sticker name="stars" width="clamp(54px,8vw,80px)" rot={-8} className="-top-14 left-[44%] hidden sm:block" />
        <Link href="/#projects" className="text-pencil hover:text-ink">
          ← All projects
        </Link>
        <Link href={`/projects/${next.slug}`} className="text-accent hover:underline">
          Next: {next.short} →
        </Link>
      </nav>
    </main>
  );
}
