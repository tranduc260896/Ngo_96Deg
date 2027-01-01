import { describe, expect, it } from 'vitest';
import { createSampleDemoState } from '../../src/inventory/data/defaultCatalog';
import {
  buildAllDailySummariesForSheet,
  collectAllHistoryDates,
  isValidAppsScriptUrl,
} from '../../src/inventory/storage/sheetsSync';

describe('Google Sheets Sync & Lịch sử từng ngày (sheetsSync)', () => {
  it('kiểm định đúng định dạng URL Web App Google Apps Script', () => {
    expect(
      isValidAppsScriptUrl(
        'https://script.google.com/macros/s/AKfycbx1234567890_abc-DEF/exec'
      )
    ).toBe(true);
    expect(isValidAppsScriptUrl('https://docs.google.com/spreadsheets/d/123/edit')).toBe(
      false
    );
    expect(isValidAppsScriptUrl('http://script.google.com/macros/s/abc/exec')).toBe(false);
    expect(isValidAppsScriptUrl('')).toBe(false);
  });

  it('gom đủ toàn bộ các ngày lịch sử xếp từ mới nhất đến cũ nhất và tổng hợp bảng TONG_HOP_NGAY', () => {
    const sample = createSampleDemoState(new Date(2027, 0, 1, 15, 0));
    const dates = collectAllHistoryDates(sample);

    expect(dates).toEqual([
      '2027-01-01',
      '2026-12-31',
      '2026-12-30',
      '2026-12-29',
      '2026-12-28',
    ]);

    const summaries = buildAllDailySummariesForSheet(sample);
    expect(summaries).toHaveLength(5);
    expect(summaries[0].statusLabel).toBe('Chưa đối soát KiotViet');
    expect(summaries[1].statusLabel).toContain('Lệch 1 món');
    expect(summaries[2].statusLabel).toBe('Đã chốt - Khớp 100%');
  });
});
