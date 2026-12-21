import { useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, items, pricedItems } from "../lib/catalog";
import { localizePath, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { trackEvent } from "../lib/telemetry";

interface Overview {
  loggedIn: boolean;
  email?: string;
  active?: boolean;
}

export function PricingView({ locale, m }: { locale: Locale; m: Messages }) {
  const [ov, setOv] = useState<Overview>({ loggedIn: false });
  const [busy, setBusy] = useState("");

  useEffect(() => {
    fetch("/api/account/overview").then((r) => (r.ok ? r.json() : null)).then((raw) => { const d = raw as Overview | null; if (d) setOv(d); }).catch(() => {});
  }, []);

  function openGoogleSignIn() {
    const back = typeof window !== "undefined" ? window.location.href : "https://callshearwater.windseed.app/pricing";
    window.location.href = `https://windseed.app/api/account/google/start?productId=call-shearwater-dir&returnTo=${encodeURIComponent(back)}`;
  }

  async function startCheckout(planSlug: "pro" | "featured") {
    setBusy(planSlug);
    trackEvent("checkout_started", { planSlug });
    try {
      const resp = await fetch("/api/account/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug, returnTo: `${window.location.origin}${localizePath("/export", locale)}` }),
      });
      if (resp.status === 401) {
        openGoogleSignIn();
        return;
      }
      const data = (await resp.json()) as { checkoutUrl?: string };
      if (data.checkoutUrl) window.location.href = data.checkoutUrl;
    } finally {
      setBusy("");
    }
  }

  return (
    <main id="main">
      <section className="cs-page-head">
        <div className="cs-wrap">
          <h1>{m.pricingTitle}</h1>
          <p>{m.pricingSubtitle}</p>
          {!ov.loggedIn && (
            <div style={{ marginTop: 16 }}>
              <button type="button" className="cs-btn cs-btn-outline" onClick={openGoogleSignIn}>
                <i className="ri-google-fill" aria-hidden="true" />
                <span>{m.navSignIn} with Google</span>
              </button>
            </div>
          )}
        </div>
      </section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-price-grid">
          <div className="cs-price-card">
            <h2 style={{ margin: 0, color: "var(--cs-ink)", fontSize: 20 }}>{m.pricingFreeTitle}</h2>
            <div className="cs-price-num">$0</div>
            <p style={{ margin: 0, color: "var(--cs-ink-muted)", flex: 1 }}>{m.pricingFreeDesc}</p>
            <a href="/api/export/workbook?mode=sample" className="cs-btn cs-btn-outline">{m.exportSampleBtn}</a>
          </div>

          <div className="cs-price-card is-featured">
            <h2 style={{ margin: 0, color: "var(--cs-ink)", fontSize: 20 }}>{m.pricingProTitle}</h2>
            <div className="cs-price-num">$12 <span style={{ fontSize: 13, fontWeight: 500, color: "var(--cs-ink-muted)" }}>{m.pricingOneTime}</span></div>
            <p style={{ margin: 0, color: "var(--cs-ink-muted)", flex: 1 }}>{m.pricingProDesc}</p>
            {ov.active ? (
              <a href="/api/export/workbook?mode=pro" className="cs-btn cs-btn-cta">{m.exportProBtn}</a>
            ) : (
              <button type="button" className="cs-btn cs-btn-cta" disabled={busy === "pro"} onClick={() => startCheckout("pro")}>
                {busy === "pro" ? "..." : m.exportUnlockBtn}
              </button>
            )}
          </div>

          <div className="cs-price-card">
            <h2 style={{ margin: 0, color: "var(--cs-ink)", fontSize: 20 }}>{m.pricingFeaturedTitle}</h2>
            <div className="cs-price-num">$29 <span style={{ fontSize: 13, fontWeight: 500, color: "var(--cs-ink-muted)" }}>{m.pricingOneTime}</span></div>
            <p style={{ margin: 0, color: "var(--cs-ink-muted)", flex: 1 }}>{m.pricingFeaturedDesc}</p>
            <a href={localizePath("/submit", locale)} className="cs-btn cs-btn-indigo">{m.submitFeaturedBtn}</a>
          </div>
        </div>
        <div className="cs-wrap" style={{ marginTop: 24 }}>
          <div className="cs-note-box">{m.footerNotice}</div>
        </div>
      </section>
    </main>
  );
}

