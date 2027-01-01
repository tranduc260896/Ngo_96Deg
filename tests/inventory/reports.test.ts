import { describe, expect, it } from 'vitest';
import {
  createInitialInventoryState,
  createSampleDemoState,
} from '../../src/inventory/data/defaultCatalog';
import {
  applyKitchenProduce,
  applyQuickDeduct,
  applySaveReconciliation,
  applyThawAndFill,
  applyWasteOrGift,
} from '../../src/inventory/storage/inventoryStore';
import {
  buildDailyCsv,
  buildDailyReport,
  buildMonthlyCsv,
  buildMonthlyReport,
  formatDailyZaloReport,
} from '../../src/inventory/engine/reports';
import { computeReplenishmentList } from '../../src/inventory/engine/replenishment';

describe('Báo cáo Đối soát Ngày, Báo cáo Tháng, CSV & Zalo (reports)', () => {
  it('tính đúng tồn đầu/cuối, lệch kho (TT - LT), giải trình và tổng hợp tháng không còn cột App', () => {
    let state = createInitialInventoryState(new Date(2026, 11, 29, 8, 0));

    // Ngày 29/12: trừ thực tại 3 Mousse Dâu, rã đông 2, bếp nhập 3 vào cấp đông → cuối ngày mát=5, đông=5 (tổng=10)
    state = applyQuickDeduct(state, 'mousse-dau', 3, new Date(2026, 11, 29, 11, 0)).state;
    state = applyThawAndFill(state, 'mousse-dau', 2, '', new Date(2026, 11, 29, 15, 0)).state;
    state = applyKitchenProduce(
      state,
      'mousse-dau',
      3,
      'freezer',
      '',
      new Date(2026, 11, 29, 17, 0)
    ).state;
    // Đối soát cuối ngày 29/12: KiotViet = 3 → Lý thuyết = 10 + 3 - 3 = 10 = Thực tế (5+5) → Khớp 100%
    state = applySaveReconciliation(
      state,
      {
        date: '2026-12-29',
        shift: 'evening',
        staffMorning: 'An',
        staffEvening: 'Bình',
        shiftNote: '',
        syncActualToStock: false,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 3,
            actualDisplay: 5,
            actualFreezer: 5,
            reason: '',
          },
        ],
      },
      new Date(2026, 11, 29, 21, 30)
    ).state;

    // Ngày 30/12: trừ thực tại 2 Mousse Dâu, hủy 1 → cuối ngày mát=2, đông=5 (tổng=7)
    // Đối soát KiotViet chỉ có 1 (lệch -1) kèm giải trình
    state = applyQuickDeduct(state, 'mousse-dau', 2, new Date(2026, 11, 30, 18, 0)).state;
    state = applyWasteOrGift(
      state,
      'mousse-dau',
      'display',
      1,
      'Hủy cuối ca',
      new Date(2026, 11, 30, 21, 0)
    ).state;
    state = applySaveReconciliation(
      state,
      {
        date: '2026-12-30',
        shift: 'evening',
        staffMorning: 'An',
        staffEvening: 'Bình',
        shiftNote: 'Có lệch 1 hộp',
        syncActualToStock: false,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 1,
            actualDisplay: 2,
            actualFreezer: 5,
            reason: 'Tặng khách / thử mẫu chưa ghi',
          },
        ],
      },
      new Date(2026, 11, 30, 21, 45)
    ).state;

    // Ngày 31/12: đang bán trong ca (trừ thực tại 1, chưa chốt đối soát KiotViet)
    state = applyQuickDeduct(state, 'mousse-dau', 1, new Date(2026, 11, 31, 9, 0)).state;

    const rep29 = buildDailyReport(state, '2026-12-29');
    const rep30 = buildDailyReport(state, '2026-12-30');
    const rep31 = buildDailyReport(state, '2026-12-31');

    expect(rep29.reconciliationStatus).toBe('matched');
    expect(rep30.reconciliationStatus).toBe('discrepancy');
    expect(rep31.reconciliationStatus).toBe('not_reconciled');

    const m29 = rep29.rows.find((r) => r.itemId === 'mousse-dau')!;
    const m30 = rep30.rows.find((r) => r.itemId === 'mousse-dau')!;
    const m31 = rep31.rows.find((r) => r.itemId === 'mousse-dau')!;

    expect(m29.openingDisplay).toBe(6);
    expect(m29.openingFreezer).toBe(4);
    expect(m29.closingDisplay).toBe(5);
    expect(m29.closingFreezer).toBe(5);
    expect(m29.variance).toBe(0);

    expect(m30.openingDisplay).toBe(5);
    expect(m30.kiotvietSold).toBe(1);
    expect(m30.wasteQty).toBe(1);
    expect(m30.theoreticalTotal).toBe(8); // 10 - 1 - 1 = 8
    expect(m30.closingTotal).toBe(7); // 2 + 5
    expect(m30.variance).toBe(-1);
    expect(m30.reason).toBe('Tặng khách / thử mẫu chưa ghi');

    expect(m31.kiotvietSold).toBeNull();
    expect(m31.effectiveSold).toBe(1);
    expect(m31.closingDisplay).toBe(1);

    // Kiểm tra Báo cáo Tháng 12/2026
    const monthly = buildMonthlyReport(state, '2026-12');
    expect(monthly.daysInMonth).toBe(31);
    expect(monthly.activeDays).toBe(3);
    expect(monthly.totals.reconciledDays).toBe(2);
    expect(monthly.totals.totalSold).toBe(5); // 3 (Kiot 29/12) + 1 (Kiot 30/12) + 1 (tạm tính 31/12)
    expect(monthly.totals.totalRevenue).toBe(5 * 40000);
    expect(monthly.totals.totalWaste).toBe(1);
    expect(monthly.totals.totalWasteValue).toBe(40000);
    expect(monthly.totals.totalDiscrepancyItems).toBe(1);
    expect(monthly.itemRankings[0].discrepancyDays).toBe(1);

    // Kiểm tra CSV UTF-8 BOM & tin nhắn Zalo
    const dailyCsv = buildDailyCsv(rep30);
    const monthlyCsv = buildMonthlyCsv(monthly);
    expect(dailyCsv.startsWith('\uFEFF')).toBe(true);
    expect(monthlyCsv.startsWith('\uFEFF')).toBe(true);
    expect(dailyCsv).toContain('Lệch kho (TT - LT)');
    expect(dailyCsv).toContain('Tặng khách / thử mẫu chưa ghi');
    expect(monthlyCsv).toContain('BÁO CÁO THÁNG 12/2026');

    const zaloDaily = formatDailyZaloReport(rep30, computeReplenishmentList(state.items));
    expect(zaloDaily).toContain('CÁC MÓN LỆCH KHO & GIẢI TRÌNH');
    expect(zaloDaily).toContain('Tặng khách / thử mẫu chưa ghi');
  });

  it('phát hiện chốt sớm khi có bán thêm sau giờ lưu đối soát (reconciliationStale) và luôn giữ tồn mới nhất', () => {
    let state = createInitialInventoryState(new Date(2027, 0, 1, 8, 0));
    state = applyQuickDeduct(state, 'mousse-dau', 2, new Date(2027, 0, 1, 10, 0)).state; // mát 4
    state = applySaveReconciliation(
      state,
      {
        date: '2027-01-01',
        shift: 'morning',
        staffMorning: 'An',
        staffEvening: '',
        shiftNote: 'Chốt tạm ca sáng',
        syncActualToStock: false,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 2,
            actualDisplay: 4,
            actualFreezer: 4,
            reason: '',
          },
        ],
      },
      new Date(2027, 0, 1, 14, 0)
    ).state;

    // 16:00 bán thêm 1 hộp nữa → tồn máy còn 3
    state = applyQuickDeduct(state, 'mousse-dau', 1, new Date(2027, 0, 1, 16, 0)).state;

    const rep = buildDailyReport(state, '2027-01-01');
    expect(rep.reconciled).toBe(true);
    expect(rep.reconciliationStale).toBe(true);
    const mousse = rep.rows.find((r) => r.itemId === 'mousse-dau')!;
    expect(mousse.openingDisplay).toBe(6);
    expect(mousse.closingDisplay).toBe(3); // Phản ánh tồn mới nhất, không bị đóng băng ở 4!
  });

  it('dữ liệu mẫu ngày mùng 1 đầu tháng (01/01/2027) vẫn sinh đủ 4 ngày đối soát tháng trước + hôm nay', () => {
    const sample = createSampleDemoState(new Date(2027, 0, 1, 15, 0));
    const decReport = buildMonthlyReport(sample, '2026-12');
    const janReport = buildMonthlyReport(sample, '2027-01');

    expect(decReport.activeDays).toBe(4);
    expect(decReport.totals.reconciledDays).toBe(4);
    expect(decReport.totals.totalDiscrepancyItems).toBe(1); // Ngày 31/12 có 1 món lệch kèm giải trình
    expect(janReport.activeDays).toBe(1);
    expect(janReport.totals.totalSold).toBeGreaterThan(0);
  });
});
