import Image from "next/image";

/* The picture half of each card: screenshots of the real work. */

export function BrowserShot({
  src,
  label,
  alt,
  focus = "50% 0%",
  phone,
}: {
  src: string;
  label: string;
  alt: string;
  focus?: string;
  /** The same work on a phone, shown on phones instead. */
  phone?: string;
}) {
  return (
    <div className="browser">
      <p className="browser-bar" aria-hidden="true">
        <span className="dots" />
        <span className="browser-url">{label}</span>
      </p>
      {/* Opens the whole screenshot, since the frame may show only part of it. */}
      <a className="browser-view" href={src} target="_blank" rel="noopener" aria-label={`${alt} (opens the full screenshot)`}>
        {/* Both load lazily, and the hidden one is never fetched. */}
        <Image
          className={phone ? "shot-wide" : undefined}
          src={src}
          alt=""
          fill
          sizes="(max-width: 760px) 92vw, (max-aspect-ratio: 4/5) 92vw, 60vw"
          style={{ objectPosition: focus }}
        />
        {phone && <Image className="shot-phone" src={phone} alt="" fill sizes="92vw" style={{ objectPosition: "50% 0%" }} />}
      </a>
    </div>
  );
}
