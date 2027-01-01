import type {
  BackupPayload,
  DailyReconciliation,
  InventoryItem,
  InventoryState,
  ReconciliationItemRecord,
  SaveReconciliationPayload,
  ShiftType,
  StockTransaction,
  UpsertItemInput,
} from '../types';
import { createInitialInventoryState } from '../data/defaultCatalog';
import { getLocalDateString } from '../engine/dateUtils';
import { buildDailyReport } from '../engine/reports';

export const INVENTORY_STORAGE_KEY = 'tiem_banh_ngo_inventory_v2';
const LEGACY_STORAGE_KEY_V1 = 'tiem_banh_ngo_inventory_v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sanitizeNonNegInt(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.floor(value);
}

function sanitizeSlug(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

function updateItemEmptiedAt(
  item: InventoryItem,
  prevDisplayQty: number,
  nextDisplayQty: number,
  timestamp: string
): string | null {
  if (!item.trackFirstEmpty) return null;
  if (nextDisplayQty > 0) return null;
  if (nextDisplayQty === 0) {
    return prevDisplayQty > 0 ? timestamp : item.emptiedAt ?? timestamp;
  }
  return item.emptiedAt;
}

export interface ActionResult {
  state: InventoryState;
  createdTransactions: StockTransaction[];
  undoToken: string | null;
  shortageItems: string[];
  error?: string;
}

export function applyQuickDeduct(
  state: InventoryState,
  itemId: string,
  qty = 1,
  now: Date = new Date(),
  note = 'Trừ bán thực tại tại quầy'
): ActionResult {
  const cleanQty = sanitizeNonNegInt(qty);
  if (cleanQty <= 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Số lượng phải lớn hơn 0.',
    };
  }

  const target = state.items.find((it) => it.id === itemId);
  if (!target) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy sản phẩm.',
    };
  }

  const ts = now.toISOString();
  const businessDate = getLocalDateString(now);
  const txId = createId('tx');

  const isFreezerSale = target.storageMode === 'freezer_only';
  const currentAvail = isFreezerSale ? target.freezerQty : target.displayQty;
  const actualDeduct = Math.min(cleanQty, currentAvail);
  const shortageWarning = cleanQty - actualDeduct;

  const displayDelta = isFreezerSale ? 0 : -actualDeduct;
  const freezerDelta = isFreezerSale ? -actualDeduct : 0;

  const tx: StockTransaction = {
    id: txId,
    timestamp: ts,
    businessDate,
    shift: state.activeShift,
    itemId: target.id,
    itemName: target.name,
    type: 'sale_quick',
    zone: isFreezerSale ? 'freezer' : 'display',
    quantity: cleanQty,
    displayDelta,
    freezerDelta,
    unitPrice: target.unitPrice,
    shortageWarning,
    note,
    batchGroupId: null,
  };

  const nextItems = state.items.map((it) => {
    if (it.id !== itemId) return it;
    const nextDisplay = it.displayQty + displayDelta;
    const nextFreezer = it.freezerQty + freezerDelta;
    return {
      ...it,
      displayQty: nextDisplay,
      freezerQty: nextFreezer,
      emptiedAt: updateItemEmptiedAt(it, it.displayQty, nextDisplay, ts),
    };
  });

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: nextItems,
      transactions: [...state.transactions, tx],
    },
    createdTransactions: [tx],
    undoToken: txId,
    shortageItems: shortageWarning > 0 ? [target.name] : [],
  };
}

/**
 * Lưu bảng Đối soát KiotViet cuối ca/ngày (theo ChotCa_TiemBanh_ChuanHoa.xlsx).
 * - KHÔNG trừ tồn kho lần 2 theo số bán KiotViet (tránh trừ đúp với thao tác trừ thực tại trong ca).
 * - Kiểm tra quy tắc vàng: mọi món có Chênh lệch kho (Thực tế - Lý thuyết KiotViet) ≠ 0 BẮT BUỘC có lý do giải trình.
 * - Nếu người dùng chỉnh số tồn thực đếm cuối ngày khác tồn máy và bật `syncActualToStock` (khi chốt ngày hôm nay),
 *   chỉ ghi nhận phiếu `audit_adjust` để đồng bộ tồn máy về đúng số thực đếm.
 */
