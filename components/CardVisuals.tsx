import Image from "next/image";

/*
  The picture half of each card: screenshots of the real work (client
  demos with names replaced), drawings where there is nothing to show.
*/

/* ---------- Websites ---------- */

export function BrowserShot({
  src,
  label,
  alt,
  focus = "50% 0%",
  zoom = 1,
}: {
  src: string;
  label: string;
  alt: string;
  focus?: string;
  zoom?: number;
}) {
  return (
    <div className="browser">
      <p className="browser-bar" aria-hidden="true">
        <span className="dots" />
        <span className="browser-url">{label}</span>
      </p>
      {/* Opens the whole screenshot, since the frame shows only part of it. */}
      <a className="browser-view" href={src} target="_blank" rel="noopener" aria-label={`${alt} (opens the full screenshot)`}>
        <Image
          src={src}
          alt=""
          fill
          sizes="(max-width: 760px) 92vw, (max-aspect-ratio: 4/5) 92vw, 50vw"
          style={{ objectPosition: focus, transformOrigin: focus, scale: zoom === 1 ? undefined : String(zoom) }}
        />
      </a>
    </div>
  );
}

/** For a site whose public page cannot be captured: its content studio. */
export function StudioSketch({ domain, types }: { domain: string; types: string[] }) {
  return (
    <div className="browser" aria-hidden="true">
      <p className="browser-bar">
        <span className="dots" />
        <span className="browser-url">{domain}/studio</span>
      </p>
      <div className="studio">
        <ul className="studio-types">
          {types.map((t, i) => (
            <li key={t} className={i === 0 ? "is-on" : undefined}>
              {t}
            </li>
          ))}
        </ul>
        <div className="studio-docs">
          {[72, 58, 80, 46, 64].map((w, i) => (
            <span key={i} className="studio-doc">
              <i style={{ width: `${w}%` }} />
              <i style={{ width: `${w * 0.55}%` }} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Tools ---------- */

export function CalendarSketch() {
  // Mon to Fri, blocks as [day, start row, length, tone].
  const blocks: [number, number, number, string][] = [
    [0, 1, 3, "biro"],
    [0, 5, 2, "pink"],
    [1, 0, 2, "yellow"],
    [1, 3, 4, "biro"],
    [2, 2, 2, "pink"],
    [2, 5, 3, "yellow"],
    [3, 0, 3, "biro"],
    [3, 4, 2, "yellow"],
    [4, 1, 2, "pink"],
    [4, 4, 3, "biro"],
  ];
  return (
    <div className="cal" aria-hidden="true">
      {["M", "T", "W", "T", "F"].map((d, i) => (
        <p key={i} className="cal-day" style={{ gridColumn: i + 1 }}>
          {d}
        </p>
      ))}
      {blocks.map(([day, start, len, tone], i) => (
        <span
          key={i}
          className={`cal-block is-${tone}`}
          style={{ gridColumn: day + 1, gridRow: `${start + 2} / span ${len}` }}
        />
      ))}
    </div>
  );
}

/* ---------- Work history ---------- */

export function RoleMark({
  logo,
  initials,
  org,
}: {
  logo?: string;
  initials?: string;
  org: string;
}) {
  return (
    <div className="mark">
      {logo ? (
        // Official logos keep their own proportions, so a plain img.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="mark-logo" src={logo} alt={`${org} logo`} />
      ) : (
        <p className="mark-letters" aria-hidden="true">
          {initials}
        </p>
      )}
    </div>
  );
}