export function ExportView({ locale, m }: { locale: Locale; m: Messages }) {
  const [seats, setSeats] = useState(5);
  const [numbers, setNumbers] = useState(3);
  const [sms, setSms] = useState(2500);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [active, setActive] = useState(false);

  useEffect(() => {
    fetch("/api/account/overview").then((r) => (r.ok ? r.json() : null)).then((raw) => { const d = raw as Overview | null; if (d?.active) setActive(true); }).catch(() => {});
  }, []);

  const qs = `seats=${seats}&numbers=${numbers}&sms=${sms}&cycle=${cycle}`;
  return (
    <main id="main">
      <section className="cs-page-head">
        <div className="cs-wrap"><h1>{m.exportTitle}</h1><p>{m.exportSubtitle}</p></div>
      </section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-panel" style={{ maxWidth: 680 }}>
          <div className="cs-est-row2">
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600, fontSize: 13.5 }}>
              {m.estSeats}
              <input type="number" min={1} max={500} value={seats} onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))} className="cs-select" />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600, fontSize: 13.5 }}>
              {m.estNumbers}
              <input type="number" min={1} max={500} value={numbers} onChange={(e) => setNumbers(Math.max(1, Number(e.target.value) || 1))} className="cs-select" />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600, fontSize: 13.5 }}>
              {m.estSms}
              <input type="number" min={0} max={1000000} value={sms} onChange={(e) => setSms(Math.max(0, Number(e.target.value) || 0))} className="cs-select" />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontWeight: 600, fontSize: 13.5 }}>
              {m.estCycle}
              <select value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")} className="cs-select">
                <option value="annual">{m.cycleAnnual}</option>
                <option value="monthly">{m.cycleMonthly}</option>
              </select>
            </label>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 18 }}>
            <a href={`/api/export/workbook?mode=sample&${qs}`} className="cs-btn cs-btn-outline">{m.exportSampleBtn}</a>
            {active ? (
              <a href={`/api/export/workbook?mode=pro&${qs}`} className="cs-btn cs-btn-cta">{m.exportProBtn}</a>
            ) : (
              <a href={localizePath("/pricing", locale)} className="cs-btn cs-btn-cta">{m.exportUnlockBtn}</a>
            )}
          </div>
          <p className="cs-est-note" style={{ marginTop: 16 }}>
            {items.length} tools · {pricedItems.length} verified rate cards & OSS repositories. {m.estDisclaimer}
          </p>
        </div>
      </section>
    </main>
  );
}

export function SubmitView({ locale, m }: { locale: Locale; m: Messages }) {
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [category, setCategory] = useState("voip-ucaas");
  const [pricingModel, setPricingModel] = useState("commercial");
  const [startingPrice, setStartingPrice] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [msg, setMsg] = useState("");

  async function submitForm(tier: "free" | "featured", e?: FormEvent) {
    e?.preventDefault();
    setMsg("");
    const resp = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolName: name, website, category, pricingModel, startingPrice, contactEmail: email, summary, tier }),
    });
    if (!resp.ok) {
      setMsg("Please check all required fields (HTTPS URL and summary >= 10 chars).");
      return;
    }
    trackEvent("vendor_submitted", { tier });
    if (tier === "featured") {
      const ck = await fetch("/api/account/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planSlug: "featured", returnTo: `${window.location.origin}${localizePath("/export", locale)}` }),
      });
      if (ck.status === 401) {
        window.location.href = `https://windseed.app/api/account/google/start?productId=call-shearwater-dir&returnTo=${encodeURIComponent(window.location.href)}`;
        return;
      }
      const d = (await ck.json()) as { checkoutUrl?: string };
      if (d.checkoutUrl) { window.location.href = d.checkoutUrl; return; }
    }
    setMsg("Submission received. Our editorial team will verify the pricing page.");
    setName(""); setWebsite(""); setSummary(""); setStartingPrice("");
  }

  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{m.submitTitle}</h1><p>{m.submitSubtitle}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap">
          <form className="cs-panel cs-form" onSubmit={(e) => submitForm("free", e)}>
            <label>{m.submitName}<input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>{m.submitWebsite}<input required type="url" placeholder="https://example.com" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
            <label>{m.submitCategory}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.en}</option>)}
              </select>
            </label>
            <label>{m.submitPricingModel}
              <select value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
                <option value="commercial">{m.filterCommercial}</option>
                <option value="freemium">{m.filterFreemium}</option>
                <option value="oss">{m.filterOss}</option>
                <option value="quote">{m.filterQuote}</option>
              </select>
            </label>
            <label>{m.submitPrice}<input placeholder="$19/user/mo annual" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} /></label>
            <label>{m.submitEmail}<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>{m.submitSummary}<textarea required minLength={10} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button type="submit" className="cs-btn cs-btn-outline">{m.submitFreeBtn}</button>
              <button type="button" className="cs-btn cs-btn-cta" onClick={() => submitForm("featured")}>{m.submitFeaturedBtn}</button>
            </div>
            {msg && <p style={{ margin: 0, color: "var(--cs-ink)", fontSize: 13.5 }}>{msg}</p>}
          </form>
        </div>
      </section>
    </main>
  );
}

