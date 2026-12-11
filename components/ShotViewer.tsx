"use client";

import { useEffect, useRef, useState } from "react";

/*
  Opens a card's full screenshot over the page instead of leaving for the
  bare image. The links stay plain links (no JS, new tab), so this only
  takes over a normal click.
*/
export default function ShotViewer() {
  const ref = useRef<HTMLDialogElement>(null);
  const [shot, setShot] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a.browser-view");
      if (!link) return;
      e.preventDefault();
      const label = link.getAttribute("aria-label") ?? "";
      setShot({ src: link.getAttribute("href")!, alt: label.replace(/ \(opens the full screenshot\)$/, "") });
      ref.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <dialog
      ref={ref}
      className="shot-viewer"
      aria-label={shot?.alt}
      onClose={() => setShot(null)}
      // A click on the backdrop (the dialog itself, not its contents) closes it.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <form method="dialog">
        <button className="shot-close" aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </form>
      {shot && (
        // The full file at its own size, so a plain img.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shot.src} alt={shot.alt} />
      )}
    </dialog>
  );
}
