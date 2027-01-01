import type {
  DailyReconciliation,
  InventoryItem,
  InventoryState,
  ReconciliationItemRecord,
  StockTransaction,
} from '../types';
import { detectCurrentShift, getLocalDateString, shiftDateString } from '../engine/dateUtils';

export function createDefaultItems(): InventoryItem[] {
  return [
    // ── MOUSSE (5 vị: Tủ trưng bày 6 hộp · Tủ cấp đông ≥ 4 hộp) ──
    {
      id: 'mousse-dau',
      name: 'Mousse Dâu',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayQty: 6,
      freezerQty: 4,
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 10,
      note: 'Tủ mát 6 hộp · Cấp đông ≥ 4 hộp',
    },
    {
      id: 'mousse-viet-quat',
      name: 'Mousse Việt quất',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayQty: 6,
      freezerQty: 4,
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 11,
      note: 'Tủ mát 6 hộp · Cấp đông ≥ 4 hộp',
    },
    {
      id: 'mousse-xoai',
      name: 'Mousse Xoài',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayQty: 6,
      freezerQty: 4,
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 12,
      note: 'Tủ mát 6 hộp · Cấp đông ≥ 4 hộp',
    },
    {
      id: 'mousse-dua-luoi',
      name: 'Mousse Dưa lưới',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayQty: 6,
      freezerQty: 4,
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 13,
      note: 'Tủ mát 6 hộp · Cấp đông ≥ 4 hộp',
    },
    {
      id: 'mousse-phuc-bon-tu',
      name: 'Mousse Phúc bồn tử',
      group: 'mousse',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'dual',
      displayQty: 6,
      freezerQty: 4,
      displayTarget: 6,
      freezerMin: 4,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 14,
      note: 'Tủ mát 6 hộp · Cấp đông ≥ 4 hộp',
    },

    // ── TIRAMISU (4 vị: Tủ trưng bày 4 hộp · Tủ cấp đông ≥ 10 hộp) ──
    {
      id: 'tiramisu-truyen-thong',
      name: 'Tiramisu Truyền thống',
      group: 'tiramisu',
      unit: 'hộp',
      unitPrice: 65000,
      storageMode: 'dual',
      displayQty: 4,
      freezerQty: 10,
      displayTarget: 4,
      freezerMin: 10,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 20,
      note: 'Tủ mát 4 hộp · Cấp đông ≥ 10 hộp',
    },
    {
      id: 'tiramisu-dau-tay',
      name: 'Tiramisu Dâu tây',
      group: 'tiramisu',
      unit: 'hộp',
      unitPrice: 65000,
      storageMode: 'dual',
      displayQty: 4,
      freezerQty: 10,
      displayTarget: 4,
      freezerMin: 10,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 21,
      note: 'Tủ mát 4 hộp · Cấp đông ≥ 10 hộp',
    },
    {
      id: 'tiramisu-xoai',
      name: 'Tiramisu Xoài',
      group: 'tiramisu',
      unit: 'hộp',
      unitPrice: 65000,
      storageMode: 'dual',
      displayQty: 4,
      freezerQty: 10,
      displayTarget: 4,
      freezerMin: 10,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 22,
      note: 'Tủ mát 4 hộp · Cấp đông ≥ 10 hộp',
    },
    {
      id: 'tiramisu-viet-quat',
      name: 'Tiramisu Việt quất',
      group: 'tiramisu',
      unit: 'hộp',
      unitPrice: 65000,
      storageMode: 'dual',
      displayQty: 4,
      freezerQty: 10,
      displayTarget: 4,
      freezerMin: 10,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 23,
      note: 'Tủ mát 4 hộp · Cấp đông ≥ 10 hộp',
    },

    // ── BÔNG LAN TRỨNG MUỐI (3 vị: Tủ trưng bày 6 cái/loại · Vị nào hết trước bơm trước) ──
    {
      id: 'bltm-truyen-thong',
      name: 'BLTM Truyền thống',
      group: 'bltm',
      unit: 'cái',
      unitPrice: 35000,
      storageMode: 'display_only',
      displayQty: 6,
      freezerQty: 0,
      displayTarget: 6,
      freezerMin: 0,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: true,
      emptiedAt: null,
      active: true,
      sortOrder: 30,
      note: 'Kiểm mỗi ngày · Vị nào hết trước mẻ sau bơm trước cho đủ 6 cái',
    },
    {
      id: 'bltm-sot-pho-mai',
      name: 'BLTM Sốt phô mai',
      group: 'bltm',
      unit: 'cái',
      unitPrice: 45000,
      storageMode: 'display_only',
      displayQty: 6,
      freezerQty: 0,
      displayTarget: 6,
      freezerMin: 0,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: true,
      emptiedAt: null,
      active: true,
      sortOrder: 31,
      note: 'Kiểm mỗi ngày · Vị nào hết trước mẻ sau bơm trước cho đủ 6 cái',
    },
    {
      id: 'bltm-3-sot',
      name: 'BLTM 3 sốt',
      group: 'bltm',
      unit: 'cái',
      unitPrice: 55000,
      storageMode: 'display_only',
      displayQty: 6,
      freezerQty: 0,
      displayTarget: 6,
      freezerMin: 0,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: true,
      emptiedAt: null,
      active: true,
      sortOrder: 32,
      note: 'Kiểm mỗi ngày · Vị nào hết trước mẻ sau bơm trước cho đủ 6 cái',
    },

    // ── BÁNH SU KEM (Tủ trưng bày 13 hộp · Về dưới 5 hộp sẽ làm mới) ──
    {
      id: 'banh-su-kem',
      name: 'Bánh su kem',
      group: 'sukem',
      unit: 'hộp',
      unitPrice: 40000,
      storageMode: 'display_only',
      displayQty: 13,
      freezerQty: 0,
      displayTarget: 13,
      freezerMin: 0,
      reorderThreshold: 5,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 40,
      note: 'Định mức 13 hộp · Khi về dưới 5 hộp mới làm mẻ mới',
    },

    // ── BÁNH BƠ CHANH VÀNG (Tủ trưng bày 5 cái = 1 mẻ) ──
    {
      id: 'banh-bo-chanh-vang',
      name: 'Bánh bơ chanh vàng',
      group: 'lemon_butter',
      unit: 'cái',
      unitPrice: 50000,
      storageMode: 'display_only',
      displayQty: 5,
      freezerQty: 0,
      displayTarget: 5,
      freezerMin: 0,
      reorderThreshold: null,
      batchSize: 5,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 50,
      note: 'Định mức 5 cái · Làm theo bội số 1 mẻ = 5 cái',
    },

    // ── VỎ BÁNH MÌ CẤP ĐÔNG (Chuột: 40 cái · Kem phô mai: 10 cái) ──
    {
      id: 'vo-banh-mi-chuot',
      name: 'Vỏ bánh mì chuột',
      group: 'bread_shell',
      unit: 'cái',
      unitPrice: 15000,
      storageMode: 'freezer_only',
      displayQty: 0,
      freezerQty: 40,
      displayTarget: 0,
      freezerMin: 40,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 60,
      note: 'Cấp đông 40 cái · Trừ vỏ khi bán bánh mì chuột',
    },
    {
      id: 'vo-banh-mi-kem-pho-mai',
      name: 'Vỏ bánh mì kem phô mai',
      group: 'bread_shell',
      unit: 'cái',
      unitPrice: 25000,
      storageMode: 'freezer_only',
      displayQty: 0,
      freezerQty: 10,
      displayTarget: 0,
      freezerMin: 10,
      reorderThreshold: null,
      batchSize: null,
      trackFirstEmpty: false,
      emptiedAt: null,
      active: true,
      sortOrder: 61,
      note: 'Cấp đông 10 cái · Trừ vỏ khi bán bánh mì kem phô mai',
    },
  ];
}