export function AccountView({ locale, m }: { locale: Locale; m: Messages }) {
  const [ov, setOv] = useState<Overview>({ loggedIn: false });
  useEffect(() => {
    fetch("/api/account/overview").then((r) => (r.ok ? r.json() : null)).then((raw) => { const d = raw as Overview | null; if (d) setOv(d); }).catch(() => {});
  }, []);

  async function signOut() {
    await fetch("/api/account/logout", { method: "POST" });
    window.location.reload();
  }

  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{m.accountTitle}</h1><p>{m.accountSubtitle}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-panel" style={{ maxWidth: 640 }}>
          {ov.loggedIn ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div><strong>Signed in as:</strong> {ov.email}</div>
              <div><strong>Excel Workbook Access:</strong> {ov.active ? "Active ($12 Pro unlocked)" : "Free sample only"}</div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href={localizePath("/export", locale)} className="cs-btn cs-btn-cta">{m.navExport}</a>
                <button type="button" className="cs-btn cs-btn-outline" onClick={signOut}>{m.navSignOut}</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ margin: 0, color: "var(--cs-ink-muted)" }}>Sign in with Google via Windseed to access purchased Excel workbooks and saved seat/SMS presets.</p>
              <a
                href={`https://windseed.app/api/account/google/start?productId=call-shearwater-dir&returnTo=${encodeURIComponent(typeof window !== "undefined" ? window.location.href : "https://callshearwater.windseed.app/account")}`}
                className="cs-btn cs-btn-indigo"
                style={{ width: "fit-content" }}
              >
                {m.navSignIn} with Google
              </a>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export function LegalView({ kind, m }: { kind: "privacy" | "terms" | "refund" | "media-credits"; m: Messages }) {
  const titles = { privacy: m.footerPrivacy, terms: m.footerTerms, refund: m.footerRefund, "media-credits": m.footerMedia };
  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{titles[kind]}</h1></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-panel" style={{ maxWidth: 780 }}>
          {kind === "privacy" && (<><p>CallShearwater stores only essential account identifiers (via Windseed Google Sign-In), user-submitted tool records, and aggregate anonymous traffic metrics.</p><p>We never sell email addresses or telecom budget inputs to third parties.</p></>)}
          {kind === "terms" && (<><p>All published pricing rates and open-source licenses are provided as informational procurement references only. Verify live vendor quotes and local regulations prior to signing agreements.</p><p>{m.footerNotice}</p></>)}
          {kind === "refund" && (<><p>Digital Excel workbook purchases ($12 one-time) are delivered instantly. If a downloaded file is corrupted or does not match the stated catalog, contact us within 14 days for a full refund or replacement.</p><p>Featured vendor review fees ($29) cover editorial verification effort once started.</p></>)}
          {kind === "media-credits" && (<><p>All product icons and website preview thumbnails are cached locally from publicly accessible vendor homepages or official GitHub repositories strictly for directory identification and comparison.</p></>)}
        </div>
      </section>
    </main>
  );
}