export function applySaveReconciliation(
  state: InventoryState,
  payload: SaveReconciliationPayload,
  now: Date = new Date()
): ActionResult {
  const reportBefore = buildDailyReport(state, payload.date);
  const rowById = new Map(reportBefore.rows.map((r) => [r.itemId, r]));
  const itemById = new Map(state.items.map((it) => [it.id, it]));

  const sanitizedEntries: Record<string, ReconciliationItemRecord> = {};
  const missingReasons: string[] = [];

  for (const raw of payload.entries) {
    const item = itemById.get(raw.itemId);
    const row = rowById.get(raw.itemId);
    if (!item || !row) continue;

    const kiotvietSold = sanitizeNonNegInt(raw.kiotvietSold);
    const actualDisplay =
      item.storageMode === 'freezer_only' ? 0 : sanitizeNonNegInt(raw.actualDisplay);
    const actualFreezer =
      item.storageMode === 'display_only' ? 0 : sanitizeNonNegInt(raw.actualFreezer);
    const reason = raw.reason.trim().slice(0, 200);

    const theoreticalTotal =
      row.openingTotal + row.producedQty - kiotvietSold - row.wasteQty;
    const actualTotal = actualDisplay + actualFreezer;
    const variance = actualTotal - theoreticalTotal;

    if (variance !== 0 && reason.length === 0) {
      missingReasons.push(item.name);
    }

    sanitizedEntries[item.id] = {
      itemId: item.id,
      kiotvietSold,
      actualDisplay,
      actualFreezer,
      reason,
    };
  }

  if (missingReasons.length > 0) {
    const sample = missingReasons.slice(0, 3).join(', ');
    const more = missingReasons.length > 3 ? ` và ${missingReasons.length - 3} món khác` : '';
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: `Vui lòng nhập Lý do giải trình cho các món lệch kho: ${sample}${more}.`,
    };
  }

  const ts = now.toISOString();
  const isToday = payload.date === getLocalDateString(now);
  const nextItems = state.items.map((it) => ({ ...it }));
  const nextItemById = new Map(nextItems.map((it) => [it.id, it]));
  const createdTransactions: StockTransaction[] = [];
  const batchGroupId = createId('recon');

  if (payload.syncActualToStock && isToday) {
    for (const rec of Object.values(sanitizedEntries)) {
      const item = nextItemById.get(rec.itemId);
      if (!item) continue;
      const dDelta = rec.actualDisplay - item.displayQty;
      const fDelta = rec.actualFreezer - item.freezerQty;
      if (dDelta === 0 && fDelta === 0) continue;

      const prevDisplay = item.displayQty;
      item.displayQty = rec.actualDisplay;
      item.freezerQty = rec.actualFreezer;
      item.emptiedAt = updateItemEmptiedAt(item, prevDisplay, item.displayQty, ts);

      const zone: StockTransaction['zone'] =
        dDelta !== 0 && fDelta !== 0 ? 'both' : dDelta !== 0 ? 'display' : 'freezer';

      createdTransactions.push({
        id: createId('tx'),
        timestamp: ts,
        businessDate: payload.date,
        shift: payload.shift,
        itemId: item.id,
        itemName: item.name,
        type: 'audit_adjust',
        zone,
        quantity: Math.abs(dDelta) + Math.abs(fDelta),
        displayDelta: dDelta,
        freezerDelta: fDelta,
        unitPrice: item.unitPrice,
        shortageWarning: 0,
        note: rec.reason
          ? `Đồng bộ đếm thực tế chốt ca: ${rec.reason}`
          : 'Đồng bộ tồn thực tế khi đối soát chốt ca',
        batchGroupId,
      });
    }
  }

  const reconciliation: DailyReconciliation = {
    date: payload.date,
    savedAt: ts,
    shift: payload.shift,
    staffMorning: payload.staffMorning.trim().slice(0, 60),
    staffEvening: payload.staffEvening.trim().slice(0, 60),
    shiftNote: payload.shiftNote.trim().slice(0, 240),
    entries: sanitizedEntries,
  };

  return {
    state: {
      ...state,
      updatedAt: ts,
      activeShift: payload.shift,
      items: nextItems,
      transactions: [...state.transactions, ...createdTransactions],
      reconciliations: {
        ...state.reconciliations,
        [payload.date]: reconciliation,
      },
    },
    createdTransactions,
    undoToken: createdTransactions.length > 0 ? batchGroupId : null,
    shortageItems: [],
  };
}

