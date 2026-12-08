import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/chrome/TopBar";
import { GoBack } from "@/components/lost/GoBack";
import { LostStage } from "@/components/lost/LostStage";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Any address that doesn't exist: mini-me is out looking for it. */
export default function NotFound() {
  return (
    <>
      <TopBar home="/" />
      <main className="flex min-h-[100svh] flex-col justify-between gap-10 overflow-hidden px-[4vw] pt-28">
        <div className="relative z-10">
          <h1 className="type-display text-[13vw] text-paper [--wdth:82] md:text-[5.6vw]">I&apos;ve looked everywhere</h1>
          <p className="mt-5 max-w-lg text-balance text-lg text-haze">There&apos;s no page at this address. The link may be old, or have a typo in it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/"
              data-cursor="Room"
              data-cursor-title="My room"
              className="rounded-full bg-lamp px-6 py-3 font-bold text-ink shadow-[0_0_0_4px_var(--color-paper)] transition-transform hover:scale-105"
            >
              Back to the room
            </Link>
            <GoBack />
          </div>
        </div>
        <LostStage />
      </main>
    </>
  );
}
