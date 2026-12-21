import { commercialItems, estimateMonthlyCost, items, ossItems, type CallInputs } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

const cText = (v: string, s?: number): Cell => (s ? { v, s } : { v });
const cNum = (v: number, s?: number): Cell => (s ? { v, s } : { v });
const cForm = (f: string, v: number, s = 0): Cell => (s ? { f, v, s } : { f, v });

export function buildProcurementWorkbook(opts: {
  mode: "sample" | "pro";
  inputs: CallInputs;
}): Uint8Array {
  const { mode, inputs } = opts;
  const isSample = mode === "sample";
  const commRows = isSample ? commercialItems.slice(0, 10) : commercialItems;
  const ossSlice = isSample ? ossItems.slice(0, 5) : ossItems;
  const catSlice = isSample ? items.slice(0, 15) : items;
  const firstDataRow = 7;
  const lastDataRow = firstDataRow + commRows.length - 1;

  // Sheet 1: Inputs & KPI Summary
  const summaryRows: Cell[][] = [
    [cText("CallShearwater — 2026 Business VoIP, CCaaS & SMS Budget Workbook", 1)],
    [cText(isSample ? "Edition: FREE 10-Plan Sample" : "Edition: FULL 5-Sheet Pro Procurement Workbook ($12 One-Time)", 0)],
    [cText("Notice: Informational software pricing reference only. Not telecom regulatory, TCPA / A2P 10DLC, call-recording consent, or E911 compliance advice.", 0)],
    [],
    [cText("Assumption Parameter", 2), cText("Value", 2), cText("Unit / Notes", 2), cText("Portfolio KPI", 2), cText("Formula Result", 2)],
    [cText("Team Seats / Agents"), cNum(inputs.seats), cText("Enforces published minimum seats per vendor"), cText("Commercial Rate Cards"), cForm(`COUNTA('Rate Matrix'!A${firstDataRow}:A${lastDataRow})`, commRows.length)],
    [cText("Phone Numbers (DIDs)"), cNum(inputs.numbers), cText("Local or toll-free numbers"), cText("Median Monthly Cost ($)"), cForm(`MEDIAN('Rate Matrix'!H${firstDataRow}:H${lastDataRow})`, medianValue(commRows, inputs))],
    [cText("Monthly SMS Volume"), cNum(inputs.monthlySms), cText("Outbound/inbound business texts"), cText("Lowest Monthly Cost ($)"), cForm(`MIN('Rate Matrix'!H${firstDataRow}:H${lastDataRow})`, minValue(commRows, inputs))],
    [cText("Billing Cycle (1=Annual, 0=Monthly)"), cNum(inputs.cycle === "annual" ? 1 : 0), cText("1 = Annual-billed discount, 0 = Month-to-month"), cText("Highest Monthly Cost ($)"), cForm(`MAX('Rate Matrix'!H${firstDataRow}:H${lastDataRow})`, maxValue(commRows, inputs))],
    [cText("Assumed Voice Mins / Seat / Mo"), cNum(300), cText("Illustrative baseline for usage-billed APIs"), cText("Active OSS Repos (Sheet 4)"), cForm(`COUNTA('OSS PBX'!A4:A${3 + ossSlice.length})`, ossSlice.length)],
    [cText(""), cText(""), cText(""), cText("Total Catalog Tools (Sheet 5)"), cForm(`COUNTA('Full Catalog'!A4:A${3 + catSlice.length})`, catSlice.length)],
  ];

  const sheet1: Sheet = {
    name: "Inputs & KPI",
    widths: [34, 16, 42, 28, 18],
    rows: summaryRows,
  };

  // Sheet 2: Rate Matrix with live Excel formulas
  const matrixRows: Cell[][] = [
    [cText("2026 Verified Commercial Rate Cards & Live Team Cost Formulas", 1)],
    [cText("Edit Inputs & KPI!B6:B10 to recalculate every monthly and annual vendor total live in Excel or LibreOffice.", 0)],
    [],
    [cText("Seats:"), cForm("'Inputs & KPI'!B6", inputs.seats), cText("Numbers:"), cForm("'Inputs & KPI'!B7", inputs.numbers), cText("SMS/mo:"), cForm("'Inputs & KPI'!B8", inputs.monthlySms), cText("Annual=1:"), cForm("'Inputs & KPI'!B9", inputs.cycle === "annual" ? 1 : 0)],
    [],
    [
      cText("Tool", 2), cText("Category", 2), cText("Unit", 2), cText("Plan", 2), cText("Min Seats", 2),
      cText("Annual $/mo", 2), cText("Monthly $/mo", 2), cText("Est. Monthly ($)", 2), cText("Est. Annual ($)", 2),
      cText("Pricing Notes", 2), cText("Verified URL", 2),
    ],
  ];

  commRows.forEach((it, idx) => {
    const r = it.rate!;
    const rowNum = firstDataRow + idx;
    const est = estimateMonthlyCost(it, inputs) ?? 0;
    const minS = r.minSeats || 1;
    const numAdd = r.perNumberMonthly || 0;
    const perMin = r.perMinuteRate || 0;
    let formula = `IF('Inputs & KPI'!$B$9=1,F${rowNum},G${rowNum})`;

    if (r.unit === "per_seat") {
      formula = `ROUND(MAX('Inputs & KPI'!$B$6,E${rowNum})*IF('Inputs & KPI'!$B$9=1,F${rowNum},G${rowNum})+MAX(0,'Inputs & KPI'!$B$7-1)*${numAdd},2)`;
    } else if (r.unit === "flat_team") {
      formula = `ROUND(IF('Inputs & KPI'!$B$9=1,F${rowNum},G${rowNum})+MAX(0,'Inputs & KPI'!$B$7-1)*${numAdd},2)`;
    } else if (r.unit === "per_minute_usage") {
      formula = `ROUND(IF('Inputs & KPI'!$B$9=1,F${rowNum},G${rowNum})+'Inputs & KPI'!$B$6*'Inputs & KPI'!$B$10*${perMin}+'Inputs & KPI'!$B$7*${numAdd},2)`;
    } else if (r.unit === "per_sms_band" && r.bands && r.bands.length > 0) {
      formula = buildBandFormula("'Inputs & KPI'!$B$8", r.bands);
    } else if (r.unit === "per_number_band" && r.bands && r.bands.length > 0) {
      formula = buildBandFormula("'Inputs & KPI'!$B$7", r.bands);
    }

    matrixRows.push([
      cText(it.name),
      cText(it.cat),
      cText(r.unit),
      cText(r.planName),
      cNum(minS),
      cNum(r.annualMonthly),
      cNum(r.monthlyRate),
      cForm(formula, est),
      cForm(`ROUND(H${rowNum}*12,2)`, Math.round(est * 12 * 100) / 100),
      cText(r.note),
      cText(r.sourceUrl),
    ]);
  });

  const sheet2: Sheet = {
    name: "Rate Matrix",
    widths: [22, 16, 17, 18, 10, 12, 13, 15, 15, 42, 34],
    rows: matrixRows,
  };

  // Sheet 3: Scaling Scenarios
  const stages: Array<[string, number, number, number]> = [
    ["Solo · 1 seat · 1 num · 500 SMS", 1, 1, 500],
    ["Small Team · 3 seats · 2 nums · 1k SMS", 3, 2, 1000],
    ["Growing · 5 seats · 3 nums · 2.5k SMS", 5, 3, 2500],
    ["Sales Floor · 10 seats · 5 nums · 10k SMS", 10, 5, 10000],
    ["Support Center · 25 seats · 10 nums · 25k SMS", 25, 10, 25000],
    ["Multi-Site · 50 seats · 25 nums · 50k SMS", 50, 25, 50000],
  ];
  const scenarioRows: Cell[][] = [
    [cText("Annualized Scaling Scenarios Across Commercial Vendors", 1)],
    [cText("Snapshot modeled on published annual-billed rates and seat minimums (verify live quotes before contracting).")],
    [],
    [cText("Tool", 2), ...stages.map((s) => cText(s[0], 2))],
  ];
  const scSlice = commRows.slice(0, isSample ? 5 : 24);
  scSlice.forEach((it) => {
    const vals = stages.map(([, seats, numbers, monthlySms]) =>
      Math.round((estimateMonthlyCost(it, { seats, numbers, monthlySms, cycle: "annual" }) ?? 0) * 12)
    );
    scenarioRows.push([cText(it.name), ...vals.map((v) => cNum(v))]);
  });
  const totalRowNum = scenarioRows.length;
  scenarioRows.push([
    cText("Median Annual ($)", 2),
    ...stages.map((_, i) => {
      const col = String.fromCharCode(66 + i);
      const colVals = scSlice
        .map((it) => Math.round((estimateMonthlyCost(it, { seats: stages[i][1], numbers: stages[i][2], monthlySms: stages[i][3], cycle: "annual" }) ?? 0) * 12))
        .sort((a, b) => a - b);
      const m = colVals.length ? (colVals.length % 2 ? colVals[Math.floor(colVals.length / 2)] : (colVals[colVals.length / 2 - 1] + colVals[colVals.length / 2]) / 2) : 0;
      return cForm(`MEDIAN(${col}5:${col}${totalRowNum})`, m);
    }),
  ]);
  const sheet3: Sheet = {
    name: "Scaling Scenarios",
    widths: [22, 22, 22, 22, 24, 24, 24],
    rows: scenarioRows,
  };

  // Sheet 4: Open Source PBX & SIP
  const ossRows: Cell[][] = [
    [cText("Verified Active Open-Source PBX, SIP & SMS Repositories", 1)],
    [cText("Software license is $0; hosting, SIP trunking, E911, backups, and engineering upkeep are billed separately.")],
    [cText("Project", 2), cText("Category", 2), cText("GitHub Repo", 2), cText("License", 2), cText("Stars", 2), cText("Last Push", 2), cText("Summary", 2)],
    ...ossSlice.map((o) => [cText(o.name), cText(o.cat), cText(o.repo || ""), cText(o.license || ""), cNum(o.stars || 0), cText(o.pushedAt || ""), cText(o.desc)]),
  ];
  const sheet4: Sheet = {
    name: "OSS PBX",
    widths: [20, 15, 32, 14, 10, 12, 48],
    rows: ossRows,
  };

  // Sheet 5: Full Catalog
  const catRows: Cell[][] = [
    [cText("CallShearwater Complete Verified Catalog", 1)],
    [cText(`Total included in this sheet: ${catSlice.length} of ${items.length} verified tools (informational reference only).`)],
    [cText("Name", 2), cText("Slug", 2), cText("Category", 2), cText("Model", 2), cText("Website", 2), cText("Pricing / Repo URL", 2), cText("Description", 2)],
    ...catSlice.map((x) => [cText(x.name), cText(x.slug), cText(x.cat), cText(x.model), cText(x.url), cText(x.pricingUrl), cText(x.desc)]),
  ];
  const sheet5: Sheet = {
    name: "Full Catalog",
    widths: [22, 20, 15, 12, 32, 36, 52],
    rows: catRows,
  };

  return buildXlsxBytes([sheet1, sheet2, sheet3, sheet4, sheet5]);
}

