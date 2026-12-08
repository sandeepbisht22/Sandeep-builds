"use client";

import { useState } from "react";
import { scrollToChapter } from "@/lib/store";

interface EmailProps {
  email: string;
}

/**
 * The email, as big as fits on one line, with a copy button that says what it did.
 * The type is sized from the column (cqw), not the screen: the address is 12.7em wide at its
 * widest (hovered), so 7.8% of the column per em always fits. Re-measure if the address changes.
 */
export function Email({ email }: EmailProps) {
  const [copied, setCopied] = useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="@container flex w-full flex-col items-start gap-5">
      <a
        href={`mailto:${email}`}
        data-cursor="Email"
        data-cursor-title="Say hello"
        className="type-display whitespace-nowrap text-[7.8cqw] leading-[0.9] text-lamp underline decoration-2 underline-offset-[0.12em] [--wdth:77] hover:[--wdth:92]"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={() => void copy()}
        className="rounded-full border border-line px-5 py-2 text-sm font-semibold text-paper transition-colors hover:border-lamp hover:text-lamp"
      >
        {copied ? "Email copied" : "Copy email"}
      </button>
    </div>
  );
}

export function BackToRoom() {
  return (
    <button
      type="button"
      onClick={() => scrollToChapter("room")}
      data-cursor="Room"
      data-cursor-title="My room"
      data-cursor-path="/"
      className="rounded-full bg-lamp px-6 py-3 font-bold text-ink shadow-[0_0_0_4px_var(--color-paper)] transition-transform hover:scale-105"
    >
      Back to the room
    </button>
  );
}
