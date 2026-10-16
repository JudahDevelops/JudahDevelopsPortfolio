import type { CSSProperties, ReactNode } from "react";
import {
  builds,
  engagements,
  experience,
  method,
  sites,
  tools,
} from "@/lib/content";
import { workflows } from "@/lib/workflows";
import CabinetMotion from "./CabinetMotion";
import {
  BrowserShot,
  CalendarSketch,
  RoleMark,
  StepRing,
  StudioSketch,
  SystemSketch,
  TerminalSketch,
  WorkflowDiagram,
} from "./CardVisuals";

/*
  Each section is a folder on the left with its cards beside it. Without
  CabinetMotion (no JS, reduced motion) that is the whole layout. With it,
  the folders stack in a sticky stage, each folder's cards slide out to the
  right together, and scrolling shuffles the front card to the back.
*/

type Card = { key: string; visual: ReactNode; body: ReactNode };

type FolderSpec = {
  id: string;
  tab: string;
  short?: string;
  title: string;
  intro?: string;
  tone: string;
  /** Scroll per shuffle, in viewport heights. */
  step: number;
  /** "split": picture beside text. "wide": picture above text. */
  layout: "split" | "wide";
  /** Sheet size: short sheets for short content, like index cards. */
  size: "full" | "mid" | "small";
  noun: string;
  cards: Card[];
};

const sheets = ["white", "pink", "yellow"];

const initials: Record<string, string> = {
  Multonion: "M",
  Independent: "JO",
  "Belsoft Systems": "B",
  "Nile University of Abuja": "NU",
};

const folders: FolderSpec[] = [
  {
    id: "clients",
    tab: "Clients",
    title: "Who I'm working with",
    intro:
      "Clients are described by sector, not name. Every engagement starts in the room with the people doing the work, before anything gets built.",
    tone: "manila",
    step: 0.72,
    layout: "split",
    size: "full",
    noun: "case files",
    cards: engagements.map((e) => ({
      key: e.who,
      visual: <SystemSketch screen={e.screen} systems={e.systems} stamp={e.stamp} />,
      body: (
        <>
          <h3 className="card-title">{e.who}</h3>
          <p className="card-meta">
            {e.where} · {e.role}
          </p>
          <p className="card-text">{e.summary}</p>
          <p className="card-foot">{e.status}</p>
        </>
      ),
    })),
  },
  {
    id: "method",
    tab: "Method",
    title: "How an engagement runs",
    intro:
      "The same ten steps for every client. Each phase goes into daily use before the next one starts.",
    tone: "slate",
    step: 0.3,
    layout: "split",
    size: "mid",
    noun: "steps",
    cards: method.map((m, i) => ({
      key: m.step,
      visual: <StepRing index={i} total={method.length} />,
      body: (
        <>
          <p className="card-meta">Step {i + 1}</p>
          <h3 className="card-title card-title-lg">{m.step}</h3>
          <p className="card-text card-text-lg">{m.detail}</p>
          {i < method.length - 1 ? (
            <p className="card-foot card-foot-quiet">Next: {method[i + 1].step}</p>
          ) : (
            <p className="card-foot card-foot-quiet">Then back to step 1 for the next process</p>
          )}
        </>
      ),
    })),
  },
  {
    id: "builds",
    tab: "Builds",
    title: "Automations you can open",
    intro:
      "Public n8n workflows, drawn from their own files. Each repository has the workflow to import; the first three have recorded demos.",
    tone: "sage",
    step: 0.5,
    layout: "wide",
    size: "full",
    noun: "workflows",
    cards: builds.map((b) => {
      const wf = workflows[b.github.split("/").pop() ?? ""];
      return {
        key: b.title,
        visual: wf && (
          <WorkflowDiagram wf={wf} label={`The ${b.title.toLowerCase()} workflow in n8n`} />
        ),
        body: (
          <>
            <h3 className="card-title">{b.title}</h3>
            <p className="card-text">{b.description}</p>
            <ul className="chips" aria-label="Tools">
              {b.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="card-links">
              <a href={b.github}>Workflow on GitHub</a>
              {b.demo && <a href={b.demo}>Watch demo</a>}
            </p>
          </>
        ),
      };
    }),
  },
  {
    id: "websites",
    tab: "Websites",
    short: "Sites",
    title: "Websites and dashboards",
    intro: "Shipped for clients at Belsoft Systems, from design through deployment.",
    tone: "rose",
    step: 0.5,
    layout: "wide",
    size: "full",
    noun: "sites",
    cards: sites.map((s) => ({
      key: s.title,
      visual: s.image ? (
        <BrowserShot
          src={s.image}
          domain={s.domain}
          alt={`${s.title}, home page`}
          focus={s.focus}
        />
      ) : (
        <StudioSketch domain={s.domain} types={["Sermons", "Events", "Gallery", "Bulletin"]} />
      ),
      body: (
        <>
          <h3 className="card-title">{s.title}</h3>
          <p className="card-text">{s.description}</p>
          <ul className="chips" aria-label="Built with">
            {s.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="card-links">
            <a href={s.href}>{s.linkLabel}</a>
          </p>
        </>
      ),
    })),
  },
  {
    id: "tools",
    tab: "Tools",
    title: "Things I build for myself",
    tone: "straw",
    step: 0.46,
    layout: "split",
    size: "mid",
    noun: "tools",
    cards: tools.map((t) => ({
      key: t.title,
      visual: t.command ? <TerminalSketch command={t.command} /> : <CalendarSketch />,
      body: (
        <>
          <h3 className="card-title">{t.title}</h3>
          <p className="card-text">{t.description}</p>
          {t.href && (
            <p className="card-links">
              <a href={t.href}>View on GitHub</a>
            </p>
          )}
        </>
      ),
    })),
  },
  {
    id: "experience",
    tab: "Work history",
    short: "History",
    title: "Work history",
    tone: "teal",
    step: 0.42,
    layout: "split",
    size: "small",
    noun: "roles",
    cards: experience.map((x) => ({
      key: x.org,
      visual: <RoleMark initials={initials[x.org] ?? x.org[0]} when={x.when} />,
      body: (
        <>
          <h3 className="card-title">{x.org}</h3>
          <p className="card-meta">{x.when}</p>
          <p className="card-role">{x.role}</p>
          {x.detail && <p className="card-text">{x.detail}</p>}
        </>
      ),
    })),
  },
];

export default function Cabinet() {
  return (
    <div className="cabinet" data-cabinet>
      <div className="stage" data-stage>
        {folders.map((f, i) => (
          <FolderFile key={f.id} folder={f} index={i} />
        ))}
      </div>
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
      style={{ "--i": index, "--tab": index % 3 } as CSSProperties}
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
          <div className="folder-label">
            <h2 id={`${f.id}-title`} className="folder-title">
              {f.title}
            </h2>
            {f.intro && <p className="folder-intro">{f.intro}</p>}
          </div>
          <p className="folder-count">
            {f.cards.length} {f.noun}
          </p>
        </div>
      </div>
      <div className="deck" data-deck aria-hidden="true" />
      <ol className="cards">
        {f.cards.map((c, k) => (
          <li key={c.key} className="card" data-card data-sheet={sheets[k % 3]}>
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
