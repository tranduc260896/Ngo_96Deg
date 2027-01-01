import type { InventoryState } from '../types';
import { buildDailyReport } from '../engine/reports';
import { validateAndParseBackup } from './inventoryStore';

export const DEFAULT_SPREADSHEET_ID = '1r8d7qazD9S3mchQkk1r0ST1DhpdZ51M7ZX5HjEvAJi4';
export const DEFAULT_SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${DEFAULT_SPREADSHEET_ID}/edit`;

const GSHEETS_URL_STORAGE_KEY = 'tiem_banh_ngo_gsheets_webapp_url_v1';

export type CloudSyncStatus = 'local_only' | 'syncing' | 'synced' | 'error';

export interface DailySummaryForSheet {
  date: string;
  statusLabel: string;
  totalSold: number;
  totalRevenue: number;
  totalProduced: number;
  totalThawFill: number;
  totalWaste: number;
  totalWasteValue: number;
  discrepancyItemCount: number;
  netVariance: number;
  staffMorning: string;
  staffEvening: string;
  shiftNote: string;
  savedAt: string;
}

export function getEnvWebAppUrl(): string {
  const envUrl = import.meta.env?.VITE_GSHEETS_WEBAPP_URL;
  return typeof envUrl === 'string' ? envUrl.trim() : '';
}

export function getConfiguredWebAppUrl(): string {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(GSHEETS_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  }
  return getEnvWebAppUrl();
}

export function saveConfiguredWebAppUrl(url: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = url.trim();
  if (!trimmed) {
    window.localStorage.removeItem(GSHEETS_URL_STORAGE_KEY);
  } else {
    window.localStorage.setItem(GSHEETS_URL_STORAGE_KEY, trimmed);
  }
}

export function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec(\?.*)?$/.test(trimmed);
}

export function collectAllHistoryDates(state: InventoryState): string[] {
  const dates = new Set<string>();
  for (const tx of state.transactions) {
    if (tx.businessDate) dates.add(tx.businessDate);
  }
  for (const dateStr of Object.keys(state.reconciliations ?? {})) {
    dates.add(dateStr);
  }
  return Array.from(dates).sort().reverse();
}

export function buildAllDailySummariesForSheet(state: InventoryState): DailySummaryForSheet[] {
  const dates = collectAllHistoryDates(state);
  return dates.map((dateStr) => {
    const rep = buildDailyReport(state, dateStr);
    const statusLabel =
      rep.reconciliationStatus === 'matched'
        ? 'Đã chốt - Khớp 100%'
        : rep.reconciliationStatus === 'discrepancy'
          ? `Đã chốt - Lệch ${rep.totals.discrepancyItemCount} món`
          : 'Chưa đối soát KiotViet';
    return {
      date: dateStr,
      statusLabel,
      totalSold: rep.totals.totalSold,
      totalRevenue: rep.totals.totalRevenue,
      totalProduced: rep.totals.totalProduced,
      totalThawFill: rep.totals.totalThawFill,
      totalWaste: rep.totals.totalWaste,
      totalWasteValue: rep.totals.totalWasteValue,
      discrepancyItemCount: rep.totals.discrepancyItemCount,
      netVariance: rep.totals.netVariance,
      staffMorning: rep.reconciliation?.staffMorning ?? '',
      staffEvening: rep.reconciliation?.staffEvening ?? '',
      shiftNote: rep.reconciliation?.shiftNote ?? '',
      savedAt: rep.reconciliation?.savedAt ?? state.updatedAt,
    };
  });
}

export async function fetchStateFromSheets(
  webAppUrl: string
): Promise<{ ok: boolean; state?: InventoryState; error?: string }> {
  try {
    const res = await fetch(webAppUrl, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) {
      return { ok: false, error: `Google Sheets phản hồi lỗi HTTP ${res.status}.` };
    }
    const json = (await res.json()) as {
      ok?: boolean;
      state?: InventoryState;
      error?: string;
    };
    if (!json.ok || !json.state) {
      return { ok: false, error: json.error ?? 'Phản hồi từ Google Apps Script không hợp lệ.' };
    }
    // Chuẩn hóa qua validator sẵn có
    const wrapped = JSON.stringify({
      app: 'tiem-banh-ngo-inventory',
      exportedAt: new Date().toISOString(),
      state: json.state,
    });
    const parsed = validateAndParseBackup(wrapped);
    if (!parsed.state) {
      return { ok: false, error: parsed.error ?? 'Dữ liệu trên Google Sheet chưa đúng định dạng.' };
    }
    return { ok: true, state: parsed.state };
  } catch (err) {
    return {
      ok: false,
      error: `Không kết nối được Google Sheets (${err instanceof Error ? err.message : 'lỗi mạng'}).`,
    };
  }
}

export async function pushStateToSheets(
  webAppUrl: string,
  state: InventoryState
): Promise<{ ok: boolean; error?: string }> {
  try {
    const payload = {
      state,
      dailySummaries: buildAllDailySummariesForSheet(state),
    };
    // Dùng text/plain để tránh CORS preflight khi gọi Google Apps Script từ trình duyệt di động
    const res = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: `Không thể ghi Google Sheets (HTTP ${res.status}).` };
    }
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!json.ok) {
      return { ok: false, error: json.error ?? 'Lỗi ghi dữ liệu vào Google Sheet.' };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: `Không gửi được lên Google Sheets (${err instanceof Error ? err.message : 'mất mạng'}). Dữ liệu vẫn an toàn trên máy.`,
    };
  }
}
