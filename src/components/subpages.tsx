import { useEffect, useMemo, useState } from "react";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES, type BudgetScenario, type ComparePair } from "../data/collections";
import { bySlug, commercialItems, computeMedianMonthly, estimateMonthlyCost, items, safeExternalHref, type CallInputs } from "../lib/catalog";
import { localizePath, type Locale } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { formatCallScale, formatCurrency, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface GuideContent {
  slug: string;
  title: string;
  summary: string;
  publishedDate: string;
  sections: Array<{ heading: string; paragraphs?: string[]; bullets?: string[]; table?: { headers: string[]; rows: string[][] } }>;
  faqs?: Array<{ q: string; a: string }>;
  sources?: Array<{ label: string; url: string }>;
}

const GUIDE_LOADERS: Record<string, () => Promise<GuideContent>> = {
  "business-voip-and-ccaas-seat-pricing-cliffs-2026:en": () => import("../data/guides/business-voip-and-ccaas-seat-pricing-cliffs-2026.en.json").then((x) => x.default as GuideContent),
  "business-voip-and-ccaas-seat-pricing-cliffs-2026:zh": () => import("../data/guides/business-voip-and-ccaas-seat-pricing-cliffs-2026.zh.json").then((x) => x.default as GuideContent),
  "call-tracking-and-business-sms-budget-guide-2026:en": () => import("../data/guides/call-tracking-and-business-sms-budget-guide-2026.en.json").then((x) => x.default as GuideContent),
  "call-tracking-and-business-sms-budget-guide-2026:zh": () => import("../data/guides/call-tracking-and-business-sms-budget-guide-2026.zh.json").then((x) => x.default as GuideContent),
  "voice-api-sip-trunking-and-ai-agent-tco-2026:en": () => import("../data/guides/voice-api-sip-trunking-and-ai-agent-tco-2026.en.json").then((x) => x.default as GuideContent),
  "voice-api-sip-trunking-and-ai-agent-tco-2026:zh": () => import("../data/guides/voice-api-sip-trunking-and-ai-agent-tco-2026.zh.json").then((x) => x.default as GuideContent),
  "open-source-pbx-sip-and-sms-gateway-guide-2026:en": () => import("../data/guides/open-source-pbx-sip-and-sms-gateway-guide-2026.en.json").then((x) => x.default as GuideContent),
  "open-source-pbx-sip-and-sms-gateway-guide-2026:zh": () => import("../data/guides/open-source-pbx-sip-and-sms-gateway-guide-2026.zh.json").then((x) => x.default as GuideContent),
};

export function ToolDetailView({ slug, locale, m }: { slug: string; locale: Locale; m: Messages }) {
  const tool = bySlug.get(slug);
  const [seats, setSeats] = useState(5);
  const [numbers, setNumbers] = useState(3);
  const [sms, setSms] = useState(2500);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");

  if (!tool) {
    return (
      <main id="main" className="cs-wrap" style={{ padding: "48px 20px" }}>
        <div className="cs-empty"><h1>{m.notFoundTitle}</h1><a href={localizePath("/", locale)} className="cs-btn cs-btn-indigo">{m.notFoundBack}</a></div>
      </main>
    );
  }
  const est = estimateMonthlyCost(tool, { seats, numbers, monthlySms: sms, cycle });
  const related = items.filter((x) => x.cat === tool.cat && x.slug !== tool.slug && x.rate).slice(0, 4);

  return (
    <main id="main">
      <section className="cs-page-head">
        <div className="cs-wrap" style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <img src={`/media/logos/${tool.slug}.png`} alt={`${tool.name} logo`} className="cs-logo" width={48} height={48} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ margin: 0 }}>{tool.name}</h1>
            <p style={{ marginTop: 4 }}>{tool.desc}</p>
          </div>
          <a href={safeExternalHref(tool.pricingUrl || tool.url)} target="_blank" rel="noopener noreferrer" className="cs-btn cs-btn-indigo">
            {m.btnVisitSite}
          </a>
        </div>
      </section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-detail-grid">
          <div className="cs-panel">
            <img src={`/media/previews/${tool.slug}.jpg`} alt={`${tool.name} preview`} className="cs-preview-frame" />
            <div style={{ marginTop: 20 }}>
              <h2 style={{ fontSize: 18, color: "var(--cs-ink)", margin: "0 0 10px" }}>Verified 2026 Rate Snapshot</h2>
              {tool.rate ? (
                <div className="cs-ledger-lines">
                  <div className="cs-ledger-line"><span>Plan / License</span><span className="cs-ledger-val">{tool.rate.planName}</span></div>
                  <div className="cs-ledger-line"><span>Billing Unit</span><span className="cs-ledger-val">{formatUnitLabel(tool.rate.unit, m)}</span></div>
                  {tool.rate.minSeats && tool.rate.minSeats > 1 && <div className="cs-ledger-line"><span>Minimum Seats</span><span className="cs-ledger-val">{tool.rate.minSeats}</span></div>}
                  <div className="cs-ledger-line"><span>Notes</span><span style={{ color: "var(--cs-ink-muted)", textAlign: "right", maxWidth: "65%" }}>{tool.rate.note}</span></div>
                  {tool.stars ? <div className="cs-ledger-line"><span>GitHub Stars</span><span className="cs-ledger-val">★{tool.stars.toLocaleString("en-US")}</span></div> : null}
                </div>
              ) : (
                <p style={{ color: "var(--cs-ink-muted)" }}>Public USD rates are not listed; contact the vendor for a custom quote.</p>
              )}
            </div>
          </div>

          <aside className="cs-panel">
            <h2 style={{ fontSize: 16, color: "var(--cs-ink)", margin: "0 0 14px" }}>{m.estTitle}</h2>
            <div className="cs-est-row2">
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12.5, fontWeight: 600 }}>{m.estSeats}
                <input type="number" min={1} max={500} value={seats} onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))} className="cs-select" />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12.5, fontWeight: 600 }}>{m.estNumbers}
                <input type="number" min={1} max={500} value={numbers} onChange={(e) => setNumbers(Math.max(1, Number(e.target.value) || 1))} className="cs-select" />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12.5, fontWeight: 600 }}>{m.estSms}
                <input type="number" min={0} max={500000} value={sms} onChange={(e) => setSms(Math.max(0, Number(e.target.value) || 0))} className="cs-select" />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12.5, fontWeight: 600 }}>{m.estCycle}
                <select value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")} className="cs-select">
                  <option value="annual">{m.cycleAnnual}</option>
                  <option value="monthly">{m.cycleMonthly}</option>
                </select>
              </label>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "12px 0", borderTop: "1px dashed var(--cs-border-strong)" }}>
              <span style={{ fontWeight: 700, color: "var(--cs-ink)" }}>{m.estTeamTotal}</span>
              <span className="cs-ledger-big">{est !== null ? formatCurrency(est) : m.quoteBadge}</span>
            </div>
            <a href={localizePath("/pricing", locale)} className="cs-btn cs-btn-cta" style={{ width: "100%", marginTop: 10 }}>{m.estBuyExcel}</a>
            <p className="cs-est-note">{m.estDisclaimer}</p>
            {related.length > 0 && (
              <div style={{ marginTop: 22 }}>
                <h3 style={{ fontSize: 14, color: "var(--cs-ink)", margin: "0 0 10px" }}>Same-category alternatives</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {related.map((r) => (
                    <a key={r.slug} href={localizePath(`/tools/${r.slug}`, locale)} style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, color: "var(--cs-ink)" }}>
                      <span>{r.name}</span>
                      <span style={{ fontFamily: "var(--cs-font-mono)", color: "var(--cs-ink-muted)" }}>{formatCurrency(estimateMonthlyCost(r, { seats, numbers, monthlySms: sms, cycle }) ?? 0)}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}

export function CompareHubView({ locale, m, idsParam }: { locale: Locale; m: Messages; idsParam?: string }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const selected = (idsParam || "").split(",").map((s) => bySlug.get(s.trim())).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const [inputs, setInputs] = useState<CallInputs>({ seats: 5, numbers: 3, monthlySms: 2500, cycle: "annual" });
  useEffect(() => { if (selected.length) trackEvent("compare_opened", { count: selected.length }); }, [selected.length]);

  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{m.compareTitle}</h1><p>{m.compareSubtitle}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap">
          {selected.length > 0 && (
            <div className="cs-table-wrap" style={{ marginBottom: 28 }}>
              <table className="cs-table">
                <thead>
                  <tr><th>Tool</th><th>Plan / License</th><th>Billing Unit</th><th>Min Seats</th><th>Est. Monthly ({formatCallScale(inputs.seats, inputs.numbers, inputs.monthlySms, locale)})</th></tr>
                </thead>
                <tbody>
                  {selected.map((it) => (
                    <tr key={it.slug}>
                      <td><strong style={{ color: "var(--cs-ink)" }}>{it.name}</strong></td>
                      <td>{it.rate?.planName || it.license || m.quoteBadge}</td>
                      <td>{it.rate ? formatUnitLabel(it.rate.unit, m) : m.quoteBadge}</td>
                      <td style={{ fontFamily: "var(--cs-font-mono)" }}>{it.rate?.minSeats || 1}</td>
                      <td style={{ fontFamily: "var(--cs-font-mono)", fontWeight: 600 }}>{formatCurrency(estimateMonthlyCost(it, inputs) ?? NaN)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: 12, display: "flex", gap: 10 }}>
                <button type="button" className="cs-btn cs-btn-outline cs-btn-sm" onClick={() => setInputs((p) => ({ ...p, cycle: p.cycle === "annual" ? "monthly" : "annual" }))}>
                  {inputs.cycle === "annual" ? m.cycleAnnual : m.cycleMonthly}
                </button>
              </div>
            </div>
          )}
          <div className="cs-link-grid">
            {COMPARE_PAIRS.map((p) => (
              <a key={p.slug} href={localizePath(`/compare/${p.slug}`, locale)} className="cs-link-card">
                <strong style={{ fontSize: 16 }}>{isZh ? p.titleZh : p.titleEn}</strong>
                <span style={{ fontSize: 13, color: "var(--cs-ink-muted)" }}>{bySlug.get(p.left)?.rate?.planName || ""} vs {bySlug.get(p.right)?.rate?.planName || ""}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export function ComparePairView({ pair, locale, m }: { pair: ComparePair; locale: Locale; m: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const left = bySlug.get(pair.left);
  const right = bySlug.get(pair.right);
  const stages: Array<[string, CallInputs]> = [
    ["1 seat · 1 num · 500 SMS", { seats: 1, numbers: 1, monthlySms: 500, cycle: "annual" }],
    ["3 seats · 2 nums · 1k SMS", { seats: 3, numbers: 2, monthlySms: 1000, cycle: "annual" }],
    ["5 seats · 3 nums · 2.5k SMS", { seats: 5, numbers: 3, monthlySms: 2500, cycle: "annual" }],
    ["10 seats · 5 nums · 10k SMS", { seats: 10, numbers: 5, monthlySms: 10000, cycle: "annual" }],
    ["25 seats · 10 nums · 25k SMS", { seats: 25, numbers: 10, monthlySms: 25000, cycle: "annual" }],
  ];
  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{isZh ? pair.titleZh : pair.titleEn}</h1><p>{m.estMinSeatNote}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-table-wrap">
          <table className="cs-table">
            <thead><tr><th>Scale (Annual-billed)</th><th>{left?.name}</th><th>{right?.name}</th></tr></thead>
            <tbody>
              {stages.map(([label, inp]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td style={{ fontFamily: "var(--cs-font-mono)", fontWeight: 600 }}>{left ? formatCurrency(estimateMonthlyCost(left, inp) ?? NaN) : "—"}</td>
                  <td style={{ fontFamily: "var(--cs-font-mono)", fontWeight: 600 }}>{right ? formatCurrency(estimateMonthlyCost(right, inp) ?? NaN) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function BudgetHubView({ locale, m }: { locale: Locale; m: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{m.budgetTitle}</h1><p>{m.budgetSubtitle}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-link-grid">
          {BUDGET_SCENARIOS.map((sc) => (
            <a key={sc.slug} href={localizePath(`/budget/${sc.slug}`, locale)} className="cs-link-card">
              <strong style={{ fontSize: 15.5 }}>{isZh ? sc.titleZh : sc.titleEn}</strong>
              <span style={{ fontSize: 13, color: "var(--cs-ink-muted)" }}>{formatCallScale(sc.seats, sc.numbers, sc.monthlySms, locale)}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

export function BudgetScenarioView({ scenario, locale, m }: { scenario: BudgetScenario; locale: Locale; m: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const inp: CallInputs = { seats: scenario.seats, numbers: scenario.numbers, monthlySms: scenario.monthlySms, cycle: scenario.cycle };
  const list = useMemo(() => (scenario.focusCat === "all" ? commercialItems : commercialItems.filter((x) => x.cat === scenario.focusCat)), [scenario.focusCat]);
  const ranked = useMemo(() => [...list].map((x) => ({ x, cost: estimateMonthlyCost(x, inp) ?? 0 })).sort((a, b) => a.cost - b.cost), [list]);
  const stats = computeMedianMonthly(list, inp);

  return (
    <main id="main">
      <section className="cs-page-head">
        <div className="cs-wrap">
          <h1>{isZh ? scenario.titleZh : scenario.titleEn}</h1>
          <p>{formatCallScale(scenario.seats, scenario.numbers, scenario.monthlySms, locale)} · {m.estMedianLabel}: <strong>{formatCurrency(stats.median)}</strong></p>
        </div>
      </section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-table-wrap">
          <table className="cs-table">
            <thead><tr><th>Tool</th><th>Plan</th><th>Min Seats</th><th>Est. Monthly ($)</th><th>Est. Annual ($)</th></tr></thead>
            <tbody>
              {ranked.map(({ x, cost }) => (
                <tr key={x.slug}>
                  <td><a href={localizePath(`/tools/${x.slug}`, locale)} style={{ fontWeight: 600 }}>{x.name}</a></td>
                  <td>{x.rate?.planName}</td>
                  <td style={{ fontFamily: "var(--cs-font-mono)" }}>{x.rate?.minSeats || 1}</td>
                  <td style={{ fontFamily: "var(--cs-font-mono)", fontWeight: 600 }}>{formatCurrency(cost)}</td>
                  <td style={{ fontFamily: "var(--cs-font-mono)" }}>{formatCurrency(cost * 12)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export function GuidesHubView({ locale, m }: { locale: Locale; m: Messages }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main id="main">
      <section className="cs-page-head"><div className="cs-wrap"><h1>{m.guidesTitle}</h1><p>{m.guidesSubtitle} {m.guidesBilingualNote}</p></div></section>
      <section className="cs-page-body">
        <div className="cs-wrap cs-link-grid">
          {GUIDES.map((g) => (
            <a key={g.slug} href={localizePath(`/guides/${g.slug}`, locale)} className="cs-link-card">
              <strong style={{ fontSize: 16 }}>{isZh ? g.titleZh : g.titleEn}</strong>
              <span style={{ fontSize: 13.5, color: "var(--cs-ink-muted)" }}>{isZh ? g.summaryZh : g.summaryEn}</span>
              <span style={{ fontSize: 12, fontFamily: "var(--cs-font-mono)", color: "var(--cs-ink-muted)" }}>{g.publishedDate}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

export function GuideDetailView({ slug, locale, m }: { slug: string; locale: Locale; m: Messages }) {
  const lang = locale === "zh" || locale === "zh-tw" ? "zh" : "en";
  const [content, setContent] = useState<GuideContent | null>(null);
  useEffect(() => {
    const loader = GUIDE_LOADERS[`${slug}:${lang}`] || GUIDE_LOADERS[`${slug}:en`];
    if (!loader) return;
    loader().then(setContent).catch(() => {});
  }, [slug, lang]);

  if (!content) {
    return (
      <main id="main" className="cs-wrap" style={{ padding: "48px 20px" }}>
        <div className="cs-panel">Loading guide...</div>
      </main>
    );
  }

  return (
    <main id="main">
      <section className="cs-page-head">
        <div className="cs-wrap">
          <h1>{content.title}</h1>
          <p>{content.summary}</p>
        </div>
      </section>
      <section className="cs-page-body">
        <div className="cs-wrap">
          <article className="cs-guide-article">
            {content.sections.map((sec, i) => (
              <section key={i}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs?.map((p, pi) => <p key={pi}>{p}</p>)}
                {sec.bullets && <ul>{sec.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul>}
                {sec.table && (
                  <div className="cs-guide-table-wrap">
                    <table className="cs-guide-table">
                      <thead><tr>{sec.table.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
                      <tbody>{sec.table.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
            {content.faqs && content.faqs.length > 0 && (
              <section>
                <h2>{lang === "zh" ? "常见问题" : "Frequently Asked Questions"}</h2>
                {content.faqs.map((f, i) => (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <h3 style={{ fontSize: 15, color: "var(--cs-ink)", margin: "0 0 4px" }}>{f.q}</h3>
                    <p style={{ margin: 0 }}>{f.a}</p>
                  </div>
                ))}
              </section>
            )}
            {content.sources && content.sources.length > 0 && (
              <section>
                <h2>{lang === "zh" ? "官方价格与仓库来源" : "Verified Official Sources"}</h2>
                <ul>
                  {content.sources.map((s, i) => (
                    <li key={i}><a href={safeExternalHref(s.url)} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
                  ))}
                </ul>
              </section>
            )}
            <div className="cs-note-box" style={{ marginTop: 24 }}>{m.footerNotice}</div>
          </article>
        </div>
      </section>
    </main>
  );
}
