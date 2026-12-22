import type { CSSProperties } from "react";
import Cabinet from "@/components/Cabinet";
import FloatingEmail, { MailIcon } from "@/components/FloatingEmail";
import HeroObjects from "@/components/HeroObjects";
import ShotViewer from "@/components/ShotViewer";

const EMAIL = "judahdevelops@gmail.com";
// Opens with the first line written, so the message is easy to send.
const WHATSAPP = `https://wa.me/2349035837363?text=${encodeURIComponent("Hi Judah, I saw your website.")}`;
const GITHUB = "https://github.com/JudahDevelops";

// The header's folders, front to back, in cabinet order. Phones use the
// short tab names and drop Contact (the floating Email button does that
// job), so Home and the five sections fit.
const NAV: { id: string; label: string; tone: string; short?: string; wideOnly?: boolean }[] = [
  { id: "projects", label: "Projects", tone: "straw" },
  { id: "websites", label: "Websites", tone: "rose", short: "Sites" },
  { id: "method", label: "Method", tone: "slate" },
  { id: "skills", label: "Skills", tone: "lilac" },
  { id: "experience", label: "Work history", tone: "teal", short: "History" },
  { id: "contact", label: "Contact", tone: "sage", wideOnly: true },
];

function GitHubIcon() {
  return (
    <svg className="gh-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

// Who the page is about, for search engines.
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Judah Oka",
  jobTitle: "Software developer",
  description: "Software developer building systems and AI automations for businesses in Abuja.",
  url: "https://judah-develops-portfolio.vercel.app",
  email: `mailto:${EMAIL}`,
  address: { "@type": "PostalAddress", addressLocality: "Abuja", addressCountry: "NG" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Nile University of Nigeria" },
  sameAs: [GITHUB],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <a className="skip-link" href="#projects">
        Skip to my work
      </a>
      <header className="wrap site-header">
        <a href="#top" className="name" data-tone="manila">
          Home
        </a>
        <nav aria-label="Sections">
          {NAV.map(({ id, label, tone, short, wideOnly }, k) => (
            <a
              key={id}
              href={`#${id}`}
              data-tone={tone}
              className={wideOnly ? "nav-wide" : undefined}
              aria-label={short ? label : undefined}
              style={{ "--k": k } as CSSProperties}
            >
              {short ? (
                <>
                  <span className="nav-full">{label}</span>
                  <span className="nav-short" aria-hidden="true">
                    {short}
                  </span>
                </>
              ) : (
                label
              )}
            </a>
          ))}
        </nav>
        {/* The top edges of the folders the tabs belong to, stacked like the cabinet. */}
        <span className="nav-edges" aria-hidden="true">
          {NAV.map(({ id, tone }, k) => (
            <span key={id} data-tone={tone} style={{ "--k": k } as CSSProperties} />
          ))}
        </span>
      </header>

      <main id="top">
        {/* The front folder, with the name on its label. */}
        <section className="wrap hero" data-tone="manila">
          <div className="hero-copy">
            <p className="hero-name">
              <span className="nf-label">Judah Oka</span>
            </p>
            <h1 className="headline">Software developer building systems and AI automations for businesses in Abuja.</h1>
            <p className="lede">Software that takes over the work your team does by hand.</p>
            <div className="actions" data-tone="sage">
              <a className="btn primary" href={`mailto:${EMAIL}`}>
                <MailIcon />
                Email me
              </a>
              <a className="btn" href={WHATSAPP}>
                <span className="nav-full">Message on WhatsApp</span>
                <span className="nav-short">WhatsApp</span>
              </a>
            </div>
          </div>
          <HeroObjects />
        </section>

        <Cabinet />

        {/* The last folder: contact, in the one colour no section uses. */}
        <section id="contact" className="contact" data-tone="sage">
          <div className="wrap contact-inner">
            <p className="contact-tab" aria-hidden="true">
              Contact
            </p>
            <div className="contact-main">
              <div className="contact-ask">
                <h2 className="h2">What takes up most of your team&apos;s time?</h2>
                <div className="contact-actions">
                  <a className="btn primary" href={`mailto:${EMAIL}`}>
                    <MailIcon />
                    Email me
                  </a>
                  <a className="btn" href={WHATSAPP}>
                    WhatsApp
                  </a>
                  <a className="btn" href={GITHUB}>
                    <GitHubIcon />
                    GitHub
                  </a>
                </div>
                <a className="email" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
                <p className="contact-phone">WhatsApp +234 903 583 7363</p>
              </div>
              <div className="about">
                <h3>About me</h3>
                <p>
                  I&apos;m Judah Oka, a software developer in Abuja. I look at the repetitive work a business does by
                  hand, like chasing invoices, answering the same customer questions or updating spreadsheets, and
                  build software that does it.
                </p>
                <p>
                  I study Computer Science at Nile University of Nigeria. Before consulting I was a frontend developer
                  at Belsoft Systems.
                </p>
              </div>
            </div>
            <footer className="footer small">
              <span>Judah Oka, Abuja</span>
            </footer>
          </div>
        </section>
      </main>
      <FloatingEmail href={`mailto:${EMAIL}`} />
      <ShotViewer />
    </>
  );
}
