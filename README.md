# Judah Oka — portfolio

Portfolio for Judah Oka, software developer building systems and AI automations for businesses in Abuja. Live at https://judah-develops-portfolio.vercel.app (Vercel deploys from `main`).

Next.js 16 (App Router), plain CSS, no animation library. The sections are a scroll-driven filing cabinet of full-screen folders (`components/CabinetMotion.tsx`); `?static`, reduced motion or a very short screen shows the same content as a plain page.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Where things are

- `lib/content.ts` — all copy and project data. Edit content here.
- `app/page.tsx` — header, hero, cabinet, contact.
- `components/` — the cabinet (`Cabinet`, `CabinetMotion`, `CardVisuals`), hero picture, floating Email button, screenshot viewer.
- `app/globals.css`, `app/cabinet.css` — tokens and layout.
- `app/opengraph-image.tsx`, `app/icon.svg`, `app/sitemap.ts`, `app/robots.ts` — share card, favicon, SEO.
- `CLAUDE.md` — design concept, content rules and project map.