export function applyThawAndFill(
  state: InventoryState,
  itemId: string,
  qty: number,
  note = '',
  now: Date = new Date()
): ActionResult {
  const cleanQty = sanitizeNonNegInt(qty);
  const target = state.items.find((it) => it.id === itemId);
  if (!target) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy sản phẩm.',
    };
  }
  if (target.storageMode !== 'dual') {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Món này không dùng quy trình rã đông từ tủ cấp đông.',
    };
  }
  if (cleanQty <= 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Số lượng rã đông phải lớn hơn 0.',
    };
  }
  if (cleanQty > target.freezerQty) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: `Tủ cấp đông chỉ còn ${target.freezerQty} ${target.unit}, không đủ rã đông ${cleanQty} ${target.unit}.`,
    };
  }

  const ts = now.toISOString();
  const txId = createId('tx');
  const tx: StockTransaction = {
    id: txId,
    timestamp: ts,
    businessDate: getLocalDateString(now),
    shift: state.activeShift,
    itemId: target.id,
    itemName: target.name,
    type: 'thaw_fill',
    zone: 'both',
    quantity: cleanQty,
    displayDelta: cleanQty,
    freezerDelta: -cleanQty,
    unitPrice: target.unitPrice,
    shortageWarning: 0,
    note: note.trim() || 'Rã đông từ tủ cấp đông fill ra tủ mát',
    batchGroupId: null,
  };

  const nextItems = state.items.map((it) =>
    it.id === itemId
      ? {
          ...it,
          freezerQty: it.freezerQty - cleanQty,
          displayQty: it.displayQty + cleanQty,
        }
      : it
  );

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: nextItems,
      transactions: [...state.transactions, tx],
    },
    createdTransactions: [tx],
    undoToken: txId,
    shortageItems: [],
  };
}

export function applyKitchenProduce(
  state: InventoryState,
  itemId: string,
  qty: number,
  destination?: 'freezer' | 'display',
  note = '',
  now: Date = new Date()
): ActionResult {
  const cleanQty = sanitizeNonNegInt(qty);
  const target = state.items.find((it) => it.id === itemId);
  if (!target) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy sản phẩm.',
    };
  }
  if (cleanQty <= 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Số lượng bếp nhập phải lớn hơn 0.',
    };
  }

  let zone: 'freezer' | 'display';
  if (target.storageMode === 'display_only') {
    zone = 'display';
  } else if (target.storageMode === 'freezer_only') {
    zone = 'freezer';
  } else {
    zone = destination ?? 'freezer';
  }

  const ts = now.toISOString();
  const txId = createId('tx');
  const displayDelta = zone === 'display' ? cleanQty : 0;
  const freezerDelta = zone === 'freezer' ? cleanQty : 0;

  const tx: StockTransaction = {
    id: txId,
    timestamp: ts,
    businessDate: getLocalDateString(now),
    shift: state.activeShift,
    itemId: target.id,
    itemName: target.name,
    type: 'kitchen_produce',
    zone,
    quantity: cleanQty,
    displayDelta,
    freezerDelta,
    unitPrice: target.unitPrice,
    shortageWarning: 0,
    note: note.trim() || `Bếp nhập mẻ mới vào ${zone === 'freezer' ? 'tủ cấp đông' : 'tủ trưng bày'}`,
    batchGroupId: null,
  };

  const nextItems = state.items.map((it) => {
    if (it.id !== itemId) return it;
    const nextDisplay = it.displayQty + displayDelta;
    const nextFreezer = it.freezerQty + freezerDelta;
    return {
      ...it,
      displayQty: nextDisplay,
      freezerQty: nextFreezer,
      emptiedAt: updateItemEmptiedAt(it, it.displayQty, nextDisplay, ts),
    };
  });

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: nextItems,
      transactions: [...state.transactions, tx],
    },
    createdTransactions: [tx],
    undoToken: txId,
    shortageItems: [],
  };
}

