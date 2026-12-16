import React, { useMemo, useState } from 'react';
import {
  formatDateIsoToMalay,
  formatRelativeTimeMs,
  formatRM,
  groupRecordsByDate,
  toLocalDateIso,
} from '../lib/formatters';
import type { ShiftClosingRecord } from '../types/kiraan';

interface HistoryPanelProps {
  records: ShiftClosingRecord[];
  isLoading: boolean;
  userEmail: string | null;
  userName: string | null;
  stallName: string;
  onSignIn: () => void;
  onSignOut: () => void;
  onDeleteRecord: (id: string) => void;
  onOpenSettings: () => void;
  onStartCountForDate: (dateIso: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  records,
  isLoading,
  userEmail,
  userName,
  stallName,
  onSignIn,
  onSignOut,
  onDeleteRecord,
  onOpenSettings,
  onStartCountForDate,
}) => {
  const todayIso = toLocalDateIso(new Date());
  const [selectedDateIso, setSelectedDateIso] = useState<string>('all');

  const dailySummaries = useMemo(() => groupRecordsByDate(records), [records]);

  const filteredRecords = useMemo(() => {
    if (selectedDateIso === 'all') return records;
    return records.filter((rec) => rec.dateIso === selectedDateIso);
  }, [records, selectedDateIso]);

  const totalRecordedSales = filteredRecords.reduce((sum, rec) => sum + rec.totalSales, 0);
  const totalQr = filteredRecords.reduce((sum, rec) => sum + rec.qrSales, 0);
  const totalCash = filteredRecords.reduce((sum, rec) => sum + rec.cashSales, 0);

  const summaryHeading =
    selectedDateIso === 'all'
      ? 'Ringkasan Semua Tarikh'
      : `Ringkasan ${formatDateIsoToMalay(selectedDateIso)}`;

  return (
    <div className="space-y-4">
      {/* Stall & Account Sync Card */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
              <span className="material-symbols-outlined text-[16px]">storefront</span>
              <span className="truncate">{stallName}</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1 truncate">
              {userEmail
                ? `Disegerak sebagai ${userName || userEmail}`
                : 'Mod Peranti Tempatan — Log masuk untuk sandaran awan'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Tetapan Gerai"
            className="min-h-[36px] px-2.5 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tetapan
          </button>
        </div>

        {userEmail ? (
          <div className="flex items-center justify-between pt-2 border-t border-outline-variant/60">
            <span className="text-xs font-medium text-secondary inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">cloud_done</span>
              Akaun Google Aktif
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="text-xs font-semibold text-on-surface-variant hover:text-error px-2 py-1 rounded transition-colors cursor-pointer"
            >
              Log Keluar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="w-full min-h-[42px] bg-surface-container-low hover:bg-surface-container border border-outline-variant rounded-lg text-xs font-semibold text-on-surface flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">
              account_circle
            </span>
            <span>Log Masuk Google (Simpan Rekod Awan)</span>
          </button>
        )}
      </section>

      {/* Date Filter + KPI Summary */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-on-surface">{summaryHeading}</h3>
          <span className="text-xs text-on-surface-variant tabular-nums">
            {filteredRecords.length} syif
          </span>
        </div>

        {/* Date Filter Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDateIso('all')}
            className={`px-2.5 py-1.5 min-h-[32px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              selectedDateIso === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            Semua Tarikh
          </button>
          <button
            type="button"
            onClick={() => setSelectedDateIso(todayIso)}
            className={`px-2.5 py-1.5 min-h-[32px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              selectedDateIso === todayIso
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            Hari Ini
          </button>
          <input
            type="date"
            aria-label="Tapis mengikut tarikh"
            value={selectedDateIso === 'all' ? '' : selectedDateIso}
            onChange={(e) => setSelectedDateIso(e.target.value || 'all')}
            className="min-h-[32px] px-2 py-0.5 rounded-lg bg-surface-container-low border border-outline-variant text-xs font-medium text-on-surface tabular-nums focus:border-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="bg-surface-container-low rounded-lg p-2.5">
            <span className="text-[11px] text-on-surface-variant block">Jumlah</span>
            <span className="font-display text-sm font-bold text-primary tabular-nums">
              {formatRM(totalRecordedSales)}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-2.5">
            <span className="text-[11px] text-on-surface-variant block">QR</span>
            <span className="font-display text-sm font-bold text-on-surface tabular-nums">
              {formatRM(totalQr)}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-2.5">
            <span className="text-[11px] text-on-surface-variant block">Tunai</span>
            <span className="font-display text-sm font-bold text-on-surface tabular-nums">
              {formatRM(totalCash)}
            </span>
          </div>
        </div>
      </section>

      {/* Daily Totals Breakdown ("Kiraan Ikut Hari") */}
      {dailySummaries.length > 0 && (
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
          <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-on-surface">
              Kiraan Ikut Setiap Tarikh
            </h3>
            <span className="text-[11px] text-on-surface-variant tabular-nums">
              {dailySummaries.length} hari
            </span>
          </div>

          <ul className="divide-y divide-outline-variant/60 max-h-[240px] overflow-y-auto">
            {dailySummaries.map((day) => {
              const isSelected = selectedDateIso === day.dateIso;
              const dayStatusText =
                Math.abs(day.netVariance) <= 0.005
                  ? 'Seimbang'
                  : day.netVariance < 0
                    ? `Short ${formatRM(Math.abs(day.netVariance))}`
                    : `Lebih ${formatRM(day.netVariance)}`;
              const dayStatusColor =
                Math.abs(day.netVariance) <= 0.005
                  ? 'text-secondary'
                  : day.netVariance < 0
                    ? 'text-error'
                    : 'text-tertiary';

              return (
                <li key={day.dateIso}>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDateIso((prev) => (prev === day.dateIso ? 'all' : day.dateIso))
                    }
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-primary-fixed/40'
                        : 'hover:bg-surface-container-low/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                        <span>{day.dateLabel}</span>
                        <span aria-hidden="true" className="text-outline">·</span>
                        <span className="font-medium text-on-surface-variant tabular-nums">
                          {day.shiftCount} syif
                        </span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant tabular-nums mt-0.5">
                        QR {formatRM(day.totalQr)} · Tunai {formatRM(day.totalCash)}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-display text-sm font-bold text-primary tabular-nums">
                        {formatRM(day.totalSales)}
                      </div>
                      <div className={`text-[11px] font-semibold ${dayStatusColor} tabular-nums`}>
                        {dayStatusText}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Detailed Shift Records List */}
      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
        <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-on-surface">
            {selectedDateIso === 'all'
              ? 'Semua Rekod Syif'
              : `Rekod ${formatDateIsoToMalay(selectedDateIso)}`}
          </h3>
          {selectedDateIso !== 'all' ? (
            <button
              type="button"
              onClick={() => onStartCountForDate(selectedDateIso)}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              + Tambah Kiraan
            </button>
          ) : (
            <span className="text-[11px] text-on-surface-variant">Terkini dahulu</span>
          )}
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-sm text-on-surface-variant">
            Memuatkan rekod syif...
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-6 text-center space-y-2.5">
            <span className="material-symbols-outlined text-[28px] text-outline">
              receipt_long
            </span>
            <p className="text-sm font-medium text-on-surface">
              {selectedDateIso === 'all'
                ? 'Belum ada rekod ditutup'
                : `Tiada rekod untuk ${formatDateIsoToMalay(selectedDateIso)}`}
            </p>
            <p className="text-xs text-on-surface-variant">
              {selectedDateIso === 'all'
                ? 'Sahkan kiraan pertama anda untuk melihat sejarah jualan harian di sini.'
                : 'Anda boleh mula kiraan baru khas untuk tarikh ini.'}
            </p>
            {selectedDateIso !== 'all' && (
              <button
                type="button"
                onClick={() => onStartCountForDate(selectedDateIso)}
                className="mt-1 px-3.5 py-2 min-h-[38px] rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer"
              >
                Kira Jualan {formatDateIsoToMalay(selectedDateIso)}
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-outline-variant/60 max-h-[360px] overflow-y-auto">
            {filteredRecords.map((rec) => {
              const statusText =
                rec.status === 'matched'
                  ? 'Seimbang'
                  : rec.status === 'short'
                    ? `Short ${formatRM(Math.abs(rec.variance))}`
                    : `Lebih ${formatRM(rec.variance)}`;
              const statusColor =
                rec.status === 'matched'
                  ? 'text-secondary'
                  : rec.status === 'short'
                    ? 'text-error'
                    : 'text-tertiary';

              return (
                <li key={rec.id} className="p-4 hover:bg-surface-container-low/50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface">
                        <span>{rec.shiftLabel}</span>
                        <span aria-hidden="true" className="text-outline">·</span>
                        <span className="text-on-surface-variant font-normal truncate">
                          {rec.dateLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-on-surface-variant tabular-nums">
                        QR {formatRM(rec.qrSales)} · Tunai {formatRM(rec.cashSales)}
                      </div>
                      {rec.notes && (
                        <p className="text-xs text-on-surface-variant italic pt-0.5 break-words">
                          “{rec.notes}”
                        </p>
                      )}
                      <div className="text-[11px] text-outline tabular-nums pt-0.5">
                        Direkod {formatRelativeTimeMs(rec.createdAtMs)}
                        {rec.syncedToCloud ? ' · Awan' : ' · Peranti'}
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <div className="font-display text-sm font-bold text-primary tabular-nums">
                        {formatRM(rec.totalSales)}
                      </div>
                      <div className={`text-[11px] font-semibold ${statusColor} tabular-nums`}>
                        {statusText}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`Padam rekod ${rec.shiftLabel} ${rec.dateLabel}`}
                        className="text-[11px] text-outline hover:text-error transition-colors cursor-pointer"
                      >
                        Padam
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
