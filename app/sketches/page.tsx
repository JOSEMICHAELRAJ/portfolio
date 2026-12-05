import type { Metadata } from "next";
import { sketches } from "@/content/portfolio";
import BackBar from "@/components/BackBar";
import { Sticker } from "@/components/Stickers";

export const metadata: Metadata = { title: "The secret sketchbook" };

export default function Sketches() {
  const items = sketches.length ? sketches : [0, 1, 2, 3].map(() => ({ src: "", caption: "a sketch lives here" }));
  return (
    <>
      <BackBar />
      <main className="relative mx-auto max-w-3xl px-5 py-12">
        <Sticker name="butterfly" width="clamp(80px,12vw,120px)" rot={10} className="right-[4%] top-10 hidden sm:block" />
        <Sticker name="heart" width="clamp(64px,9vw,96px)" rot={-8} className="right-[22%] top-28 hidden md:block" delay={200} />
        <Sticker name="stars" width="clamp(56px,8vw,84px)" rot={6} className="bottom-6 right-[6%] hidden sm:block" />
        <p className="font-hand text-2xl text-accent">🤟 you found it</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">The secret sketchbook</h1>
        <p className="mt-3 text-lg text-pencil">
          Personal sketches that don&apos;t fit in a portfolio. Unlocked by the I-love-you sign, or by curiosity.
        </p>
        <ul className="mt-10 grid gap-8 sm:grid-cols-2">
          {items.map((s, i) => (
            <li
              key={i}
              className="bg-white p-2 pb-8 text-[#2b2616] shadow-lg"
              style={{ transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}
            >
              {s.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.src} alt={s.caption} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="grid aspect-[4/3] place-items-center bg-[#efe5cf] font-hand text-2xl text-[#6b665d]">
                  add a sketch ✏️
                </div>
              )}
              <p className="mt-2 text-center font-hand text-xl">{s.caption}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
