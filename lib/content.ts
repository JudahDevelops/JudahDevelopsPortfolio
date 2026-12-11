/** A screenshot shown in a browser frame on a card. */
export type Shot = {
  src: string;
  /** What the browser bar says: a domain, or what the screen is. */
  label: string;
  alt: string;
  /** object-position when the frame crops the picture. */
  focus?: string;
  /** Enlarges the picture about `focus`, so the part that proves the work is readable. */
  zoom?: number;
};

export const method: { step: string; detail: string }[] = [
  {
    step: "Understand",
    detail: "I spend time with the people doing the work and learn how the business really runs.",
  },
  {
    step: "Map",
    detail: "I write down every task done by hand: who does it, how often, and where it gets stuck.",
  },
  {
    step: "Build",
    detail: "I build the system and test it on your own records before you commit to anything.",
  },
  {
    step: "Train",
    detail: "Your team learns to run it, and it goes into daily use one phase at a time.",
  },
];

export type Site = {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  /** Shown in the browser bar on the card. */
  domain: string;
  /** Screenshot or photo; without one the card draws the site's editor. */
  image?: string;
  /** object-position for the image when cropped. */
  focus?: string;
  stack: string[];
  /** Public code, when the site's link is the live site. */
  code?: string;
};

export const sites: Site[] = [
  {
    title: "Florecer's Place",
    description:
      "An online store for a Nigerian fashion brand. It takes payments, shows prices in naira and dollars, and the brand edits its own pages without a developer.",
    href: "https://www.florecersplace.com/",
    linkLabel: "Visit site",
    domain: "florecersplace.com",
    image: "/work/florece.jpg",
    stack: ["Next.js", "TypeScript", "Sanity", "Tailwind CSS"],
  },
  {
    title: "Cannon Thoughts With IB",
    description:
      "A site for a leadership coach, with programmes, articles, testimonials and an enquiry form.",
    href: "https://www.cannonthoughtswithib.com/",
    linkLabel: "Visit site",
    domain: "cannonthoughtswithib.com",
    image: "/work/cannon.jpg",
    focus: "50% 24%",
    stack: ["React", "Sanity", "Tailwind CSS", "Framer Motion", "EmailJS"],
  },
  {
    title: "The Father's Church",
    description:
      "A church website with sermons, events and a media gallery. The church team keeps it up to date themselves.",
    href: "https://github.com/BELSOFT-SYSTEMS/tfc_website",
    linkLabel: "View code",
    domain: "the-fathers-church.vercel.app",
    stack: ["React", "Sanity", "Bootstrap 5", "React Router"],
  },
  {
    title: "Belsoft admin dashboard",
    description: "An internal dashboard for tracking jobs, accounts and how the team is doing.",
    href: "https://github.com/JudahDevelops/belsoftLandingPage",
    linkLabel: "View code",
    domain: "belsoft-landing-page-ashen.vercel.app",
    image: "/work/belsoft-dashboard.jpg",
    stack: ["React", "TypeScript", "Vite"],
  },
];

export type Tool = {
  title: string;
  description: string;
  /** Without a screenshot the card draws a calendar. */
  shot?: Shot;
  stack: string[];
  /** Public code. */
  code: string;
};

export const tools: Tool[] = [
  {
    title: "Group 39 Learn",
    description:
      "A coding course I'm building for my university project group, so everyone can help build our hostel management system. It has short lessons, quizzes and workshops where the code runs in the browser. Still in development.",
    shot: {
      src: "/work/learning-platform.jpg",
      label: "Group 39 Learn",
      alt: "A workshop step: instructions, a code editor and a live preview of a cafeteria menu",
      focus: "50% 30%",
      zoom: 1.3,
    },
    stack: ["React", "TypeScript", "Vite", "Supabase", "CodeMirror", "Playwright"],
    code: "https://github.com/JudahDevelops/group39-learn",
  },
  {
    title: "Timeblock",
    description:
      "A calendar for planning the day in blocks. Every event opens into its own page of notes, and it stays in sync with Google Calendar both ways. Still in development.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Drizzle ORM", "TanStack Query"],
    code: "https://github.com/JudahDevelops/timeblock",
  },
  {
    title: "This site",
    description:
      "The page you are on. The filing cabinet is my own scroll-driven code, with no animation library, and it falls back to a plain layout when motion is turned off.",
    shot: {
      src: "/work/portfolio.jpg",
      label: "This site",
      alt: "This site's first screen: the name on a folder, the headline and the paper notes beside the same jobs as system cards",
    },
    stack: ["Next.js", "TypeScript", "CSS"],
    code: "https://github.com/JudahDevelops/JudahDevelopsPortfolio",
  },
];

export type Role = {
  org: string;
  role: string;
  when: string;
  /** Official logo; without one the card shows initials. */
  logo?: string;
  initials?: string;
  href?: string;
  linkLabel?: string;
};

export const experience: Role[] = [
  {
    org: "Multonion",
    role: "Building systems and AI automations",
    when: "2026 to present",
    logo: "/logos/multonion.svg",
    href: "https://www.multonion.com/",
    linkLabel: "multonion.com",
  },
  {
    org: "Belsoft Systems",
    role: "Frontend developer",
    when: "Jul 2025 to Jun 2026",
    logo: "/logos/belsoft.png",
    href: "https://www.belsoftsystems.com/",
    linkLabel: "belsoftsystems.com",
  },
  {
    org: "Nile University of Nigeria",
    role: "BSc Computer Science",
    when: "In progress",
    logo: "/logos/nile.svg",
  },
];

export type SkillGroup = {
  area: string;
  tools: string[];
  /** Where it shows on this page, or public code. */
  proof: { label: string; href: string }[];
};

export const skills: SkillGroup[] = [
  {
    area: "Frontend",
    tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Framer Motion", "Bootstrap 5"],
    proof: [
      { label: "Websites", href: "#websites" },
      { label: "This site's code", href: "https://github.com/JudahDevelops/JudahDevelopsPortfolio" },
    ],
  },
  {
    area: "Backend and data",
    tools: ["Supabase", "PostgreSQL", "Drizzle ORM", "SQLite", "Python", "FastAPI", "SQLAlchemy"],
    proof: [{ label: "Timeblock's code", href: "https://github.com/JudahDevelops/timeblock" }],
  },
  {
    area: "Automation",
    tools: ["n8n", "API integrations", "Apollo.io", "Google Sheets", "Gmail", "HubSpot", "Slack"],
    proof: [{ label: "Six public workflows", href: "https://github.com/JudahDevelops?tab=repositories&q=n8n" }],
  },
  {
    area: "AI",
    tools: ["Claude", "GPT", "DeepSeek", "Classifying messages", "Lead enrichment"],
    proof: [{ label: "Reply classifier workflow", href: "https://github.com/JudahDevelops/n8n-gmail-reply-classifier-crm-router" }],
  },
  {
    area: "Testing and tools",
    tools: ["Git", "GitHub Actions", "Playwright", "Vitest", "pytest", "Vite", "Sanity"],
    proof: [{ label: "Group 39 Learn's code", href: "https://github.com/JudahDevelops/group39-learn" }],
  },
];
