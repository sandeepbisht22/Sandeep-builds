/** How the record and its arm look, wherever they're used. Whatever spins or swings them is the caller's business. */

/** The record itself; fills its parent, which should be square. */
export function RecordFace() {
  return (
    <div className="absolute inset-0 rounded-full [container-type:inline-size] bg-[repeating-radial-gradient(circle_at_center,#141218_0px,#141218_3px,#1f1c24_4px,#141218_5px)] shadow-[0_40px_80px_rgb(80_30_0/0.45)]">
      {/* the label, sized with the record; the gap is where the spindle comes through */}
      <div className="absolute inset-[34%] flex flex-col items-center justify-center gap-[4.5cqw] rounded-full bg-paper pb-[3.8cqw] text-ink">
        <p className="type-display text-[8.5cqw] leading-[0.75] [--wdth:86]">SB</p>
        <p className="text-[2.6cqw] font-semibold leading-none">side A</p>
      </div>
      <div className="absolute left-1/2 top-1/2 size-[2.4cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" />
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_40deg,transparent_0deg,rgb(255_255_255/0.08)_30deg,transparent_60deg,transparent_180deg,rgb(255_255_255/0.06)_210deg,transparent_240deg)]" />
    </div>
  );
}

/** Where the arm goes in a square that holds the record, and the point it swings around. */
export const ARM_PLACE = "absolute right-[2%] top-[2%] h-[62%] w-[10%] origin-[50%_8%]";

interface ToneArmProps {
  /** Paper-coloured, so it can be seen against the vinyl. */
  light?: boolean;
}

/** The tone arm; fills a box placed with ARM_PLACE. */
export function ToneArm({ light = false }: ToneArmProps) {
  return (
    <>
      <span className={`absolute left-1/2 top-[8%] h-[80%] w-[18%] -translate-x-1/2 -rotate-6 rounded-full ${light ? "bg-paper shadow-[0_0_0_2px_var(--color-ink)]" : "bg-[#2a2630]"}`} />
      <span className="absolute left-1/2 top-0 h-[16%] w-full -translate-x-1/2 rounded-full bg-ink" />
      <span className={`absolute bottom-[4%] left-[46%] h-[11%] w-[60%] -rotate-12 rounded-md ${light ? "bg-paper shadow-[0_0_0_2px_var(--color-ink)]" : "bg-ink"}`} />
    </>
  );
}
