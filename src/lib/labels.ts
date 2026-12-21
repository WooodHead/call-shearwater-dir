import type { RateUnit } from "./catalog";
import type { Messages } from "./i18n/en";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount < 10) return `$${amount.toFixed(2)}`;
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatUnitLabel(unit: RateUnit, m: Messages): string {
  switch (unit) {
    case "per_seat": return m.unitPerSeat;
    case "per_sms_band": return m.unitPerSmsBand;
    case "per_number_band": return m.unitPerNumberBand;
    case "flat_team": return m.unitFlatTeam;
    case "per_minute_usage": return m.unitPerMinute;
    case "open_source": return m.unitOpenSource;
  }
}

export function formatCallScale(seats: number, numbers: number, monthlySms: number, locale: string): string {
  const sms = monthlySms.toLocaleString("en-US");
  if (locale === "zh") return `${seats} 席位 · ${numbers} 个号码 · 月 ${sms} 条短信`;
  if (locale === "zh-tw") return `${seats} 席位 · ${numbers} 個號碼 · 月 ${sms} 則簡訊`;
  return `${seats} ${seats === 1 ? "seat" : "seats"} · ${numbers} ${numbers === 1 ? "number" : "numbers"} · ${sms} SMS/mo`;
}
