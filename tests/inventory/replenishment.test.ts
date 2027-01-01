import { describe, expect, it } from 'vitest';
import { createDefaultItems } from '../../src/inventory/data/defaultCatalog';
import {
  computeReplenishmentList,
  formatKitchenZaloMessage,
} from '../../src/inventory/engine/replenishment';

describe('Thuật toán tính Lệnh Báo Bếp & Fill Tủ (replenishment)', () => {
  it('khởi tạo mặc định 16 món đều đủ định mức và không cần báo bếp', () => {
    const items = createDefaultItems();
    expect(items).toHaveLength(16);

    const recs = computeReplenishmentList(items);
    expect(recs.every((r) => !r.needsAction && r.status === 'ok')).toBe(true);
  });

  it('Mousse (tủ mát 6 / cấp đông ≥ 4): tính đúng rã đông và bù tủ cấp đông', () => {
    const items = createDefaultItems();
    const mousseDau = items.find((i) => i.id === 'mousse-dau')!;
    // Kịch bản 1 từ spec: tủ mát 2/6, tủ cấp đông 5/4
    mousseDau.displayQty = 2;
    mousseDau.freezerQty = 5;

    const rec = computeReplenishmentList(items).find((r) => r.item.id === 'mousse-dau')!;
    expect(rec.displayDeficit).toBe(4);
    expect(rec.thawFillQty).toBe(4);
    expect(rec.freezerAfterThaw).toBe(1);
    expect(rec.kitchenProduceQty).toBe(3); // Sau khi rã đông còn 1 < 4 → làm mới 3 hộp
    expect(rec.produceDestination).toBe('freezer');
    expect(rec.needsAction).toBe(true);
  });

  it('Mousse khi tủ cấp đông không đủ để fill tủ mát: gộp thiếu vào kitchenProduceQty', () => {
    const items = createDefaultItems();
    const mousseXoai = items.find((i) => i.id === 'mousse-xoai')!;
    mousseXoai.displayQty = 1; // thiếu 5
    mousseXoai.freezerQty = 2; // chỉ rã đông được 2, còn thiếu 3 cho mát + 4 cho đông = 7

    const rec = computeReplenishmentList(items).find((r) => r.item.id === 'mousse-xoai')!;
    expect(rec.thawFillQty).toBe(2);
    expect(rec.displayUnmet).toBe(3);
    expect(rec.freezerAfterThaw).toBe(0);
    expect(rec.kitchenProduceQty).toBe(7);
    expect(rec.status).toBe('urgent');
  });

  it('Tiramisu (tủ mát 4 / cấp đông ≥ 10): tính đúng rã đông và bù cấp đông', () => {
    const items = createDefaultItems();
    const tira = items.find((i) => i.id === 'tiramisu-truyen-thong')!;
    // Kịch bản 2 từ spec: mát 1/4, đông 12/10 → rã đông 3, đông còn 9 → làm thêm 1
    tira.displayQty = 1;
    tira.freezerQty = 12;

    const rec = computeReplenishmentList(items).find(
      (r) => r.item.id === 'tiramisu-truyen-thong'
    )!;
    expect(rec.thawFillQty).toBe(3);
    expect(rec.freezerAfterThaw).toBe(9);
    expect(rec.kitchenProduceQty).toBe(1);
    expect(rec.status).toBe('warning');
  });

  it('Bánh su kem (13 hộp): ổn định khi >= 5 hộp và báo làm mới khi < 5 hộp', () => {
    const items = createDefaultItems();
    const sukem = items.find((i) => i.id === 'banh-su-kem')!;

    // Còn 6 hộp → ổn định
    sukem.displayQty = 6;
    let rec = computeReplenishmentList(items).find((r) => r.item.id === 'banh-su-kem')!;
    expect(rec.needsAction).toBe(false);
    expect(rec.kitchenProduceQty).toBe(0);
    expect(rec.status).toBe('ok');

    // Ranh giới đúng 5 hộp → vẫn ổn định (chưa dưới 5)
    sukem.displayQty = 5;
    rec = computeReplenishmentList(items).find((r) => r.item.id === 'banh-su-kem')!;
    expect(rec.needsAction).toBe(false);
    expect(rec.kitchenProduceQty).toBe(0);
    expect(rec.actionSummary).toContain('sát ngưỡng');

    // Tụt xuống 4 hộp (< 5) → kích hoạt làm mới 9 hộp để đủ 13
    sukem.displayQty = 4;
    rec = computeReplenishmentList(items).find((r) => r.item.id === 'banh-su-kem')!;
    expect(rec.needsAction).toBe(true);
    expect(rec.status).toBe('urgent');
    expect(rec.kitchenProduceQty).toBe(9);
  });

  it('Bông lan trứng muối (6 cái/vị): ưu tiên vị hết trước xếp hạng #1', () => {
    const items = createDefaultItems();
    const bltm1 = items.find((i) => i.id === 'bltm-truyen-thong')!;
    const bltm2 = items.find((i) => i.id === 'bltm-sot-pho-mai')!;
    const bltm3 = items.find((i) => i.id === 'bltm-3-sot')!;

    // Sốt phô mai hết lúc 10:00, Truyền thống hết lúc 11:00, 3 sốt còn 3 cái
    bltm2.displayQty = 0;
    bltm2.emptiedAt = '2026-12-31T03:00:00.000Z';
    bltm1.displayQty = 0;
    bltm1.emptiedAt = '2026-12-31T04:00:00.000Z';
    bltm3.displayQty = 3;

    const recs = computeReplenishmentList(items);
    const r1 = recs.find((r) => r.item.id === 'bltm-truyen-thong')!;
    const r2 = recs.find((r) => r.item.id === 'bltm-sot-pho-mai')!;
    const r3 = recs.find((r) => r.item.id === 'bltm-3-sot')!;

    expect(r2.priorityRank).toBe(1);
    expect(r2.kitchenProduceQty).toBe(6);
    expect(r1.priorityRank).toBe(2);
    expect(r1.kitchenProduceQty).toBe(6);
    expect(r3.priorityRank).toBe(3);
    expect(r3.kitchenProduceQty).toBe(3);
  });

  it('Bánh bơ chanh vàng (5 cái = 1 mẻ): báo làm theo bội số 1 mẻ 5 cái', () => {
    const items = createDefaultItems();
    const lemon = items.find((i) => i.id === 'banh-bo-chanh-vang')!;

    lemon.displayQty = 3;
    const rec = computeReplenishmentList(items).find(
      (r) => r.item.id === 'banh-bo-chanh-vang'
    )!;
    expect(rec.needsAction).toBe(true);
    expect(rec.kitchenProduceBatches).toBe(1);
    expect(rec.kitchenProduceQty).toBe(5);
    expect(rec.actionSummary).toContain('1 mẻ');
  });

  it('Vỏ bánh mì chuột (40) & Vỏ bánh mì kem phô mai (10): tính đúng thiếu cấp đông', () => {
    const items = createDefaultItems();
    const chuot = items.find((i) => i.id === 'vo-banh-mi-chuot')!;
    const phomai = items.find((i) => i.id === 'vo-banh-mi-kem-pho-mai')!;

    chuot.freezerQty = 25;
    phomai.freezerQty = 2;

    const recs = computeReplenishmentList(items);
    const rChuot = recs.find((r) => r.item.id === 'vo-banh-mi-chuot')!;
    const rPhoMai = recs.find((r) => r.item.id === 'vo-banh-mi-kem-pho-mai')!;

    expect(rChuot.kitchenProduceQty).toBe(15);
    expect(rChuot.status).toBe('warning');
    expect(rPhoMai.kitchenProduceQty).toBe(8);
    expect(rPhoMai.status).toBe('urgent');
  });

  it('tạo tin nhắn Zalo báo bếp đầy đủ 2 mục Rã đông Fill và Bếp làm mới', () => {
    const items = createDefaultItems();
    items.find((i) => i.id === 'mousse-dau')!.displayQty = 2;
    items.find((i) => i.id === 'vo-banh-mi-chuot')!.freezerQty = 30;

    const recs = computeReplenishmentList(items);
    const msg = formatKitchenZaloMessage(recs, '2026-12-31', 'morning');

    expect(msg).toContain('31/12/2026');
    expect(msg).toContain('RÃ ĐÔNG & FILL RA TỦ MÁT');
    expect(msg).toContain('Mousse Dâu');
    expect(msg).toContain('BẾP LÀM MẺ MỚI');
    expect(msg).toContain('Vỏ bánh mì chuột');
  });
});
