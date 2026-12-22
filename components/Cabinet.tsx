import type { CSSProperties, ReactNode } from "react";
import { experience, method, projects, sites, skills } from "@/lib/content";
import CabinetMotion from "./CabinetMotion";
import { BrowserShot } from "./CardVisuals";

/*
  Each section is a folder with its cards, after a desk where a shop's paper
  folders sit beside a computer. Without CabinetMotion (no JS, reduced
  motion) the folder stands beside a column of its cards. With it, one sticky
  stage plays it: the real folders start as the heap on the desk, get
  relabelled and file themselves into a stack that fills the screen, each
  folder's cards come out over its lip and lie on its front, and scrolling
  shuffles the front card, then the front folder, to the back.
*/

/** label: its name in the folder's index. visual: the picture half, if any. */
type Card = { key: string; label: string; visual?: ReactNode; body: ReactNode };

type FolderSpec = {
  id: string;
  tab: string;
  short?: string;
  title: string;
  tone: string;
  /** Scroll per shuffle, in viewport heights. */
  step: number;
  /** "wide": picture above text. "list": no picture. */
  layout: "wide" | "list";
  /** Sheet size: shorter sheets for short content, like index cards. */
  size: "full" | "mid";
  noun: string;
  /** What the count on the folder counts, when one sheet holds several things. */
  count?: number;
  /** Its label on the desk, in biro, before it is filed. */
  scrawl: string;
  /** The same record on the computer: lights up as the label is struck out. */
  screen: string;
  cards: Card[];
};

