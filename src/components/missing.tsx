import { Link } from "@tanstack/react-router";
import type { Messages } from "../lib/i18n/en";
import { localizePath, type Locale } from "../lib/i18n";

export function MissingView({ locale, m }: { locale: Locale; m: Messages }) {
  const home = localizePath("/", locale);
  return (
    <main id="main" className="cs-wrap" style={{ padding: "56px 20px" }}>
      <div className="cs-empty" style={{ maxWidth: 520, margin: "0 auto" }}>
        <h1 style={{ fontSize: 30, marginBottom: 10 }}>{m.notFoundTitle}</h1>
        <p style={{ color: "var(--cs-ink-muted)", marginBottom: 22 }}>{m.notFoundHint}</p>
        <Link to="/$" params={{ _splat: home.replace(/^\//, "") }} className="cs-btn cs-btn-indigo">
          {m.notFoundBack}
        </Link>
      </div>
    </main>
  );
}

export function MissingPage() {
  return (
    <main id="main" className="cs-wrap" style={{ padding: "56px 20px" }}>
      <div className="cs-empty" style={{ maxWidth: 520, margin: "0 auto" }}>
        <h1 style={{ fontSize: 30, marginBottom: 10 }}>Page not found</h1>
        <p style={{ color: "var(--cs-ink-muted)", marginBottom: 22 }}>
          The route you requested does not exist on CallShearwater.
        </p>
        <a href="/" className="cs-btn cs-btn-indigo">Return to directory</a>
      </div>
    </main>
  );
}
