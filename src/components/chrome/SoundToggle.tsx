"use client";

import { preloadClip } from "@/lib/sound";
import { toggleSound, useSoundButton } from "@/lib/soundControls";
import { useExperience } from "@/lib/store";

const EQ_DELAYS = ["[animation-delay:0s]", "[animation-delay:0.15s]", "[animation-delay:0.3s]", "[animation-delay:0.45s]"];

interface SoundToggleProps {
  className?: string;
}

/**
 * Sound on plays a short loop of Do Guna anywhere on the site. Sound off silences whatever is
 * playing, but the record still starts by itself the next time its sheet opens. Off by default;
 * remembers the visitor's choice.
 */
export function SoundToggle({ className = "" }: SoundToggleProps) {
  const on = useExperience((state) => state.playing !== null);
  const press = useSoundButton(toggleSound);

  return (
    <button
      type="button"
      {...press}
      // Fetch the loop as the pointer arrives, so it starts the moment they click.
      onPointerEnter={() => preloadClip("loop")}
      onFocus={() => preloadClip("loop")}
      aria-pressed={on}
      data-cursor={on ? "Mute" : "Play"}
      data-cursor-title="Sound"
      data-cursor-path={on ? "/?sound=off" : "/?sound=on"}
      className={`group flex items-center gap-2.5 rounded-full border border-line bg-ink/55 px-3.5 py-2 text-sm text-paper backdrop-blur-md transition-colors hover:border-lamp ${className}`}
    >
      <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
        {EQ_DELAYS.map((delay) => (
          <span key={delay} className={`w-[3px] rounded-full bg-lamp ${on ? `animate-[eq_0.9s_ease-in-out_infinite] ${delay}` : "h-[3px]"}`} />
        ))}
      </span>
      {on ? "Sound on" : "Sound off"}
    </button>
  );
}
