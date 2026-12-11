"use client";

import { useEffect, useRef } from "react";

/*
  The Email button, kept in reach once the hero's own button has scrolled
  away: top right on wide screens, bottom right on phones. It hides again
  while the contact folder is on screen, since that has the address.
*/
export default function FloatingEmail({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = document.querySelector(".hero");
    const contact = document.querySelector("#contact");
    if (!el || !hero || !contact) return;
    const seen = new Map<Element, boolean>([
      [hero, true],
      [contact, false],
    ]);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      const on = !seen.get(hero) && !seen.get(contact);
      el.classList.toggle("is-on", on);
      // Out of the tab order and the reading order while hidden.
      el.tabIndex = on ? 0 : -1;
      el.toggleAttribute("aria-hidden", !on);
    });
    io.observe(hero);
    io.observe(contact);
    return () => io.disconnect();
  }, []);

  return (
    <a ref={ref} className="cta-float" href={href} tabIndex={-1} aria-hidden="true">
      <MailIcon />
      Email me
    </a>
  );
}

export function MailIcon() {
  return (
    <svg className="mail-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}
