export type ShiftLabel = 'Syif Pagi' | 'Syif Petang' | 'Syif Malam';

export type ReconciliationStatus = 'matched' | 'short' | 'over';

export interface ShiftClosingInput {
  shiftLabel: ShiftLabel;
  dateIso: string;
  dateLabel: string;
  qrSales: number;
  cashPhysical: number;
  openingFloat: number;
  expectedCash: number;
  notes?: string;
}

export interface ShiftClosingRecord {
  id: string;
  ownerId: string;
  shiftLabel: ShiftLabel;
  dateIso: string;
  dateLabel: string;
  qrSales: number;
  cashPhysical: number;
  openingFloat: number;
  cashSales: number;
  totalSales: number;
  expectedCash: number;
  variance: number;
  status: ReconciliationStatus;
  notes?: string;
  createdAtMs: number;
  syncedToCloud: boolean;
}

export interface DailySummary {
  dateIso: string;
  dateLabel: string;
  shiftCount: number;
  totalSales: number;
  totalQr: number;
  totalCash: number;
  netVariance: number;
  records: ShiftClosingRecord[];
}

export interface StallSettings {
  stallName: string;
  defaultOpeningFloat: number;
  defaultShift: ShiftLabel;
}
