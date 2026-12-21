import rawCatalog from "../data/catalog.json";

export type CategorySlug =
  | "voip-ucaas"
  | "ccaas"
  | "call-tracking"
  | "business-sms"
  | "voice-sip-api"
  | "oss-pbx";

export type PricingModel = "commercial" | "freemium" | "oss" | "quote";

export type RateUnit =
  | "per_seat"
  | "per_sms_band"
  | "per_number_band"
  | "flat_team"
  | "per_minute_usage"
  | "open_source";

export interface RateBand {
  upTo: number;
  annualMonthly: number;
  monthlyRate: number;
}

export interface RateCard {
  unit: RateUnit;
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  minSeats?: number;
  perNumberMonthly?: number;
  perMinuteRate?: number;
  freeTier?: boolean;
  bands?: RateBand[];
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface CatalogItem {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string;
  cat: CategorySlug;
  desc: string;
  model: PricingModel;
  rate?: RateCard;
  repo?: string;
  stars?: number;
  license?: string;
  pushedAt?: string;
}

export interface CallInputs {
  seats: number;
  numbers: number;
  monthlySms: number;
  cycle: "annual" | "monthly";
}

export const DEFAULT_INPUTS: CallInputs = {
  seats: 5,
  numbers: 3,
  monthlySms: 2500,
  cycle: "annual",
};

export const CATEGORIES: Array<{ slug: CategorySlug; en: string; zh: string }> = [
  { slug: "voip-ucaas", en: "Business VoIP", zh: "企业云电话" },
  { slug: "ccaas", en: "Call Center (CCaaS)", zh: "呼叫中心" },
  { slug: "call-tracking", en: "Call Tracking & Intel", zh: "通话追踪与分析" },
  { slug: "business-sms", en: "Business SMS", zh: "商务短信" },
  { slug: "voice-sip-api", en: "Voice & SIP API", zh: "语音与 SIP 接口" },
  { slug: "oss-pbx", en: "Open-Source PBX", zh: "开源自托管 PBX" },
];

export const items: CatalogItem[] = (rawCatalog as { items: CatalogItem[] }).items;
export const bySlug = new Map<string, CatalogItem>(items.map((x) => [x.slug, x]));
export const pricedItems = items.filter((x) => Boolean(x.rate));
export const commercialItems = items.filter((x) => x.model !== "oss" && Boolean(x.rate));
export const ossItems = items.filter((x) => x.model === "oss");

export function safeExternalHref(url: string | undefined): string {
  if (!url) return "#";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

export function estimateMonthlyCost(item: CatalogItem, inputs: CallInputs): number | null {
  const r = item.rate;
  if (!r) return null;
  if (r.unit === "open_source") return 0;

  const pick = (b: { annualMonthly: number; monthlyRate: number }) =>
    inputs.cycle === "annual" ? b.annualMonthly : b.monthlyRate;

  if (r.unit === "per_seat") {
    const billedSeats = Math.max(inputs.seats, r.minSeats || 1);
    const numAddon = (r.perNumberMonthly || 0) * Math.max(0, inputs.numbers - 1);
    return Math.round((billedSeats * pick(r) + numAddon) * 100) / 100;
  }

  if (r.unit === "flat_team") {
    const numAddon = (r.perNumberMonthly || 0) * Math.max(0, inputs.numbers - 1);
    return Math.round((pick(r) + numAddon) * 100) / 100;
  }

  if (r.unit === "per_sms_band") {
    const bands = r.bands || [];
    const matched = bands.find((b) => inputs.monthlySms <= b.upTo) || bands[bands.length - 1];
    return matched ? Math.round(pick(matched) * 100) / 100 : pick(r);
  }

  if (r.unit === "per_number_band") {
    const bands = r.bands || [];
    const matched = bands.find((b) => inputs.numbers <= b.upTo) || bands[bands.length - 1];
    return matched ? Math.round(pick(matched) * 100) / 100 : pick(r);
  }

  if (r.unit === "per_minute_usage") {
    // Baseline estimate: 300 voice mins per seat/mo + DID number fee + base platform fee
    const mins = inputs.seats * 300;
    const minCost = mins * (r.perMinuteRate || 0);
    const numCost = inputs.numbers * (r.perNumberMonthly || 0);
    return Math.round((pick(r) + minCost + numCost) * 100) / 100;
  }

  return pick(r);
}

export function computeMedianMonthly(list: CatalogItem[], inputs: CallInputs): {
  median: number;
  lowest: { name: string; cost: number } | null;
} {
  const vals = list
    .filter((x) => x.model !== "oss" && x.rate)
    .map((x) => ({ name: x.name, cost: estimateMonthlyCost(x, inputs) }))
    .filter((x): x is { name: string; cost: number } => x.cost !== null && x.cost > 0)
    .sort((a, b) => a.cost - b.cost);

  if (vals.length === 0) return { median: 0, lowest: null };
  const mid = Math.floor(vals.length / 2);
  const median = vals.length % 2 === 1 ? vals[mid].cost : (vals[mid - 1].cost + vals[mid].cost) / 2;
  return { median: Math.round(median), lowest: vals[0] };
}

export function categoryCounts(): Record<CategorySlug, number> {
  const out: Record<CategorySlug, number> = {
    "voip-ucaas": 0,
    ccaas: 0,
    "call-tracking": 0,
    "business-sms": 0,
    "voice-sip-api": 0,
    "oss-pbx": 0,
  };
  for (const it of items) out[it.cat] = (out[it.cat] || 0) + 1;
  return out;
}
