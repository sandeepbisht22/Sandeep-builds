import Image from "next/image";
import type { ReactNode } from "react";
import type { Project, Screenshot } from "@/content/types";

const SHADOW = "shadow-[0_30px_60px_rgb(3_4_12/0.5)]";

interface ScreenImageProps {
  shot: Screenshot;
  sizes: string;
  eager: boolean;
  decorative: boolean;
}

/** Eager screens are the page's main image, so they also jump the fetch queue. */
function ScreenImage({ shot, sizes, eager, decorative }: ScreenImageProps) {
  return (
    <Image
      src={shot.src}
      alt={decorative ? "" : shot.alt}
      width={shot.width}
      height={shot.height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      draggable={false}
      className="block h-auto w-full select-none"
    />
  );
}

function TrafficLights() {
  return (
    <span className="flex flex-none gap-[0.4em]">
      {["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((color) => (
        <span key={color} className={`h-[0.6em] w-[0.6em] rounded-full ${color}`} />
      ))}
    </span>
  );
}

function PhoneFrame({ fill, children }: { fill: boolean; children: ReactNode }) {
  return (
    <div className={`mx-auto overflow-hidden rounded-[2.2em] border-[0.5em] border-[#0d0d12] bg-[#0d0d12] ${SHADOW} ${fill ? "w-full" : "w-[62%]"}`}>
      {children}
    </div>
  );
}

function WindowFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-[0.9em] border border-white/10 bg-[#f2f2f7] ${SHADOW}`}>
      <div className="flex items-center gap-[0.6em] bg-[#e6e6ec] px-[0.8em] py-[0.55em]">
        <TrafficLights />
        <span className="text-[0.7em] font-semibold text-ink/70">{title}</span>
      </div>
      {children}
    </div>
  );
}

function BrowserFrame({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-[0.9em] border border-white/10 bg-paper ${SHADOW}`}>
      <div className="flex items-center gap-[0.8em] bg-[#e4dccb] px-[0.8em] py-[0.5em]">
        <TrafficLights />
        <span className="min-w-0 flex-1 truncate rounded-full bg-paper px-[0.9em] py-[0.2em] text-[0.62em] text-ink/60">{address}</span>
      </div>
      {children}
    </div>
  );
}

interface DeviceFrameProps {
  project: Project;
  /** Which screen to show; the hero (the first screenshot) when left out. */
  shot?: Screenshot;
  /** How wide the image is drawn, so the right file size is picked (the `sizes` attribute). */
  sizes: string;
  /** Load right away at high priority: only for the hero above the fold. */
  eager?: boolean;
  /** Hide from screen readers when the same screen is described nearby. */
  decorative?: boolean;
  /** Float the companion window (Tutor's sticky question) over the screen. */
  withCompanion?: boolean;
  /** Phones fill the box instead of taking the middle 62% of it (gallery tiles). */
  fill?: boolean;
  className?: string;
}

/** A real screen of the app inside a frame that matches where it runs: phone, desktop window or browser. */
export function DeviceFrame({
  project,
  shot = project.screenshots[0],
  sizes,
  eager = false,
  decorative = false,
  withCompanion = false,
  fill = false,
  className = "",
}: DeviceFrameProps) {
  if (!shot) {
    return (
      <div className={`grid aspect-[16/10] place-items-center rounded-[22px] border-2 border-dashed border-line text-sm text-haze ${className}`}>
        Screens coming soon
      </div>
    );
  }

  const screen = <ScreenImage shot={shot} sizes={sizes} eager={eager} decorative={decorative} />;
  const companion = withCompanion ? project.companion : undefined;

  return (
    <div className={`text-[15px] ${className}`} aria-hidden={decorative || undefined}>
      {project.platform === "mobile" && <PhoneFrame fill={fill}>{screen}</PhoneFrame>}
      {project.platform === "web" && <BrowserFrame address={shot.address ?? project.name}>{screen}</BrowserFrame>}
      {project.platform === "desktop" && (
        <div className={`relative ${companion ? "pb-[2.4em]" : ""}`}>
          <WindowFrame title={project.name}>{screen}</WindowFrame>
          {companion && (
            <div className="absolute -right-[4%] bottom-0 w-[30%] rotate-3 overflow-hidden rounded-[0.7em] shadow-[0_18px_36px_rgb(3_4_12/0.55)]">
              <ScreenImage shot={companion} sizes={sizes} eager={false} decorative={decorative} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