export function applyWasteOrGift(
  state: InventoryState,
  itemId: string,
  zone: 'display' | 'freezer',
  qty: number,
  note: string,
  now: Date = new Date()
): ActionResult {
  const cleanQty = sanitizeNonNegInt(qty);
  const target = state.items.find((it) => it.id === itemId);
  if (!target) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy sản phẩm.',
    };
  }
  if (cleanQty <= 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Số lượng hủy/tặng phải lớn hơn 0.',
    };
  }

  const effectiveZone: 'display' | 'freezer' =
    target.storageMode === 'display_only'
      ? 'display'
      : target.storageMode === 'freezer_only'
        ? 'freezer'
        : zone;

  const avail = effectiveZone === 'display' ? target.displayQty : target.freezerQty;
  const actualDeduct = Math.min(cleanQty, avail);
  const shortageWarning = cleanQty - actualDeduct;

  const displayDelta = effectiveZone === 'display' ? -actualDeduct : 0;
  const freezerDelta = effectiveZone === 'freezer' ? -actualDeduct : 0;

  const ts = now.toISOString();
  const txId = createId('tx');
  const tx: StockTransaction = {
    id: txId,
    timestamp: ts,
    businessDate: getLocalDateString(now),
    shift: state.activeShift,
    itemId: target.id,
    itemName: target.name,
    type: 'waste_gift',
    zone: effectiveZone,
    quantity: cleanQty,
    displayDelta,
    freezerDelta,
    unitPrice: target.unitPrice,
    shortageWarning,
    note: note.trim() || 'Hủy bánh hết hạn / Tặng khách',
    batchGroupId: null,
  };

  const nextItems = state.items.map((it) => {
    if (it.id !== itemId) return it;
    const nextDisplay = it.displayQty + displayDelta;
    const nextFreezer = it.freezerQty + freezerDelta;
    return {
      ...it,
      displayQty: nextDisplay,
      freezerQty: nextFreezer,
      emptiedAt: updateItemEmptiedAt(it, it.displayQty, nextDisplay, ts),
    };
  });

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: nextItems,
      transactions: [...state.transactions, tx],
    },
    createdTransactions: [tx],
    undoToken: txId,
    shortageItems: shortageWarning > 0 ? [target.name] : [],
  };
}

export function applyAuditAdjust(
  state: InventoryState,
  itemId: string,
  nextDisplayQty: number,
  nextFreezerQty: number,
  note: string,
  now: Date = new Date()
): ActionResult {
  const target = state.items.find((it) => it.id === itemId);
  if (!target) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy sản phẩm.',
    };
  }

  const safeDisplay =
    target.storageMode === 'freezer_only' ? 0 : sanitizeNonNegInt(nextDisplayQty);
  const safeFreezer =
    target.storageMode === 'display_only' ? 0 : sanitizeNonNegInt(nextFreezerQty);

  const displayDelta = safeDisplay - target.displayQty;
  const freezerDelta = safeFreezer - target.freezerQty;

  if (displayDelta === 0 && freezerDelta === 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Số tồn thực tế trùng khớp với tồn trên máy, không có thay đổi.',
    };
  }

  const ts = now.toISOString();
  const txId = createId('tx');
  const zone: StockTransaction['zone'] =
    displayDelta !== 0 && freezerDelta !== 0
      ? 'both'
      : displayDelta !== 0
        ? 'display'
        : 'freezer';

  const tx: StockTransaction = {
    id: txId,
    timestamp: ts,
    businessDate: getLocalDateString(now),
    shift: state.activeShift,
    itemId: target.id,
    itemName: target.name,
    type: 'audit_adjust',
    zone,
    quantity: Math.abs(displayDelta) + Math.abs(freezerDelta),
    displayDelta,
    freezerDelta,
    unitPrice: target.unitPrice,
    shortageWarning: 0,
    note: note.trim() || 'Kiểm kê chỉnh tồn thực tế',
    batchGroupId: null,
  };

  const nextItems = state.items.map((it) =>
    it.id === itemId
      ? {
          ...it,
          displayQty: safeDisplay,
          freezerQty: safeFreezer,
          emptiedAt: updateItemEmptiedAt(it, it.displayQty, safeDisplay, ts),
        }
      : it
  );

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: nextItems,
      transactions: [...state.transactions, tx],
    },
    createdTransactions: [tx],
    undoToken: txId,
    shortageItems: [],
  };
}