/** What a project is built with, as small typed labels. */
function Stack({ items }: { items?: string[] }) {
  if (!items?.length) return null;
  return (
    <ul className="stack" aria-label="Built with">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

const folders: FolderSpec[] = [
  {
    id: "projects",
    tab: "Projects",
    title: "Projects I've built",
    tone: "straw",
    step: 0.42,
    layout: "wide",
    size: "full",
    noun: "projects",
    scrawl: "Customers",
    screen: "Customers",
    cards: projects.map((t) => ({
      key: t.title,
      label: t.title,
      visual: <BrowserShot {...t.shot} />,
      body: (
        <>
          <h3 className="card-title">{t.title}</h3>
          <p className="card-text">{t.description}</p>
          <Stack items={t.stack} />
          <p className="card-links">
            {t.href && <a href={t.href}>Visit site</a>}
            {t.code && (
              <a href={t.code} aria-label={`View the code for ${t.title}`}>
                View code
              </a>
            )}
          </p>
        </>
      ),
    })),
  },
  {
    id: "websites",
    tab: "Websites",
    short: "Sites",
    title: "Websites and dashboards",
    tone: "rose",
    step: 0.42,
    layout: "wide",
    size: "full",
    noun: "sites",
    scrawl: "Stock count",
    screen: "Stock",
    cards: sites.map((s) => ({
      key: s.title,
      label: s.title,
      visual: <BrowserShot src={s.image} label={s.domain} alt={s.alt} focus={s.focus} phone={s.phone} />,
      body: (
        <>
          <h3 className="card-title">{s.title}</h3>
          <p className="card-text">{s.description}</p>
          <Stack items={s.stack} />
          <p className="card-links">
            <a href={s.href} aria-label={`${s.linkLabel}: ${s.title}`}>
              {s.linkLabel}
            </a>
            {s.code && (
              <a href={s.code} aria-label={`View the code for ${s.title}`}>
                View code
              </a>
            )}
          </p>
        </>
      ),
    })),
  },
  {
    id: "method",
    tab: "Method",
    title: "How a project runs",
    tone: "slate",
    step: 0.3,
    layout: "list",
    size: "mid",
    noun: "steps",
    count: method.length,
    scrawl: "Who owes us",
    screen: "Money owed",
    cards: [
      {
        key: "steps",
        label: "Four steps",
        body: (
          <ol className="steps">
            {method.map((m, i) => (
              <li key={m.step}>
                <span className="steps-num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="card-title">{m.step}</h3>
                <p className="card-text">{m.detail}</p>
              </li>
            ))}
          </ol>
        ),
      },
    ],
  },
  {
    id: "skills",
    tab: "Skills",
    title: "What I build with",
    tone: "lilac",
    step: 0.3,
    layout: "list",
    size: "mid",
    noun: "areas",
    count: skills.length,
    scrawl: "Price list",
    screen: "Prices",
    // Two sheets, so each fits a phone: building, then automating.
    cards: [skills.slice(0, 2), skills.slice(2)].map((groups) => ({
      key: groups[0].area,
      label: groups.map((g) => g.area).join(", "),
      body: (
        <ul className="skills">
          {groups.map((g) => (
            <li key={g.area}>
              <h3 className="skills-area">{g.area}</h3>
              <Stack items={g.tools} />
              <p className="skills-proof">
                See{" "}
                {g.proof.map((p, k) => (
                  <span key={p.href}>
                    {k > 0 && ", "}
                    <a href={p.href}>{p.label}</a>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      ),
    })),
  },
  {
    id: "experience",
    tab: "Work history",
    short: "History",
    title: "Work history",
    tone: "teal",
    step: 0.3,
    layout: "list",
    size: "mid",
    noun: "roles",
    count: experience.length,
    scrawl: "Receipts",
    screen: "Receipts",
    cards: [
      {
        key: "roles",
        label: "Roles",
        body: (
          <ol className="roles">
            {experience.map((x) => (
              <li key={x.org}>
                <span className="role-logo">
                  {/* Official logos keep their own proportions, so a plain img. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.logo} alt="" loading="lazy" />
                </span>
                <div className="role-what">
                  <h3 className="card-title">{x.org}</h3>
                  <p className="card-role">{x.role}</p>
                  <p className="card-text">{x.did}</p>
                </div>
                <p className="role-when">{x.when}</p>
                <a className="role-link" href={x.href}>
                  {x.linkLabel}
                </a>
              </li>
            ))}
          </ol>
        ),
      },
    ],
  },
];

/* The shop's records on one screen: the same five things as the folders,
   each in its folder's colour. Live, each one lights up (data-lit) as its
   folder's label is struck out. */
function Computer() {
  return (
    <div className="pc">
      <div className="pc-screen">
        <ul className="pc-nav">
          {folders.map((f) => (
            <li key={f.id} data-tone={f.tone} data-lit={f.id}>
              {f.screen}
            </li>
          ))}
        </ul>
        <div className="pc-main">
          <div className="pc-sales" data-tone="manila">
            <p className="pc-small">Today&apos;s sales</p>
            <p className="pc-big">₦149,000</p>
            <p className="pc-bars">
              {[38, 52, 30, 64, 46, 72, 58].map((h, i) => (
                <span key={i} style={{ "--h": h } as CSSProperties} />
              ))}
            </p>
          </div>
          <p className="pc-row" data-tone="slate" data-lit="method">
            <span>Mrs Ade owes</span>
            <span className="pc-chip">Reminder sent</span>
          </p>
          <p className="pc-row" data-tone="rose" data-lit="websites">
            <span>Rice 50kg</span>
            <span>11 bags left</span>
          </p>
          <p className="pc-row" data-tone="lilac" data-lit="skills">
            <span>Rice 50kg</span>
            <span>₦48,000 a bag</span>
          </p>
        </div>
      </div>
      <div className="pc-stand" />
    </div>
  );
}

function Desk() {
  return (
    <div className="desk" data-desk>
      <div className="desk-head">
        <h2 className="desk-title">Moving a shop&apos;s paperwork onto one screen</h2>
        {/* For skimmers: the same sheets as a plain page (shown only while the cabinet plays). */}
        <a className="desk-switch" href="?static#projects">
          See all work on one page
        </a>
      </div>
      <div
        className="desk-scene"
        role="img"
        aria-label="A shop's five paper folders, labelled by hand, beside a computer that holds the same five records on one screen"
      >
        <div className="desk-pile" data-pile>
          {/* Drawn pile for the static page; live, the real folders take these places. */}
          <div className="pile-static">
            {folders.map((f, i) => (
              <div key={f.id} className="pile-folder" data-tone={f.tone} style={{ "--k": i } as CSSProperties}>
                <span>{f.scrawl}</span>
              </div>
            ))}
          </div>
          <p className="slip slip-receipt">
            <span>Rice 50kg x 2</span>
            <span>96,000</span>
            <span>Paid cash</span>
          </p>
          <p className="slip slip-note">Call Mrs Ade about the 15k!</p>
        </div>
        <Computer />
      </div>
    </div>
  );
}

export default function Cabinet() {
  return (
    <div className="cabinet" data-cabinet>
      <div className="stage" data-stage style={{ "--tabs": folders.length } as CSSProperties}>
        <Desk />
        {folders.map((f, i) => (
          <FolderFile key={f.id} folder={f} index={i} />
        ))}
      </div>
      {/* On the one-page view (?static): back to the moving cabinet, at the folder in view. */}
      <a className="plain-back" href="?#projects" data-plain-back>
        Back to the folders
      </a>
      <CabinetMotion steps={folders.map((f) => f.step)} />
    </div>
  );
}

function FolderFile({ folder: f, index }: { folder: FolderSpec; index: number }) {
  return (
    <section
      id={f.id}
      className="file"
      data-file
      data-tone={f.tone}
      data-size={f.size}
      aria-labelledby={`${f.id}-title`}
      style={{ "--i": index, "--tab": index } as CSSProperties}
    >
      <div className="folder" data-folder>
        <div className="folder-back" data-back>
          <a className="folder-tab" href={`#${f.id}`} aria-label={f.short ? f.tab : undefined}>
            {f.short ? (
              <>
                <span className="tab-full">{f.tab}</span>
                <span className="tab-short" aria-hidden="true">
                  {f.short}
                </span>
              </>
            ) : (
              f.tab
            )}
          </a>
        </div>
        <div className="folder-front" data-front>
          <p className="folder-scrawl" aria-hidden="true">
            {f.scrawl}
            <svg viewBox="0 0 100 20" preserveAspectRatio="none">
              <path pathLength={1} d="M 2 13 C 24 9, 48 12, 70 8 S 92 10, 98 7" />
            </svg>
          </p>
          <h2 id={`${f.id}-title`} className="folder-title">
            {f.title}
          </h2>
          {f.cards.length > 1 && (
            <ol className="folder-index" aria-label={`${f.tab}: sheets`}>
              {f.cards.map((c, k) => (
                <li key={c.key}>
                  <button type="button" data-goto={k}>
                    {c.label}
                  </button>
                </li>
              ))}
            </ol>
          )}
          <p className="folder-count">
            {f.count ?? f.cards.length} {f.noun}
          </p>
        </div>
      </div>
      <div className="deck" data-deck aria-hidden="true" />
      <ol className="cards">
        {f.cards.map((c) => (
          <li key={c.key} className="card" data-card>
            <article className="card-sheet" data-layout={f.layout}>
              {c.visual && <div className="card-visual">{c.visual}</div>}
              <div className="card-body">{c.body}</div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
