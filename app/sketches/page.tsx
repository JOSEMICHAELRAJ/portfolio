import type { Metadata } from "next";
import { sketches } from "@/content/portfolio";
import BackBar from "@/components/BackBar";
import { Sticker } from "@/components/Stickers";
import SketchGallery from "@/components/SketchGallery";

export const metadata: Metadata = { title: "The secret sketchbook" };

export default function Sketches() {
  return (
    <div className="relative">
      <BackBar />
      {/* stickers live in the side margins only (wide screens), never over the text */}
      <Sticker name="butterfly" width="clamp(70px,7vw,110px)" rot={10} className="right-[2.5%] top-28 hidden lg:block" />
      <Sticker name="heart" width="clamp(56px,5.5vw,84px)" rot={-8} className="left-[3%] top-64 hidden lg:block" delay={200} />
      <Sticker name="stars" width="clamp(56px,5.5vw,84px)" rot={6} className="bottom-24 right-[3%] hidden lg:block" />
      <main className="relative z-10 mx-auto max-w-3xl px-5 py-12">
        <p className="font-hand text-2xl text-accent">🤟 you found it</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">The secret sketchbook</h1>
        <p className="mt-3 text-lg text-pencil">
          Personal sketches that don&apos;t fit in a portfolio. Unlocked by the I-love-you sign, or by curiosity.
        </p>
        <SketchGallery initial={sketches} />
      </main>
    </div>
  );
}
