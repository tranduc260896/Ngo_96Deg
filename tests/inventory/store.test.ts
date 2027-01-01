import { describe, expect, it } from 'vitest';
import { createInitialInventoryState } from '../../src/inventory/data/defaultCatalog';
import {
  applyAuditAdjust,
  applyKitchenProduce,
  applyQuickDeduct,
  applySaveReconciliation,
  applyThawAndFill,
  applyUndo,
  applyUpsertItem,
  applyWasteOrGift,
  createBackupJson,
  validateAndParseBackup,
} from '../../src/inventory/storage/inventoryStore';

describe('Giao dịch kho nguyên tử, Đối soát KiotViet không trừ 2 lần & Undo (inventoryStore)', () => {
  it('trừ bán thực tại (-1) trên tủ mát và tủ cấp đông vỏ bánh, sau đó Hoàn tác nguyên vẹn', () => {
    const base = createInitialInventoryState(new Date(2026, 11, 31, 9, 0));

    // Trừ bán thực tại Mousse Dâu (tủ mát: 6 -> 5)
    const r1 = applyQuickDeduct(base, 'mousse-dau', 1, new Date(2026, 11, 31, 9, 5));
    expect(r1.error).toBeUndefined();
    expect(r1.state.items.find((i) => i.id === 'mousse-dau')!.displayQty).toBe(5);
    expect(r1.createdTransactions[0].type).toBe('sale_quick');

    // Trừ vỏ bánh mì chuột (tủ cấp đông: 40 -> 39)
    const r2 = applyQuickDeduct(
      r1.state,
      'vo-banh-mi-chuot',
      1,
      new Date(2026, 11, 31, 9, 10)
    );
    expect(r2.state.items.find((i) => i.id === 'vo-banh-mi-chuot')!.freezerQty).toBe(39);

    // Hoàn tác trừ nhanh Vỏ bánh mì chuột → về 40
    const undone = applyUndo(r2.state, r2.undoToken!);
    expect(undone.state.items.find((i) => i.id === 'vo-banh-mi-chuot')!.freezerQty).toBe(40);
    expect(undone.state.transactions).toHaveLength(1);
  });

  it('đối soát KiotViet cuối ngày KHÔNG trừ tồn kho lần 2 và bắt buộc giải trình khi lệch kho ≠ 0', () => {
    const now = new Date(2026, 11, 31, 21, 0);
    let state = createInitialInventoryState(new Date(2026, 11, 31, 8, 0));

    // Trong ca: nhân viên bấm trừ thực tại 3 Mousse Dâu (tủ mát 6 -> 3, đông vẫn 4 → tổng 7)
    state = applyQuickDeduct(state, 'mousse-dau', 3, new Date(2026, 11, 31, 11, 0)).state;

    // 1) Trường hợp KHỚP 100%: KiotViet = 3, thực tế mát = 3, đông = 4
    const matched = applySaveReconciliation(
      state,
      {
        date: '2026-12-31',
        shift: 'evening',
        staffMorning: 'An',
        staffEvening: 'Bình',
        shiftNote: 'Khớp',
        syncActualToStock: true,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 3,
            actualDisplay: 3,
            actualFreezer: 4,
            reason: '',
          },
        ],
      },
      now
    );

    expect(matched.error).toBeUndefined();
    // Tuyệt đối KHÔNG trừ tồn kho lần 2 (tủ mát vẫn giữ nguyên 3, không bị trừ tiếp xuống 0!)
    expect(matched.state.items.find((i) => i.id === 'mousse-dau')!.displayQty).toBe(3);
    expect(matched.state.items.find((i) => i.id === 'mousse-dau')!.freezerQty).toBe(4);
    expect(matched.state.reconciliations['2026-12-31']).toBeDefined();

    // 2) Trường hợp LỆCH KHO (KiotViet chỉ ghi 2, thực tế còn 3+4=7, lý thuyết = 10-2=8 → lệch -1) mà KHÔNG ghi lý do → phải chặn!
    const missingReason = applySaveReconciliation(
      state,
      {
        date: '2026-12-31',
        shift: 'evening',
        staffMorning: 'An',
        staffEvening: 'Bình',
        shiftNote: '',
        syncActualToStock: true,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 2,
            actualDisplay: 3,
            actualFreezer: 4,
            reason: '   ',
          },
        ],
      },
      now
    );
    expect(missingReason.error).toContain('Mousse Dâu');

    // 3) Khi điền đầy đủ lý do giải trình → lưu thành công và vẫn không trừ tồn lần 2
    const withReason = applySaveReconciliation(
      state,
      {
        date: '2026-12-31',
        shift: 'evening',
        staffMorning: 'An',
        staffEvening: 'Bình',
        shiftNote: 'Đã rà soát',
        syncActualToStock: true,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 2,
            actualDisplay: 3,
            actualFreezer: 4,
            reason: 'Hủy / hỏng bánh chưa kịp ghi',
          },
        ],
      },
      now
    );
    expect(withReason.error).toBeUndefined();
    expect(withReason.state.items.find((i) => i.id === 'mousse-dau')!.displayQty).toBe(3);
    expect(
      withReason.state.reconciliations['2026-12-31'].entries['mousse-dau'].reason
    ).toBe('Hủy / hỏng bánh chưa kịp ghi');
  });

  it('rã đông fill nguyên tử và chặn rã đông vượt tồn tủ cấp đông', () => {
    const base = createInitialInventoryState(new Date(2026, 11, 31, 10, 0));
    const sold = applyQuickDeduct(base, 'mousse-dau', 4).state; // mát 2, đông 4

    const invalid = applyThawAndFill(sold, 'mousse-dau', 5);
    expect(invalid.error).toBeDefined();

    const valid = applyThawAndFill(sold, 'mousse-dau', 3);
    expect(valid.error).toBeUndefined();
    const item = valid.state.items.find((i) => i.id === 'mousse-dau')!;
    expect(item.freezerQty).toBe(1);
    expect(item.displayQty).toBe(5);
  });

  it('bếp nhập mới xóa mốc emptiedAt của BLTM, ghi hủy & kiểm kê chính xác', () => {
    const base = createInitialInventoryState(new Date(2026, 11, 31, 10, 0));
    const emptyRes = applyQuickDeduct(base, 'bltm-truyen-thong', 6);
    expect(emptyRes.state.items.find((i) => i.id === 'bltm-truyen-thong')!.emptiedAt).not.toBeNull();

    const prodRes = applyKitchenProduce(emptyRes.state, 'bltm-truyen-thong', 6);
    const bltm = prodRes.state.items.find((i) => i.id === 'bltm-truyen-thong')!;
    expect(bltm.displayQty).toBe(6);
    expect(bltm.emptiedAt).toBeNull();

    const wasteRes = applyWasteOrGift(prodRes.state, 'bltm-truyen-thong', 'display', 2, 'Hết hạn');
    expect(wasteRes.state.items.find((i) => i.id === 'bltm-truyen-thong')!.displayQty).toBe(4);

    const auditRes = applyAuditAdjust(wasteRes.state, 'bltm-truyen-thong', 3, 0, 'Đếm thực tế');
    expect(auditRes.state.items.find((i) => i.id === 'bltm-truyen-thong')!.displayQty).toBe(3);
    expect(auditRes.createdTransactions[0].displayDelta).toBe(-1);
  });

  it('thêm vị mới, kiểm định ngưỡng không hợp lệ và sao lưu/khôi phục JSON', () => {
    const base = createInitialInventoryState(new Date(2026, 11, 31, 10, 0));

    const bad = applyUpsertItem(base, {
      name: 'Bánh thử lỗi',
      group: 'other',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'display_only',
      displayTarget: 5,
      freezerMin: 0,
      reorderThreshold: 8,
      batchSize: null,
      trackFirstEmpty: false,
      note: '',
    });
    expect(bad.error).toBeDefined();

    const added = applyUpsertItem(base, {
      name: 'Mousse Chanh dây',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      note: 'Vị theo mùa',
    });
    expect(added.error).toBeUndefined();
    expect(added.state.items).toHaveLength(17);

    const json = createBackupJson(added.state);
    const parsed = validateAndParseBackup(json);
    expect(parsed.error).toBeUndefined();
    expect(parsed.state?.items).toHaveLength(17);

    const broken = validateAndParseBackup('{"app":"wrong"}');
    expect(broken.state).toBeNull();
    expect(broken.error).toBeDefined();
  });

  it('đồng bộ tồn thực đếm cuối ngày (syncActualToStock) chỉ tạo audit_adjust, không trừ KiotViet lần 2 và hỗ trợ Undo', () => {
    const now = new Date(2027, 0, 1, 21, 0);
    let state = createInitialInventoryState(new Date(2027, 0, 1, 8, 0));
    // Trong ca trừ thực tại 3 hộp Mousse Dâu → tủ mát còn 3, đông 4
    state = applyQuickDeduct(state, 'mousse-dau', 3, new Date(2027, 0, 1, 11, 0)).state;

    // Cuối ngày KiotViet = 3, nhưng thực đếm tủ mát chỉ còn 2 (thiếu 1) → ghi giải trình & bật syncActualToStock
    const recon = applySaveReconciliation(
      state,
      {
        date: '2027-01-01',
        shift: 'evening',
        staffMorning: 'Lan',
        staffEvening: 'Minh',
        shiftNote: 'Kiểm đếm cuối ngày',
        syncActualToStock: true,
        entries: [
          {
            itemId: 'mousse-dau',
            kiotvietSold: 3,
            actualDisplay: 2,
            actualFreezer: 4,
            reason: 'Hủy / hỏng bánh chưa kịp ghi',
          },
        ],
      },
      now
    );

    expect(recon.error).toBeUndefined();
    expect(recon.createdTransactions).toHaveLength(1);
    expect(recon.createdTransactions[0].type).toBe('audit_adjust');
    expect(recon.createdTransactions[0].displayDelta).toBe(-1);
    // Tồn tủ mát là 2 (đúng thực đếm), KHÔNG bị trừ thêm 3 KiotViet!
    expect(recon.state.items.find((i) => i.id === 'mousse-dau')!.displayQty).toBe(2);

    // Hoàn tác phiếu audit_adjust → tủ mát quay lại 3
    const undone = applyUndo(recon.state, recon.undoToken!);
    expect(undone.state.items.find((i) => i.id === 'mousse-dau')!.displayQty).toBe(3);
  });

  it('tự động di trú (migrate) bản sao lưu cũ schemaVersion 1 (có sale_kiotviet/sale_app) lên schemaVersion 2', () => {
    const base = createInitialInventoryState(new Date(2027, 0, 1, 8, 0));
    const legacyPayload = JSON.stringify({
      app: 'tiem-banh-ngo-inventory',
      exportedAt: '2026-12-31T10:00:00.000Z',
      state: {
        schemaVersion: 1,
        updatedAt: '2026-12-31T10:00:00.000Z',
        activeShift: 'morning',
        items: base.items,
        transactions: [
          {
            id: 'old-1',
            timestamp: '2026-12-31T04:00:00.000Z',
            businessDate: '2026-12-31',
            shift: 'morning',
            itemId: 'mousse-dau',
            itemName: 'Mousse Dâu',
            type: 'sale_app',
            zone: 'display',
            quantity: 2,
            displayDelta: -2,
            freezerDelta: 0,
            unitPrice: 40000,
            shortageWarning: 0,
            note: 'Legacy app tx',
            batchGroupId: null,
          },
        ],
      },
    });

    const parsed = validateAndParseBackup(legacyPayload);
    expect(parsed.error).toBeUndefined();
    expect(parsed.state?.schemaVersion).toBe(2);
    expect(parsed.state?.transactions[0].type).toBe('sale_quick');
    expect(parsed.state?.reconciliations).toEqual({});
  });
});
