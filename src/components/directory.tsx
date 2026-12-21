import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  DEFAULT_INPUTS,
  categoryCounts,
  commercialItems,
  computeMedianMonthly,
  estimateMonthlyCost,
  items,
  ossItems,
  safeExternalHref,
  type CallInputs,
  type CategorySlug,
} from "../lib/catalog";
import { LOCALE_LABELS, SUPPORTED_LOCALES, fmt, localizePath, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { formatCallScale, formatCurrency, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import type { DiscoveredRepo } from "../worker/discovery";
import { FeedbackWidget } from "./feedback";

const SEAT_OPTIONS = [1, 3, 5, 10, 25, 50];
const NUMBER_OPTIONS = [1, 2, 3, 5, 10, 25, 50];
const SMS_OPTIONS = [0, 500, 2500, 10000, 50000];

export function SiteHeader({ locale, barePath, m }: { locale: Locale; barePath: string; m: Messages }) {
  const navLinks = [
    { bare: "/", label: m.navDirectory },
    { bare: "/compare", label: m.navCompare },
    { bare: "/budget", label: m.navBudgets },
    { bare: "/guides", label: m.navGuides },
    { bare: "/pricing", label: m.navPricing },
    { bare: "/export", label: m.navExport },
    { bare: "/submit", label: m.navSubmit },
  ];

  function onLocaleChange(next: string) {
    const loc = next as Locale;
    const target = localizePath(barePath, loc);
    window.location.href = target;
  }

  return (
    <header className="cs-header">
      <div className="cs-header-inner">
        <a href={localizePath("/", locale)} className="cs-brand">
          <span className="cs-badge-mark" aria-hidden="true">CS</span>
          <span>{m.brand}</span>
        </a>
        <nav className="cs-nav" aria-label="Primary">
          {navLinks.map((lnk) => (
            <a
              key={lnk.bare}
              href={localizePath(lnk.bare, locale)}
              className={barePath === lnk.bare || (lnk.bare !== "/" && barePath.startsWith(lnk.bare)) ? "is-active" : undefined}
            >
              {lnk.label}
            </a>
          ))}
        </nav>
        <div className="cs-header-actions">
          <select
            aria-label="Language"
            className="cs-locale-select"
            value={locale}
            onChange={(e) => onLocaleChange(e.target.value)}
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <option key={loc} value={loc}>{LOCALE_LABELS[loc]}</option>
            ))}
          </select>
          <a href={localizePath("/account", locale)} className="cs-btn cs-btn-outline cs-btn-sm">
            {m.navAccount}
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ locale, m }: { locale: Locale; barePath: string; m: Messages }) {
  return (
    <footer className="cs-footer">
      <div className="cs-wrap">
        <div className="cs-footer-top">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="cs-badge-mark" aria-hidden="true">CS</span>
            <strong style={{ color: "var(--cs-ink)", fontSize: 15 }}>{m.brand}</strong>
          </div>
          <div className="cs-footer-links">
            <a href={localizePath("/compare", locale)}>{m.navCompare}</a>
            <a href={localizePath("/budget", locale)}>{m.navBudgets}</a>
            <a href={localizePath("/guides", locale)}>{m.navGuides}</a>
            <a href={localizePath("/pricing", locale)}>{m.navPricing}</a>
            <a href={localizePath("/privacy", locale)}>{m.footerPrivacy}</a>
            <a href={localizePath("/terms", locale)}>{m.footerTerms}</a>
            <a href={localizePath("/refund", locale)}>{m.footerRefund}</a>
            <a href={localizePath("/media-credits", locale)}>{m.footerMedia}</a>
          </div>
        </div>
        <p className="cs-footer-notice">{m.footerNotice}</p>
        <FeedbackWidget locale={locale} />
      </div>
    </footer>
  );
}

