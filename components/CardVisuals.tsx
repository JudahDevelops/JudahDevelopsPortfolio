import Image from "next/image";
import type { ReactNode } from "react";
import type { NodeKind, Workflow } from "@/lib/workflows";

/*
  The picture half of each card. Screenshots where the work is public,
  drawings built from real data (workflow files, module lists, the method)
  where it is not. Nothing here invents a number.
*/

/* ---------- Builds: the n8n canvas, drawn from the exported workflow ---------- */

type Node = [number, number, NodeKind];

function edgePath([ax, ay]: Node, [bx, by]: Node, ai: 0 | 1) {
  if (ai) {
    // Sub-node (model, memory) feeding up into the AI node above it.
    const sx = ax + 50;
    const sy = ay + 8;
    const tx = bx + 50;
    const ty = by + 100;
    return `M ${sx} ${sy} C ${sx} ${sy - 50}, ${tx} ${ty + 50}, ${tx} ${ty}`;
  }
  const sx = ax + 100;
  const sy = ay + 50;
  const tx = bx;
  const ty = by + 50;
  if (tx >= sx) {
    const c = Math.max(36, (tx - sx) / 2);
    return `M ${sx} ${sy} C ${sx + c} ${sy}, ${tx - c} ${ty}, ${tx} ${ty}`;
  }
  // Loops back to an earlier node: swing under both.
  const low = Math.max(sy, ty) + 150;
  return `M ${sx} ${sy} C ${sx + 160} ${sy}, ${sx + 160} ${low}, ${(sx + tx) / 2} ${low} S ${tx - 160} ${ty}, ${tx} ${ty}`;
}

const marks: Record<NodeKind, ReactNode> = {
  trigger: <path className="wf-mark-fill" d="M42 34 L66 50 L42 66 Z" />,
  ai: (
    <path
      className="wf-mark-fill"
      d="M50 26 C53 43 57 47 74 50 C57 53 53 57 50 74 C47 57 43 53 26 50 C43 47 47 43 50 26 Z"
    />
  ),
  logic: <path className="wf-mark" d="M50 30 L70 50 L50 70 L30 50 Z" />,
  app: <path className="wf-mark" d="M32 40 H68 M32 50 H68 M32 60 H56" />,
  model: <circle className="wf-mark-fill" cx="50" cy="50" r="10" />,
};

function nodeShape(kind: NodeKind) {
  if (kind === "model") return <circle className="wf-body" cx="50" cy="50" r="40" />;
  if (kind === "trigger") {
    return (
      <path
        className="wf-body"
        d="M50 0 H86 A14 14 0 0 1 100 14 V86 A14 14 0 0 1 86 100 H50 A50 50 0 0 1 50 0 Z"
      />
    );
  }
  return <rect className="wf-body" width="100" height="100" rx="16" />;
}

export function WorkflowDiagram({ wf, label }: { wf: Workflow; label: string }) {
  return (
    <div className="wf-canvas">
      <svg
        className="wf"
        viewBox={`0 0 ${wf.w} ${wf.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
      >
        {wf.edges.map(([a, b, ai], i) => (
          <path
            key={i}
            className={ai ? "wf-edge is-ai" : "wf-edge"}
            d={edgePath(wf.nodes[a], wf.nodes[b], ai)}
          />
        ))}
        {wf.nodes.map(([x, y, kind], i) => (
          <g key={i} className={`wf-node is-${kind}`} transform={`translate(${x} ${y})`}>
            {nodeShape(kind)}
            {marks[kind]}
          </g>
        ))}
      </svg>
      <p className="wf-caption" aria-hidden="true">
        n8n, {wf.nodes.length} nodes
      </p>
    </div>
  );
}

/* ---------- Method: where the step sits in the loop ---------- */

export function StepRing({ index, total }: { index: number; total: number }) {
  const R = 112;
  const C = 150;
  const at = (i: number) => {
    const a = (-90 + (360 / total) * i) * (Math.PI / 180);
    return [C + R * Math.cos(a), C + R * Math.sin(a)] as const;
  };
  const [ex, ey] = at(index);
  const large = (360 / total) * index > 180 ? 1 : 0;
  return (
    <div className="ring-wrap">
      <svg className="ring" viewBox="0 0 300 300" aria-hidden="true">
        <circle className="ring-track" cx={C} cy={C} r={R} />
        {index > 0 && (
          <path className="ring-done" d={`M ${C} ${C - R} A ${R} ${R} 0 ${large} 1 ${ex} ${ey}`} />
        )}
        {Array.from({ length: total }, (_, i) => {
          const [x, y] = at(i);
          const state = i < index ? "is-done" : i === index ? "is-now" : "is-next";
          return <circle key={i} className={`ring-dot ${state}`} cx={x} cy={y} r={i === index ? 15 : 7} />;
        })}
        <text className="ring-num" x={C} y={C + 4} textAnchor="middle" dominantBaseline="middle">
          {index + 1}
        </text>
        <text className="ring-of" x={C} y={C + 52} textAnchor="middle">
          of {total}
        </text>
      </svg>
    </div>
  );
}

/* ---------- Clients: the modules the engagement covers ---------- */

export function SystemSketch({
  screen,
  systems,
  stamp,
}: {
  screen: string;
  systems: string[];
  stamp: string;
}) {
  return (
    <div className="sys">
      <div className="sys-window">
        <p className="sys-bar" aria-hidden="true">
          <span className="dots" />
          {screen}
        </p>
        <ul className="sys-list" aria-label="What the system covers">
          {systems.map((s) => (
            <li key={s}>
              <span className="sys-ico" aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </div>
      <p className="stamp" aria-hidden="true">
        {stamp}
      </p>
    </div>
  );
}

/* ---------- Websites ---------- */

export function BrowserShot({
  src,
  domain,
  alt,
  focus = "50% 0%",
}: {
  src: string;
  domain: string;
  alt: string;
  focus?: string;
}) {
  return (
    <div className="browser">
      <p className="browser-bar" aria-hidden="true">
        <span className="dots" />
        <span className="browser-url">{domain}</span>
      </p>
      <div className="browser-view">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 760px) 92vw, 700px"
          style={{ objectPosition: focus }}
        />
      </div>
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

export function TerminalSketch({ command }: { command: string }) {
  return (
    <div className="term" aria-hidden="true">
      <p className="term-bar">
        <span className="dots" />
        claude
      </p>
      <div className="term-body">
        <p>
          <span className="term-prompt">&gt;</span> {command}
        </p>
        <p>
          <span className="term-dot" />
          Skill({command.slice(1)})
        </p>
        <p className="term-dim">Successfully loaded skill</p>
        <p>
          <span className="term-cursor" />
        </p>
      </div>
    </div>
  );
}

/* ---------- Work history ---------- */

export function RoleMark({ initials, when }: { initials: string; when: string }) {
  return (
    <div className="mark" aria-hidden="true">
      <p className="mark-letters">{initials}</p>
      <p className="mark-date">{when}</p>
    </div>
  );
}
