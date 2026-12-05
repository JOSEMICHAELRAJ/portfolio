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
  return p ? { title: `${p.title} — ${profile.name}`, description: p.pitch } : {};
}

function Step({ n, icon, title, children }: { n: number; icon: string; title: string; children: React.ReactNode }) {
  return (
    <section className="py-8">
      <p className="font-hand text-xl text-accent">
        step {n} {icon}
      </p>
      <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

const Todo = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded border-2 border-dashed border-accent p-4 font-hand text-xl text-pencil">✏️ {children}</p>
);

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
  const { links, caseStudy: cs } = p;
  const isVideo = /\.(mp4|webm)$/i.test(links.demo);

  return (
    <>
      <main className="relative mx-auto max-w-3xl px-5 py-12">
        <Sticker name="sparkle" width="clamp(46px,8vw,76px)" rot={-6} className="right-[4%] top-10 hidden sm:block" />
        <Sticker name="camera" width="clamp(80px,12vw,120px)" rot={7} className="right-[14%] top-24 hidden md:block" delay={200} />
        <p className="font-hand text-2xl text-accent">trip log · project 0{i + 1}</p>
        <h1 className="mt-1 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{p.title}</h1>
        <p className="mt-4 text-xl text-pencil">{p.pitch}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <span key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-xs text-pencil">
              {s}
            </span>
          ))}
        </div>

        <Step n={1} icon="💡" title="The problem">
          <p>{cs.problem}</p>
        </Step>

        <Step n={2} icon="✏️" title="The sketch → the ship">
          <CompareSlider sketch={p.images.sketch} shipped={p.images.shipped} label={p.short} />
          {!p.images.sketch && <Todo>Add your early sketch and a screenshot in content/portfolio.ts (images).</Todo>}
        </Step>

        <Step n={3} icon="🛠️" title="The build">
          <ul className="list-disc space-y-2 pl-5">
            {cs.approach.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="pt-2 font-hand text-xl text-accent">key features</p>
          <ul className="list-disc space-y-1 pl-5">
            {cs.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </Step>

        <Step n={4} icon="🚧" title="Roadblocks">
          {cs.roadblocks.length ? (
            <ul className="list-disc space-y-2 pl-5">
              {cs.roadblocks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <Todo>Add what broke and how you fixed it. Recruiters read this part first.</Todo>
          )}
        </Step>

        <Step n={5} icon="🚀" title="Shipped">
          {/* Demo video */}
          {links.demo ? (
            isVideo ? (
              <video src={links.demo} controls className="w-full rounded border-2 border-ink" />
            ) : (
              <a href={links.demo} className="font-semibold text-accent hover:underline">
                Watch the demo ↗
              </a>
            )
          ) : (
            <Todo>Add a ~60-second demo video link (links.demo).</Todo>
          )}

          {/* Live embed in a sketched browser frame */}
          <div className="overflow-hidden rounded border-2 border-ink">
            <div className="flex items-center gap-1.5 border-b-2 border-ink bg-paper2 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
              <span className="ml-3 truncate font-mono text-xs text-pencil">{links.live || "live demo URL goes here"}</span>
            </div>
            {links.live ? (
              <iframe src={links.live} title={`${p.title} live demo`} className="h-[60vh] w-full bg-white" loading="lazy" />
            ) : (
              <div className="grid h-48 place-items-center bg-paper font-hand text-2xl text-pencil">
                live demo embed coming soon ✏️
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-4 font-semibold">
            {links.live && <a href={links.live} className="text-accent hover:underline">Open live ↗</a>}
            {links.code && <a href={links.code} className="text-accent hover:underline">Source code ↗</a>}
            {!links.live && !links.code && <Todo>Add your GitHub and live links (links.code, links.live).</Todo>}
          </div>
        </Step>

        <Step n={6} icon="📝" title="What I learned">
          {cs.learned.length ? (
            <ul className="list-disc space-y-2 pl-5">
              {cs.learned.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          ) : (
            <Todo>Add two or three honest takeaways from this project.</Todo>
          )}
        </Step>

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
    </>
  );
}
