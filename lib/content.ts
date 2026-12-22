/** A screenshot shown in a browser frame on a card. */
export type Shot = {
  src: string;
  /** What the browser bar says: a domain, or what the screen is. */
  label: string;
  alt: string;
  /** object-position when the frame crops the picture. */
  focus?: string;
  /** The same work on a phone, for phones: 780 wide, taller than it is wide. */
  phone?: string;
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
  image: string;
  /** What the screenshot shows, for its alt text. */
  alt: string;
  /** object-position for the image when cropped. */
  focus?: string;
  /** The site on a phone, for phones. */
  phone?: string;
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
    image: "/work/florecers-store.jpg",
    phone: "/work/florecers-store-phone.jpg",
    alt: "The Florecer's Place store page: outfits with naira prices, and filters for category, price and size",
    stack: ["Next.js", "TypeScript", "Sanity", "Tailwind CSS"],
  },
  {
    title: "The Father's Church",
    description:
      "A church website with sermons, events, locations and a media gallery. The church team keeps it up to date themselves.",
    href: "https://the-fathers-church.vercel.app/home",
    linkLabel: "Visit site",
    domain: "the-fathers-church.vercel.app",
    image: "/work/fathers-church.jpg",
    phone: "/work/fathers-church-phone.jpg",
    alt: "The Father's Church website: the sermon series section, with links to watch and listen",
    stack: ["React", "Sanity", "Bootstrap 5", "React Router"],
    code: "https://github.com/BELSOFT-SYSTEMS/tfc_website",
  },
  {
    title: "Cannon Thoughts With IB",
    description:
      "A site for a leadership coach, with programmes, articles, testimonials and an enquiry form.",
    // Its own domain, cannonthoughtswithib.com, stopped resolving in Dec 2026.
    href: "https://cannon-thoughts.vercel.app/",
    linkLabel: "Visit site",
    domain: "cannon-thoughts.vercel.app",
    image: "/work/cannon-site.jpg",
    phone: "/work/cannon-site-phone.jpg",
    alt: "The Cannon Thoughts home page: the coach's portrait behind the welcome message",
    stack: ["React", "Sanity", "Tailwind CSS", "Framer Motion", "EmailJS"],
  },
  {
    title: "Belsoft admin dashboard",
    description: "An internal dashboard for tracking jobs, accounts and how the team is doing.",
    href: "https://github.com/JudahDevelops/belsoftLandingPage",
    linkLabel: "View code",
    domain: "Belsoft admin",
    image: "/work/belsoft-admin.jpg",
    phone: "/work/belsoft-admin-phone.jpg",
    alt: "The Belsoft dashboard: monthly revenue, users and disputes",
    stack: ["React", "TypeScript", "Vite"],
  },
];

export type Project = {
  title: string;
  description: string;
  shot: Shot;
  stack: string[];
  /** The running product, when anyone can open it. */
  href?: string;
  /** Public code. */
  code?: string;
};

export const projects: Project[] = [
  {
    title: "Study Hub",
    // The counts are the ones on Study Hub's own landing page (Dec 2026).
    description:
      "A study site for students at my university, live now. It turns lecture notes into 308 short interactive lessons and 1,445 past and practice questions across six courses, with labs that run real C code in the browser.",
    shot: {
      src: "/work/study-hub.jpg",
      phone: "/work/study-hub-phone.jpg",
      label: "nile-study-hub.vercel.app",
      alt: "Study Hub's landing page, with a course list and a marked practice question on two phones",
      focus: "0% 0%",
    },
    stack: ["React", "TypeScript", "Vite", "Supabase", "PostgreSQL", "Vercel"],
    href: "https://nile-study-hub.vercel.app/welcome",
  },
  {
    title: "Timeblock",
    description:
      "A calendar for planning the day in blocks. Every event opens into its own page of notes, and it stays in sync with Google Calendar both ways. Still in development.",
    shot: {
      src: "/work/timeblock.jpg",
      phone: "/work/timeblock-phone.jpg",
      label: "Timeblock",
      alt: "Timeblock's week view with a sample week of classes, client work and reviews",
      focus: "0% 0%",
    },
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Drizzle ORM", "TanStack Query"],
    code: "https://github.com/JudahDevelops/timeblock",
  },
  {
    title: "Group 39 Learn",
    description:
      "A coding course for my university project group, so everyone can help build our hostel management system. It has short lessons, quizzes and workshops where the code runs in the browser. Still in development.",
    shot: {
      src: "/work/learning-platform.jpg",
      label: "Group 39 Learn",
      alt: "A workshop step: instructions, a code editor and a live preview of a cafeteria menu",
      focus: "0% 0%",
    },
    stack: ["React", "TypeScript", "Vite", "Supabase", "CodeMirror", "Playwright"],
    code: "https://github.com/JudahDevelops/group39-learn",
  },
  {
    title: "This site",
    description:
      "The page you are on. The filing cabinet is my own scroll-driven code, with no animation library, and it falls back to a plain layout when motion is turned off.",
    shot: {
      src: "/work/this-site.jpg",
      phone: "/work/this-site-phone.jpg",
      label: "This site",
      alt: "This site's desk: a heap of labelled paper folders beside a computer holding the same records",
    },
    stack: ["Next.js", "TypeScript", "CSS"],
    code: "https://github.com/JudahDevelops/JudahDevelopsPortfolio",
  },
];

export type Role = {
  org: string;
  role: string;
  when: string;
  /** One line on the work itself. */
  did: string;
  /** Official logo, from the organisation's own site or code. */
  logo: string;
  href: string;
  linkLabel: string;
};

export const experience: Role[] = [
  {
    org: "Multonion",
    role: "Systems and AI automations",
    when: "2026",
    did: "Built systems and automations for an online marketplace for African trade.",
    logo: "/logos/multonion.svg",
    href: "https://www.multonion.com/",
    linkLabel: "multonion.com",
  },
  {
    org: "Belsoft Systems",
    role: "Frontend developer",
    when: "Jul 2025 to Jun 2026",
    did: "Built client websites and the admin dashboard, all four in the Websites folder.",
    logo: "/logos/belsoft.png",
    href: "https://www.belsoftsystems.com/",
    linkLabel: "belsoftsystems.com",
  },
  {
    org: "Nile University of Nigeria",
    role: "BSc Computer Science",
    when: "In progress",
    did: "Built Study Hub here, for students across six courses.",
    logo: "/logos/nile.svg",
    href: "https://nile-study-hub.vercel.app/welcome",
    linkLabel: "Study Hub",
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
