import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Judah Oka" };

export default function NotFound() {
  return (
    <main className="wrap lost">
      <div className="name-folder" data-tone="manila">
        <span className="nf-sheet" aria-hidden="true" />
        <p className="nf-front">
          <span className="nf-label">404</span>
        </p>
      </div>
      <h1 className="headline">Page not found</h1>
      <p className="lede">The link may be old or mistyped.</p>
      <div className="actions">
        <Link className="btn" href="/">
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