export function createInitialInventoryState(now: Date = new Date()): InventoryState {
  return {
    schemaVersion: 2,
    updatedAt: now.toISOString(),
    activeShift: detectCurrentShift(now),
    items: createDefaultItems(),
    transactions: [],
    reconciliations: {},
  };
}

/**
 * Tạo dữ liệu mẫu nhiều ngày trong tháng hiện tại theo đúng quy trình 2 vòng:
 * - Trong ca: trừ bán thực tại, rã đông fill, nhập bếp, hủy bánh
 * - Cuối ngày (các ngày trước): đã lưu đối soát KiotViet (kèm 1 ngày có lệch kho + giải trình mẫu)
 * - Hôm nay: đang bán trong ca (chưa chốt đối soát cuối ngày) để test trực tiếp tab Đối soát & Báo bếp
 */
export function createSampleDemoState(now: Date = new Date()): InventoryState {
  const today = getLocalDateString(now);
  const items = createDefaultItems();
  const itemMap = new Map(items.map((it) => [it.id, it]));
  const transactions: StockTransaction[] = [];
  const reconciliations: Record<string, DailyReconciliation> = {};
  let seq = 1;

  const pushTx = (
    businessDate: string,
    hour: number,
    shift: 'morning' | 'evening',
    itemId: string,
    type: StockTransaction['type'],
    qty: number,
    note = ''
  ) => {
    const item = itemMap.get(itemId);
    if (!item || qty <= 0) return;

    const [y, m, d] = businessDate.split('-').map(Number);
    const ts = new Date(y, m - 1, d, hour, (seq * 7) % 55).toISOString();

    let displayDelta = 0;
    let freezerDelta = 0;
    let zone: StockTransaction['zone'] = 'display';
    let shortageWarning = 0;

    if (type === 'sale_quick') {
      if (item.storageMode === 'freezer_only') {
        zone = 'freezer';
        const actual = Math.min(qty, item.freezerQty);
        freezerDelta = -actual;
        shortageWarning = qty - actual;
        item.freezerQty -= actual;
      } else {
        zone = 'display';
        const actual = Math.min(qty, item.displayQty);
        displayDelta = -actual;
        shortageWarning = qty - actual;
        item.displayQty -= actual;
        if (item.trackFirstEmpty && item.displayQty === 0 && !item.emptiedAt) {
          item.emptiedAt = ts;
        }
      }
    } else if (type === 'thaw_fill' && item.storageMode === 'dual') {
      const actual = Math.min(qty, item.freezerQty);
      if (actual <= 0) return;
      zone = 'both';
      freezerDelta = -actual;
      displayDelta = actual;
      item.freezerQty -= actual;
      item.displayQty += actual;
      qty = actual;
    } else if (type === 'kitchen_produce') {
      if (item.storageMode === 'display_only') {
        zone = 'display';
        displayDelta = qty;
        item.displayQty += qty;
        if (item.trackFirstEmpty && item.displayQty > 0) item.emptiedAt = null;
      } else {
        zone = 'freezer';
        freezerDelta = qty;
        item.freezerQty += qty;
      }
    } else if (type === 'waste_gift') {
      zone = item.storageMode === 'freezer_only' ? 'freezer' : 'display';
      if (zone === 'freezer') {
        const actual = Math.min(qty, item.freezerQty);
        freezerDelta = -actual;
        item.freezerQty -= actual;
      } else {
        const actual = Math.min(qty, item.displayQty);
        displayDelta = -actual;
        item.displayQty -= actual;
      }
    }

    transactions.push({
      id: `demo-tx-${seq++}`,
      timestamp: ts,
      businessDate,
      shift,
      itemId: item.id,
      itemName: item.name,
      type,
      zone,
      quantity: qty,
      displayDelta,
      freezerDelta,
      unitPrice: item.unitPrice,
      shortageWarning,
      note,
      batchGroupId: null,
    });
  };

  // Luôn tạo đủ 4 ngày đối soát trước đó (kể cả khi hôm nay là ngày mùng 1 đầu tháng)
  const pastOffsets = [4, 3, 2, 1];

  for (const off of pastOffsets) {
    const dStr = shiftDateString(today, -off);
    const daySold: Record<string, number> = {
      'mousse-dau': 3,
      'tiramisu-truyen-thong': 2,
      'vo-banh-mi-chuot': 14,
      'vo-banh-mi-kem-pho-mai': 4,
      'bltm-sot-pho-mai': 5,
      'banh-su-kem': 7,
      'banh-bo-chanh-vang': 3,
    };

    pushTx(dStr, 10, 'morning', 'mousse-dau', 'sale_quick', 3, 'Trừ bán trong ca');
    pushTx(dStr, 11, 'morning', 'tiramisu-truyen-thong', 'sale_quick', 2, 'Trừ bán trong ca');
    pushTx(dStr, 12, 'morning', 'vo-banh-mi-chuot', 'sale_quick', 14, 'Trừ vỏ trong ca');
    pushTx(dStr, 12, 'morning', 'vo-banh-mi-kem-pho-mai', 'sale_quick', 4, 'Trừ vỏ trong ca');
    pushTx(dStr, 15, 'evening', 'mousse-dau', 'thaw_fill', 3, 'Rã đông fill ca chiều');
    pushTx(dStr, 16, 'evening', 'mousse-dau', 'kitchen_produce', 3, 'Bếp bù cấp đông');
    pushTx(dStr, 16, 'evening', 'tiramisu-truyen-thong', 'thaw_fill', 2);
    pushTx(dStr, 17, 'evening', 'tiramisu-truyen-thong', 'kitchen_produce', 2);
    pushTx(dStr, 17, 'evening', 'vo-banh-mi-chuot', 'kitchen_produce', 14);
    pushTx(dStr, 17, 'evening', 'vo-banh-mi-kem-pho-mai', 'kitchen_produce', 4);
    pushTx(dStr, 18, 'evening', 'bltm-sot-pho-mai', 'sale_quick', 5, 'Trừ bán trong ca');
    pushTx(dStr, 19, 'evening', 'bltm-sot-pho-mai', 'kitchen_produce', 5, 'Bơm bù mẻ tối');
    pushTx(dStr, 19, 'evening', 'banh-su-kem', 'sale_quick', 7, 'Trừ bán trong ca');
    pushTx(dStr, 20, 'evening', 'banh-su-kem', 'kitchen_produce', 7, 'Làm mẻ mới su kem');
    pushTx(dStr, 20, 'evening', 'banh-bo-chanh-vang', 'sale_quick', 3, 'Trừ bán trong ca');
    pushTx(dStr, 21, 'evening', 'banh-bo-chanh-vang', 'kitchen_produce', 3);

    if (off === 2) {
      pushTx(dStr, 21, 'evening', 'mousse-xoai', 'waste_gift', 1, 'Hủy bánh sứt góc cuối ca');
      pushTx(dStr, 21, 'evening', 'mousse-xoai', 'thaw_fill', 1);
      pushTx(dStr, 21, 'evening', 'mousse-xoai', 'kitchen_produce', 1);
    }

    // Lưu đối soát KiotViet cuối ngày cho ngày trước đó
    const entries: Record<string, ReconciliationItemRecord> = {};
    for (const it of items) {
      let kiotSold = daySold[it.id] ?? 0;
      let reason = '';
      // Ngày cách 1 ngày tạo 1 món lệch mẫu (thiếu 1) kèm lý do giải trình rõ ràng
      if (off === 1 && it.id === 'mousse-dau') {
        kiotSold = 2; // Thực tế đã trừ 3, KiotViet ghi 2 → Lệch -1
        reason = 'Hủy / hỏng bánh chưa kịp ghi (1 hộp rơi lúc đóng gói)';
      }
      entries[it.id] = {
        itemId: it.id,
        kiotvietSold: kiotSold,
        actualDisplay: it.displayQty,
        actualFreezer: it.freezerQty,
        reason,
      };
    }

    const [y, m, d] = dStr.split('-').map(Number);
    reconciliations[dStr] = {
      date: dStr,
      savedAt: new Date(y, m - 1, d, 21, 45).toISOString(),
      shift: 'evening',
      staffMorning: 'NV Ca Sáng',
      staffEvening: 'NV Ca Tối',
      shiftNote: off === 1 ? 'Có 1 hộp Mousse Dâu lệch -1 đã giải trình rõ' : 'Chốt ca khớp 100%',
      entries,
    };
  }

  // Hôm nay: nhân viên đang bấm trừ bán thực tại trong ca (chưa chốt đối soát cuối ngày)
  pushTx(today, 9, 'morning', 'mousse-dau', 'sale_quick', 4, 'Trừ bán thực tại ca sáng');
  pushTx(today, 10, 'morning', 'tiramisu-truyen-thong', 'sale_quick', 3, 'Trừ bán thực tại ca sáng');
  pushTx(today, 11, 'morning', 'bltm-sot-pho-mai', 'sale_quick', 6, 'Hết sạch trước trong ca sáng');
  pushTx(today, 12, 'morning', 'bltm-truyen-thong', 'sale_quick', 4, 'Trừ bán thực tại');
  pushTx(today, 13, 'morning', 'banh-su-kem', 'sale_quick', 9, 'Trừ bán thực tại (về dưới 5 hộp)');
  pushTx(today, 14, 'evening', 'banh-bo-chanh-vang', 'sale_quick', 3, 'Trừ bán thực tại');
  pushTx(today, 14, 'evening', 'vo-banh-mi-chuot', 'sale_quick', 15, 'Trừ vỏ bánh mì chuột');
  pushTx(today, 15, 'evening', 'vo-banh-mi-kem-pho-mai', 'sale_quick', 4, 'Trừ vỏ bánh mì kem phô mai');

  return {
    schemaVersion: 2,
    updatedAt: now.toISOString(),
    activeShift: detectCurrentShift(now),
    items,
    transactions,
    reconciliations,
  };
}