export function applyUndo(state: InventoryState, token: string): ActionResult {
  const matched = state.transactions.filter(
    (tx) => tx.id === token || tx.batchGroupId === token
  );
  if (matched.length === 0) {
    return {
      state,
      createdTransactions: [],
      undoToken: null,
      shortageItems: [],
      error: 'Không tìm thấy giao dịch để hoàn tác.',
    };
  }

  const matchedIds = new Set(matched.map((tx) => tx.id));
  const remainingTxs = state.transactions.filter((tx) => !matchedIds.has(tx.id));

  const reverseDisplay = new Map<string, number>();
  const reverseFreezer = new Map<string, number>();
  for (const tx of matched) {
    reverseDisplay.set(tx.itemId, (reverseDisplay.get(tx.itemId) ?? 0) - tx.displayDelta);
    reverseFreezer.set(tx.itemId, (reverseFreezer.get(tx.itemId) ?? 0) - tx.freezerDelta);
  }

  const nextItems = state.items.map((it) => {
    const dDelta = reverseDisplay.get(it.id) ?? 0;
    const fDelta = reverseFreezer.get(it.id) ?? 0;
    if (dDelta === 0 && fDelta === 0) return it;
    const nextDisplay = Math.max(0, it.displayQty + dDelta);
    const nextFreezer = Math.max(0, it.freezerQty + fDelta);
    return {
      ...it,
      displayQty: nextDisplay,
      freezerQty: nextFreezer,
      emptiedAt: it.trackFirstEmpty ? (nextDisplay > 0 ? null : it.emptiedAt) : null,
    };
  });

  return {
    state: {
      ...state,
      updatedAt: new Date().toISOString(),
      items: nextItems,
      transactions: remainingTxs,
    },
    createdTransactions: [],
    undoToken: null,
    shortageItems: [],
  };
}

export function applyUpsertItem(
  state: InventoryState,
  input: UpsertItemInput,
  now: Date = new Date()
): { state: InventoryState; error?: string } {
  const trimmedName = input.name.trim();
  const trimmedUnit = input.unit.trim();

  if (trimmedName.length === 0 || trimmedName.length > 80) {
    return { state, error: 'Tên sản phẩm phải từ 1 đến 80 ký tự.' };
  }
  if (trimmedUnit.length === 0 || trimmedUnit.length > 16) {
    return { state, error: 'Đơn vị tính phải từ 1 đến 16 ký tự.' };
  }

  const displayTarget =
    input.storageMode === 'freezer_only' ? 0 : sanitizeNonNegInt(input.displayTarget);
  const freezerMin =
    input.storageMode === 'display_only' ? 0 : sanitizeNonNegInt(input.freezerMin);
  const unitPrice = sanitizeNonNegInt(input.unitPrice);

  const reorderThreshold =
    input.reorderThreshold !== null ? sanitizeNonNegInt(input.reorderThreshold) : null;
  if (reorderThreshold !== null && (reorderThreshold < 1 || reorderThreshold > displayTarget)) {
    return {
      state,
      error: 'Ngưỡng kích hoạt làm mới phải từ 1 đến bằng định mức tủ trưng bày.',
    };
  }

  const batchSize =
    input.batchSize !== null && input.batchSize > 0
      ? sanitizeNonNegInt(input.batchSize)
      : null;

  const ts = now.toISOString();

  if (input.id) {
    const exists = state.items.some((it) => it.id === input.id);
    if (!exists) {
      return { state, error: 'Không tìm thấy sản phẩm để cập nhật.' };
    }
    const nextItems = state.items.map((it) => {
      if (it.id !== input.id) return it;
      const nextDisplayQty = input.storageMode === 'freezer_only' ? 0 : it.displayQty;
      const nextFreezerQty = input.storageMode === 'display_only' ? 0 : it.freezerQty;
      return {
        ...it,
        name: trimmedName,
        group: input.group,
        unit: trimmedUnit,
        unitPrice,
        storageMode: input.storageMode,
        displayQty: nextDisplayQty,
        freezerQty: nextFreezerQty,
        displayTarget,
        freezerMin,
        reorderThreshold,
        batchSize,
        trackFirstEmpty: input.storageMode === 'display_only' ? input.trackFirstEmpty : false,
        emptiedAt: input.trackFirstEmpty ? it.emptiedAt : null,
        note: input.note.trim().slice(0, 200),
      };
    });
    return { state: { ...state, updatedAt: ts, items: nextItems } };
  }

  const baseId = sanitizeSlug(trimmedName) || 'mon-moi';
  let newId = baseId;
  let suffix = 2;
  while (state.items.some((it) => it.id === newId)) {
    newId = `${baseId}-${suffix++}`;
  }

  const maxSort = state.items.reduce((acc, it) => Math.max(acc, it.sortOrder), 0);
  const newItem: InventoryItem = {
    id: newId,
    name: trimmedName,
    group: input.group,
    unit: trimmedUnit,
    unitPrice,
    storageMode: input.storageMode,
    displayQty:
      input.storageMode === 'freezer_only'
        ? 0
        : sanitizeNonNegInt(input.initialDisplayQty ?? displayTarget),
    freezerQty:
      input.storageMode === 'display_only'
        ? 0
        : sanitizeNonNegInt(input.initialFreezerQty ?? freezerMin),
    displayTarget,
    freezerMin,
    reorderThreshold,
    batchSize,
    trackFirstEmpty: input.storageMode === 'display_only' ? input.trackFirstEmpty : false,
    emptiedAt: null,
    active: true,
    sortOrder: maxSort + 1,
    note: input.note.trim().slice(0, 200),
  };

  return {
    state: {
      ...state,
      updatedAt: ts,
      items: [...state.items, newItem],
    },
  };
}