export function DirectoryView({ locale, m }: { locale: Locale; m: Messages }) {
  const [inputs, setInputs] = useState<CallInputs>(DEFAULT_INPUTS);
  const [activeCat, setActiveCat] = useState<"all" | CategorySlug>("all");
  const [modelFilter, setModelFilter] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const d = raw as { items?: DiscoveredRepo[] } | null;
        if (d?.items) setDiscovered(d.items);
      })
      .catch(() => {});
  }, []);

  const counts = useMemo(() => categoryCounts(), []);
  const scopedList = useMemo(() => (activeCat === "all" ? items : items.filter((it) => it.cat === activeCat)), [activeCat]);
  const medianStats = useMemo(() => computeMedianMonthly(scopedList.length ? scopedList : items, inputs), [scopedList, inputs]);

  const catLabel = (slug: CategorySlug) => {
    switch (slug) {
      case "voip-ucaas": return m.catVoip;
      case "ccaas": return m.catCcaas;
      case "call-tracking": return m.catTracking;
      case "business-sms": return m.catSms;
      case "voice-sip-api": return m.catApi;
      case "oss-pbx": return m.catOss;
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((it) => {
      if (activeCat !== "all" && it.cat !== activeCat) return false;
      if (modelFilter !== "all" && it.model !== modelFilter) return false;
      if (q) {
        const hay = `${it.name} ${it.slug} ${it.desc} ${it.cat} ${it.license || ""} ${it.rate?.planName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stars") return (b.stars || 0) - (a.stars || 0) || a.name.localeCompare(b.name);
      if (sortBy === "lowest") {
        const ca = estimateMonthlyCost(a, inputs);
        const cb = estimateMonthlyCost(b, inputs);
        return (ca ?? 999999) - (cb ?? 999999) || a.name.localeCompare(b.name);
      }
      if (sortBy === "highest") {
        const ca = estimateMonthlyCost(a, inputs);
        const cb = estimateMonthlyCost(b, inputs);
        return (cb ?? -1) - (ca ?? -1) || a.name.localeCompare(b.name);
      }
      const rank = (x: typeof a) => (x.model === "commercial" || x.model === "freemium" ? 3 : x.model === "oss" ? 2 : 1);
      return rank(b) - rank(a) || a.name.localeCompare(b.name);
    });
  }, [activeCat, modelFilter, query, sortBy, inputs]);

  function toggleCompare(slug: string) {
    setCompareIds((prev) => {
      if (prev.includes(slug)) return prev.filter((x) => x !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      trackEvent("compare_added", { slug });
      return [...prev, slug];
    });
  }

  const compareUrl = `${localizePath("/compare", locale)}?ids=${encodeURIComponent(compareIds.join(","))}`;
  const sampleUrl = `/api/export/workbook?mode=sample&seats=${inputs.seats}&numbers=${inputs.numbers}&sms=${inputs.monthlySms}&cycle=${inputs.cycle}`;

  return (
    <main id="main">
      {/* Editorial Split Hero */}
      <section className="cs-hero">
        <div className="cs-wrap cs-hero-grid">
          <div>
            <div className="cs-eyebrow">{m.eyebrow}</div>
            <h1>{m.heroTitle}</h1>
            <p className="cs-hero-lead">{m.heroSubtitle}</p>
            <div className="cs-hero-facts">
              <div>
                <span className="cs-fact-val">{items.length}</span>
                <span className="cs-fact-label">{m.catAll}</span>
              </div>
              <div>
                <span className="cs-fact-val">{commercialItems.length}</span>
                <span className="cs-fact-label">{m.filterCommercial}</span>
              </div>
              <div>
                <span className="cs-fact-val">{ossItems.length}</span>
                <span className="cs-fact-label">{m.filterOss}</span>
              </div>
            </div>
          </div>

          <aside className="cs-est-panel" aria-label={m.estTitle}>
            <div className="cs-est-head">
              <h2 className="cs-est-title">{m.estTitle}</h2>
              <div className="cs-cycle-toggle" role="group" aria-label={m.estCycle}>
                <button
                  type="button"
                  className={inputs.cycle === "annual" ? "is-on" : undefined}
                  onClick={() => setInputs((p) => ({ ...p, cycle: "annual" }))}
                >
                  {m.cycleAnnual}
                </button>
                <button
                  type="button"
                  className={inputs.cycle === "monthly" ? "is-on" : undefined}
                  onClick={() => setInputs((p) => ({ ...p, cycle: "monthly" }))}
                >
                  {m.cycleMonthly}
                </button>
              </div>
            </div>

            <div className="cs-est-field">
              <label>{m.estSeats}</label>
              <div className="cs-seat-chips">
                {SEAT_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={inputs.seats === n ? "is-on" : undefined}
                    onClick={() => setInputs((p) => ({ ...p, seats: n }))}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="cs-est-row2">
              <div className="cs-est-field" style={{ marginBottom: 0 }}>
                <label htmlFor="cs-num-sel">{m.estNumbers}</label>
                <select
                  id="cs-num-sel"
                  className="cs-select"
                  value={inputs.numbers}
                  onChange={(e) => setInputs((p) => ({ ...p, numbers: Number(e.target.value) }))}
                >
                  {NUMBER_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="cs-est-field" style={{ marginBottom: 0 }}>
                <label htmlFor="cs-sms-sel">{m.estSms}</label>
                <select
                  id="cs-sms-sel"
                  className="cs-select"
                  value={inputs.monthlySms}
                  onChange={(e) => setInputs((p) => ({ ...p, monthlySms: Number(e.target.value) }))}
                >
                  {SMS_OPTIONS.map((n) => <option key={n} value={n}>{n.toLocaleString("en-US")}</option>)}
                </select>
              </div>
            </div>

            <div className="cs-ledger-lines">
              <div className="cs-ledger-line">
                <span style={{ color: "var(--cs-ink-muted)" }}>{formatCallScale(inputs.seats, inputs.numbers, inputs.monthlySms, locale)}</span>
                <span className="cs-ledger-dots" />
                <span className="cs-ledger-val">{inputs.cycle === "annual" ? m.cycleAnnual : m.cycleMonthly}</span>
              </div>
              <div className="cs-ledger-line">
                <span style={{ color: "var(--cs-ink-muted)" }}>{m.estLowestLabel}</span>
                <span className="cs-ledger-dots" />
                <span className="cs-ledger-val">
                  {medianStats.lowest ? `${formatCurrency(medianStats.lowest.cost)} (${medianStats.lowest.name})` : "—"}
                </span>
              </div>
              <div className="cs-ledger-line" style={{ alignItems: "center", paddingTop: 4 }}>
                <span style={{ fontWeight: 700, color: "var(--cs-ink)" }}>{m.estMedianLabel}</span>
                <span className="cs-ledger-big">{formatCurrency(medianStats.median)}</span>
              </div>
            </div>

            <div className="cs-est-actions">
              <a href={localizePath("/pricing", locale)} className="cs-btn cs-btn-cta">{m.estBuyExcel}</a>
              <a href={sampleUrl} className="cs-btn cs-btn-outline">{m.estFreeSample}</a>
            </div>
            <p className="cs-est-note">{m.estMinSeatNote} · {m.estDisclaimer}</p>
          </aside>
        </div>
      </section>

      {/* Main Directory (full-width horizontal tabs, NO left sidebar) */}
      <div className="cs-wrap">
        <div className="cs-cat-strip" role="tablist" aria-label="Categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCat === "all"}
            className={`cs-cat-tab ${activeCat === "all" ? "is-active" : ""}`}
            onClick={() => setActiveCat("all")}
          >
            <span>{m.catAll}</span>
            <span className="cs-cat-count">{items.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={activeCat === c.slug}
              className={`cs-cat-tab ${activeCat === c.slug ? "is-active" : ""}`}
              onClick={() => setActiveCat(c.slug)}
            >
              <span>{catLabel(c.slug)}</span>
              <span className="cs-cat-count">{counts[c.slug] || 0}</span>
            </button>
          ))}
        </div>

        <div className="cs-toolbar">
          <div className="cs-search-wrap">
            <i className="ri-search-line" aria-hidden="true" />
            <input
              type="search"
              className="cs-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={m.searchPlaceholder}
              aria-label={m.searchPlaceholder}
            />
          </div>
          <div className="cs-toolbar-right">
            <span className="cs-match-count">{fmt(m.matchedCount, { count: filtered.length })}</span>
            <select
              className="cs-select"
              style={{ width: "auto" }}
              value={modelFilter}
              onChange={(e) => setModelFilter(e.target.value)}
              aria-label={m.filterAllModels}
            >
              <option value="all">{m.filterAllModels}</option>
              <option value="commercial">{m.filterCommercial}</option>
              <option value="freemium">{m.filterFreemium}</option>
              <option value="oss">{m.filterOss}</option>
              <option value="quote">{m.filterQuote}</option>
            </select>
            <select
              className="cs-select"
              style={{ width: "auto" }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort"
            >
              <option value="featured">{m.sortFeatured}</option>
              <option value="lowest">{m.sortLowest}</option>
              <option value="highest">{m.sortHighest}</option>
              <option value="name">{m.sortName}</option>
              <option value="stars">{m.sortStars}</option>
            </select>
            <div className="cs-view-switch" role="group" aria-label="View mode">
              <button type="button" className={viewMode === "cards" ? "is-on" : undefined} onClick={() => setViewMode("cards")}>
                {m.viewCards}
              </button>
              <button type="button" className={viewMode === "table" ? "is-on" : undefined} onClick={() => setViewMode("table")}>
                {m.viewTable}
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="cs-empty">
            <h3 style={{ margin: "0 0 8px", color: "var(--cs-ink)" }}>{m.emptyTitle}</h3>
            <p style={{ margin: 0, color: "var(--cs-ink-muted)" }}>{m.emptyHint}</p>
          </div>
        ) : viewMode === "cards" ? (
          <div className="cs-card-grid">
            {filtered.map((it) => {
              const est = estimateMonthlyCost(it, inputs);
              const selected = compareIds.includes(it.slug);
              return (
                <article key={it.slug} className="cs-rate-card">
                  <div className="cs-card-top">
                    <img
                      src={`/media/logos/${it.slug}.png`}
                      alt={`${it.name} logo`}
                      className="cs-logo"
                      width={38}
                      height={38}
                      loading="lazy"
                    />
                    <div className="cs-card-title-wrap">
                      <div className="cs-card-title-row">
                        <h3 className="cs-card-name">{it.name}</h3>
                        {it.model === "oss" ? (
                          <span className="cs-pill cs-pill-oss">{it.license || m.ossBadge}</span>
                        ) : it.rate ? (
                          <span className="cs-pill cs-pill-ok">{m.verifiedBadge}</span>
                        ) : (
                          <span className="cs-pill cs-pill-quote">{m.quoteBadge}</span>
                        )}
                      </div>
                      <div className="cs-card-meta">
                        {catLabel(it.cat)}
                        {it.rate ? ` · ${formatUnitLabel(it.rate.unit, m)}` : ""}
                        {it.rate?.minSeats && it.rate.minSeats > 1 ? ` · ${fmt(m.minSeatTag, { count: it.rate.minSeats })}` : ""}
                        {it.stars ? ` · ★${it.stars.toLocaleString("en-US")}` : ""}
                      </div>
                    </div>
                  </div>
                  <p className="cs-card-desc">{it.desc}</p>
                  <div className="cs-card-price-row">
                    <div>
                      <div className="cs-price-main">
                        {est !== null ? `${formatCurrency(est)}${m.perMo}` : m.quoteBadge}
                      </div>
                      <div className="cs-price-sub">
                        {it.rate ? (it.model === "oss" ? m.unitOpenSource : `${it.rate.planName} · ${m.estTeamTotal}`) : catLabel(it.cat)}
                      </div>
                    </div>
                    <div className="cs-card-actions">
                      <button
                        type="button"
                        className={`cs-btn cs-btn-sm ${selected ? "cs-btn-active" : "cs-btn-outline"}`}
                        onClick={() => toggleCompare(it.slug)}
                      >
                        {selected ? m.btnCompared : m.btnCompare}
                      </button>
                      <a href={localizePath(`/tools/${it.slug}`, locale)} className="cs-btn cs-btn-outline cs-btn-sm">
                        {m.btnDetails}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="cs-table-wrap">
            <table className="cs-table">
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Category</th>
                  <th>Billing Model</th>
                  <th>Min Seats</th>
                  <th>{m.estTeamTotal}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((it) => {
                  const est = estimateMonthlyCost(it, inputs);
                  const selected = compareIds.includes(it.slug);
                  return (
                    <tr key={it.slug}>
                      <td>
                        <article className="cs-rate-card cs-table-card-cell">
                          <img src={`/media/logos/${it.slug}.png`} alt={`${it.name} logo`} className="cs-logo" width={32} height={32} loading="lazy" />
                          <div>
                            <div className="cs-card-name" style={{ fontSize: 14 }}>{it.name}</div>
                            <div className="cs-card-meta">{it.rate?.planName || it.license || m.quoteBadge}</div>
                          </div>
                        </article>
                      </td>
                      <td>{catLabel(it.cat)}</td>
                      <td>{it.rate ? formatUnitLabel(it.rate.unit, m) : m.quoteBadge}</td>
                      <td style={{ fontFamily: "var(--cs-font-mono)" }}>{it.rate?.minSeats || 1}</td>
                      <td style={{ fontFamily: "var(--cs-font-mono)", fontWeight: 600, color: "var(--cs-ink)" }}>
                        {est !== null ? `${formatCurrency(est)}${m.perMo}` : "—"}
                      </td>
                      <td>
                        <div className="cs-card-actions">
                          <button
                            type="button"
                            className={`cs-btn cs-btn-sm ${selected ? "cs-btn-active" : "cs-btn-outline"}`}
                            onClick={() => toggleCompare(it.slug)}
                          >
                            {selected ? m.btnCompared : m.btnCompare}
                          </button>
                          <a href={localizePath(`/tools/${it.slug}`, locale)} className="cs-btn cs-btn-outline cs-btn-sm">
                            {m.btnDetails}
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {discovered.length > 0 && (
          <section className="cs-discovery">
            <div className="cs-section-head">
              <h2>{m.discoveryTitle}</h2>
              <p>{m.discoverySubtitle}</p>
            </div>
            <div className="cs-disc-grid">
              {discovered.map((repo) => (
                <div key={repo.slug} className="cs-disc-card">
                  <a href={safeExternalHref(repo.githubUrl)} target="_blank" rel="noopener noreferrer" className="cs-disc-name">
                    {repo.name}
                  </a>
                  <div className="cs-disc-meta">
                    ★{Number(repo.stars || 0).toLocaleString("en-US")} · {repo.license} · {repo.sourceUpdatedAt}
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--cs-ink-muted)", flex: 1 }}>{repo.description}</p>
                  <a href={`${localizePath("/submit", locale)}?claim=${encodeURIComponent(repo.slug)}`} className="cs-btn cs-btn-outline cs-btn-sm" style={{ width: "fit-content" }}>
                    {m.discoveryClaim}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {compareIds.length > 0 && (
        <div className="cs-compare-bar" role="status">
          <span>{fmt(m.compareBarCount, { count: compareIds.length })}</span>
          <button type="button" className="cs-btn cs-btn-cta cs-btn-sm" onClick={() => { window.location.href = compareUrl; }}>
            {m.compareBarOpen}
          </button>
          <button type="button" className="cs-btn cs-btn-outline cs-btn-sm" onClick={() => setCompareIds([])}>
            {m.compareBarClear}
          </button>
        </div>
      )}
    </main>
  );
}
