import type {
  DailySummary,
  ReconciliationStatus,
  ShiftClosingRecord,
} from '../types/kiraan';

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

export function parseCurrencyInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return 0;
  const parts = cleaned.split('.');
  const normalized = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? roundMoney(Math.max(0, parsed)) : 0;
}

export function sanitizeDecimalDraft(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) {
    return cleaned.slice(0, 7);
  }
  const intPart = cleaned.slice(0, firstDot).slice(0, 7);
  const decPart = cleaned.slice(firstDot + 1).replace(/\./g, '').slice(0, 2);
  return `${intPart}.${decPart}`;
}

export function formatRM(value: number, showSign = false): string {
  const rounded = roundMoney(value);
  const abs = Math.abs(rounded).toFixed(2);
  if (showSign) {
    if (rounded < -0.005) return `-RM ${abs}`;
    if (rounded > 0.005) return `+RM ${abs}`;
  }
  return `RM ${rounded < 0 ? `-${abs}` : abs}`;
}

export function computeClosingSummary(params: {
  qrSales: number;
  cashPhysical: number;
  openingFloat: number;
  expectedCash: number;
}): {
  cashSales: number;
  totalSales: number;
  variance: number;
  status: ReconciliationStatus;
} {
  const cashSales = roundMoney(params.cashPhysical - params.openingFloat);
  const totalSales = roundMoney(params.qrSales + cashSales);
  const variance = roundMoney(cashSales - params.expectedCash);

  let status: ReconciliationStatus = 'matched';
  if (variance < -0.005) {
    status = 'short';
  } else if (variance > 0.005) {
    status = 'over';
  }

  return {
    cashSales,
    totalSales,
    variance,
    status,
  };
}

const MALAY_MONTHS = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Ogo',
  'Sep',
  'Okt',
  'Nov',
  'Dis',
];

export function toLocalDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatMalayDate(date: Date): string {
  const day = date.getDate();
  const month = MALAY_MONTHS[date.getMonth()] ?? 'Dis';
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateIsoToMalay(dateIso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  if (!match) return dateIso;
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = MALAY_MONTHS[monthIdx] ?? 'Dis';
  return `${day} ${month} ${year}`;
}

export function shiftDateIso(baseIso: string, deltaDays: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(baseIso);
  const base = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date();
  base.setDate(base.getDate() + deltaDays);
  return toLocalDateIso(base);
}

export function formatRelativeTimeMs(timestampMs: number): string {
  const d = new Date(timestampMs);
  const hours = d.getHours().toString().padStart(2, '0');
  const mins = d.getMinutes().toString().padStart(2, '0');
  return `${formatMalayDate(d)}, ${hours}:${mins}`;
}

export function groupRecordsByDate(records: ShiftClosingRecord[]): DailySummary[] {
  const map = new Map<string, DailySummary>();

  for (const rec of records) {
    const key = rec.dateIso || toLocalDateIso(new Date(rec.createdAtMs));
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        dateIso: key,
        dateLabel: rec.dateLabel || formatDateIsoToMalay(key),
        shiftCount: 1,
        totalSales: roundMoney(rec.totalSales),
        totalQr: roundMoney(rec.qrSales),
        totalCash: roundMoney(rec.cashSales),
        netVariance: roundMoney(rec.variance),
        records: [rec],
      });
    } else {
      existing.shiftCount += 1;
      existing.totalSales = roundMoney(existing.totalSales + rec.totalSales);
      existing.totalQr = roundMoney(existing.totalQr + rec.qrSales);
      existing.totalCash = roundMoney(existing.totalCash + rec.cashSales);
      existing.netVariance = roundMoney(existing.netVariance + rec.variance);
      existing.records.push(rec);
    }
  }

  return Array.from(map.values())
    .map((day) => ({
      ...day,
      records: [...day.records].sort((a, b) => b.createdAtMs - a.createdAtMs),
    }))
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
}
