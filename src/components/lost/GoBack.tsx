"use client";

import { useRouter } from "next/navigation";

/** Back to wherever they came from, or the room if they landed here directly. */
export function GoBack() {
  const router = useRouter();
  const goBack = (): void => {
    if (window.history.length > 1) router.back();
    else router.push("/");
  };
  return (
    <button
      type="button"
      onClick={goBack}
      data-cursor="Back"
      data-cursor-title="Where you were"
      data-cursor-path="/back"
      className="rounded-full border border-line bg-night/60 px-6 py-3 font-semibold text-paper transition-colors hover:border-lamp hover:text-lamp"
    >
      Go back
    </button>
  );
}