function buildBandFormula(cellRef: string, bands: Array<{ upTo: number; annualMonthly: number; monthlyRate: number }>): string {
  const last = bands[bands.length - 1];
  let expr = `IF('Inputs & KPI'!$B$9=1,${last.annualMonthly},${last.monthlyRate})`;
  for (let i = bands.length - 2; i >= 0; i--) {
    const b = bands[i];
    expr = `IF(${cellRef}<=${b.upTo},IF('Inputs & KPI'!$B$9=1,${b.annualMonthly},${b.monthlyRate}),${expr})`;
  }
  return expr;
}

function sortedCosts(list: typeof commercialItems, inputs: CallInputs): number[] {
  return list.map((it) => estimateMonthlyCost(it, inputs) ?? 0).sort((a, b) => a - b);
}
function medianValue(list: typeof commercialItems, inputs: CallInputs): number {
  const v = sortedCosts(list, inputs);
  if (!v.length) return 0;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
function minValue(list: typeof commercialItems, inputs: CallInputs): number {
  const v = sortedCosts(list, inputs);
  return v.length ? v[0] : 0;
}
function maxValue(list: typeof commercialItems, inputs: CallInputs): number {
  const v = sortedCosts(list, inputs);
  return v.length ? v[v.length - 1] : 0;
}