export function applyToggleItemActive(
  state: InventoryState,
  itemId: string
): InventoryState {
  return {
    ...state,
    updatedAt: new Date().toISOString(),
    items: state.items.map((it) =>
      it.id === itemId ? { ...it, active: !it.active } : it
    ),
  };
}

export function applySetActiveShift(
  state: InventoryState,
  shift: ShiftType
): InventoryState {
  return {
    ...state,
    activeShift: shift,
  };
}

function migrateStateToV2(raw: Record<string, unknown>): InventoryState | null {
  if (!Array.isArray(raw.items) || !Array.isArray(raw.transactions)) return null;
  if (raw.items.length === 0) return null;

  const txs = (raw.transactions as Array<Record<string, unknown>>).map((tx) => {
    const type = tx.type as string;
    const normalizedType: StockTransaction['type'] =
      type === 'sale_kiotviet' || type === 'sale_app'
        ? 'sale_quick'
        : (type as StockTransaction['type']);
    return {
      ...(tx as unknown as StockTransaction),
      type: normalizedType,
    };
  });

  return {
    schemaVersion: 2,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    activeShift: raw.activeShift === 'evening' ? 'evening' : 'morning',
    items: raw.items as InventoryItem[],
    transactions: txs,
    reconciliations:
      raw.reconciliations && typeof raw.reconciliations === 'object'
        ? (raw.reconciliations as Record<string, DailyReconciliation>)
        : {},
  };
}

export function createBackupJson(state: InventoryState): string {
  const payload: BackupPayload = {
    app: 'tiem-banh-ngo-inventory',
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function validateAndParseBackup(
  rawJson: string
): { state: InventoryState | null; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (parsed.app !== 'tiem-banh-ngo-inventory' || !parsed.state) {
      return { state: null, error: 'Tệp không đúng định dạng sao lưu Kho Bánh Ngõ.' };
    }
    const migrated = migrateStateToV2(parsed.state as unknown as Record<string, unknown>);
    if (!migrated) {
      return { state: null, error: 'Cấu trúc dữ liệu sao lưu không hợp lệ hoặc bị hỏng.' };
    }
    return { state: migrated };
  } catch {
    return { state: null, error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp sao lưu.' };
  }
}

export function loadInventoryState(): InventoryState {
  if (typeof window === 'undefined') return createInitialInventoryState();
  try {
    const rawV2 = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (rawV2) {
      const migrated = migrateStateToV2(JSON.parse(rawV2) as Record<string, unknown>);
      if (migrated) return migrated;
    }
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migrateStateToV2(JSON.parse(rawV1) as Record<string, unknown>);
      if (migrated) return migrated;
    }
    return createInitialInventoryState();
  } catch {
    return createInitialInventoryState();
  }
}

export function saveInventoryState(state: InventoryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Bỏ qua nếu trình duyệt chặn quota localStorage ở chế độ riêng tư
  }
}
