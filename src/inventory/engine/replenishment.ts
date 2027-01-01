import type {
  InventoryItem,
  ReplenishmentRecommendation,
  ReplenishmentStatus,
  ShiftType,
} from '../types';
import { SHIFT_LABELS } from '../types';
import { formatDateVi } from './dateUtils';

function computeSingleBase(item: InventoryItem): ReplenishmentRecommendation {
  // 1. Dual-zone: Mousse & Tiramisu (Tủ trưng bày + Tủ cấp đông)
  if (item.storageMode === 'dual') {
    const displayDeficit = Math.max(0, item.displayTarget - item.displayQty);
    const thawFillQty = Math.min(displayDeficit, item.freezerQty);
    const displayUnmet = displayDeficit - thawFillQty;
    const freezerAfterThaw = item.freezerQty - thawFillQty;
    const freezerDeficitAfterThaw = Math.max(0, item.freezerMin - freezerAfterThaw);
    const kitchenProduceQty = freezerDeficitAfterThaw + displayUnmet;

    let status: ReplenishmentStatus = 'ok';
    if (
      item.displayQty === 0 ||
      displayUnmet > 0 ||
      item.freezerQty === 0 ||
      (item.freezerMin > 0 && freezerAfterThaw < Math.ceil(item.freezerMin / 2))
    ) {
      status = 'urgent';
    } else if (thawFillQty > 0 || kitchenProduceQty > 0) {
      status = 'warning';
    }

    const parts: string[] = [];
    if (thawFillQty > 0) {
      parts.push(`Rã đông fill tủ mát ${thawFillQty} ${item.unit}`);
    }
    if (displayUnmet > 0) {
      parts.push(`Cấp đông thiếu ${displayUnmet} ${item.unit} để fill tủ mát`);
    }
    if (kitchenProduceQty > 0) {
      parts.push(`Bếp làm mới ${kitchenProduceQty} ${item.unit} vào cấp đông`);
    }
    const actionSummary =
      parts.length > 0 ? parts.join(' · ') : 'Đủ định mức cả 2 tủ';

    return {
      item,
      status,
      displayDeficit,
      thawFillQty,
      displayUnmet,
      freezerAfterThaw,
      kitchenProduceQty,
      kitchenProduceBatches: null,
      produceDestination: 'freezer',
      priorityRank: null,
      actionSummary,
      needsAction: thawFillQty > 0 || kitchenProduceQty > 0,
    };
  }

  // 2. Freezer-only: Vỏ bánh mì chuột (40) & Vỏ bánh mì kem phô mai (10)
  if (item.storageMode === 'freezer_only') {
    const freezerDeficit = Math.max(0, item.freezerMin - item.freezerQty);
    let status: ReplenishmentStatus = 'ok';
    if (
      freezerDeficit > 0 &&
      (item.freezerQty === 0 || item.freezerQty <= Math.floor(item.freezerMin * 0.3))
    ) {
      status = 'urgent';
    } else if (freezerDeficit > 0) {
      status = 'warning';
    }

    const actionSummary =
      freezerDeficit > 0
        ? `Bếp làm bổ sung ${freezerDeficit} ${item.unit} vào cấp đông`
        : 'Đủ định mức tủ cấp đông';

    return {
      item,
      status,
      displayDeficit: 0,
      thawFillQty: 0,
      displayUnmet: 0,
      freezerAfterThaw: item.freezerQty,
      kitchenProduceQty: freezerDeficit,
      kitchenProduceBatches: null,
      produceDestination: 'freezer',
      priorityRank: null,
      actionSummary,
      needsAction: freezerDeficit > 0,
    };
  }

  // 3. Display-only with Reorder Threshold: Bánh su kem (13 hộp, về dưới 5 hộp mới làm mới)
  if (item.reorderThreshold !== null && item.reorderThreshold > 0) {
    const displayDeficit = Math.max(0, item.displayTarget - item.displayQty);
    const triggered = item.displayQty < item.reorderThreshold;

    if (triggered) {
      const kitchenProduceQty = Math.max(1, displayDeficit);
      return {
        item,
        status: 'urgent',
        displayDeficit,
        thawFillQty: 0,
        displayUnmet: 0,
        freezerAfterThaw: 0,
        kitchenProduceQty,
        kitchenProduceBatches: null,
        produceDestination: 'display',
        priorityRank: null,
        actionSummary: `Dưới ngưỡng ${item.reorderThreshold} ${item.unit} · Bếp làm mới ${kitchenProduceQty} ${item.unit} (đủ ${item.displayTarget})`,
        needsAction: true,
      };
    }

    const nearThreshold = item.displayQty === item.reorderThreshold;
    return {
      item,
      status: 'ok',
      displayDeficit,
      thawFillQty: 0,
      displayUnmet: 0,
      freezerAfterThaw: 0,
      kitchenProduceQty: 0,
      kitchenProduceBatches: null,
      produceDestination: 'display',
      priorityRank: null,
      actionSummary: nearThreshold
        ? `Còn đúng ${item.reorderThreshold} ${item.unit} — sát ngưỡng làm mới`
        : `Ổn định (chỉ làm mới khi dưới ${item.reorderThreshold} ${item.unit})`,
      needsAction: false,
    };
  }

  // 4. Display-only with Batch Size: Bánh bơ chanh vàng (5 cái = 1 mẻ)
  if (item.batchSize !== null && item.batchSize > 0) {
    const displayDeficit = Math.max(0, item.displayTarget - item.displayQty);
    if (displayDeficit > 0) {
      const batches = Math.ceil(displayDeficit / item.batchSize);
      const kitchenProduceQty = batches * item.batchSize;
      const status: ReplenishmentStatus = item.displayQty <= 1 ? 'urgent' : 'warning';
      return {
        item,
        status,
        displayDeficit,
        thawFillQty: 0,
        displayUnmet: 0,
        freezerAfterThaw: 0,
        kitchenProduceQty,
        kitchenProduceBatches: batches,
        produceDestination: 'display',
        priorityRank: null,
        actionSummary: `Bếp làm ${batches} mẻ (${kitchenProduceQty} ${item.unit})`,
        needsAction: true,
      };
    }

    return {
      item,
      status: 'ok',
      displayDeficit: 0,
      thawFillQty: 0,
      displayUnmet: 0,
      freezerAfterThaw: 0,
      kitchenProduceQty: 0,
      kitchenProduceBatches: null,
      produceDestination: 'display',
      priorityRank: null,
      actionSummary: `Đủ định mức ${item.displayTarget} ${item.unit} (1 mẻ)`,
      needsAction: false,
    };
  }

  // 5. Display-only standard / First-empty tracked (Bông lan trứng muối: 6 cái/vị)
  const displayDeficit = Math.max(0, item.displayTarget - item.displayQty);
  const status: ReplenishmentStatus =
    item.displayQty === 0 ? 'urgent' : displayDeficit > 0 ? 'warning' : 'ok';

  return {
    item,
    status,
    displayDeficit,
    thawFillQty: 0,
    displayUnmet: 0,
    freezerAfterThaw: 0,
    kitchenProduceQty: displayDeficit,
    kitchenProduceBatches: null,
    produceDestination: 'display',
    priorityRank: null,
    actionSummary:
      displayDeficit > 0
        ? `Bơm bù ${displayDeficit} ${item.unit} cho đủ ${item.displayTarget}`
        : `Đủ định mức ${item.displayTarget} ${item.unit}`,
    needsAction: displayDeficit > 0,
  };
}

export function computeReplenishmentList(items: InventoryItem[]): ReplenishmentRecommendation[] {
  const activeItems = [...items]
    .filter((it) => it.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const recs = activeItems.map(computeSingleBase);

  // Xếp thứ tự ưu tiên bơm vị cho nhóm trackFirstEmpty (Bông lan trứng muối)
  const trackedNeedingPump = recs
    .filter((r) => r.item.trackFirstEmpty && r.kitchenProduceQty > 0)
    .sort((a, b) => {
      const aEmpty = a.item.displayQty === 0 ? 0 : 1;
      const bEmpty = b.item.displayQty === 0 ? 0 : 1;
      if (aEmpty !== bEmpty) return aEmpty - bEmpty;

      // Cùng hết 0: vị nào có emptiedAt sớm hơn đứng trước
      if (aEmpty === 0 && bEmpty === 0) {
        if (a.item.emptiedAt && b.item.emptiedAt) {
          const cmp = a.item.emptiedAt.localeCompare(b.item.emptiedAt);
          if (cmp !== 0) return cmp;
        } else if (a.item.emptiedAt) {
          return -1;
        } else if (b.item.emptiedAt) {
          return 1;
        }
      }

      // Chưa chạm 0: tồn thấp hơn (thiếu nhiều hơn) đứng trước
      if (a.item.displayQty !== b.item.displayQty) {
        return a.item.displayQty - b.item.displayQty;
      }
      return a.item.sortOrder - b.item.sortOrder;
    });

  trackedNeedingPump.forEach((rec, idx) => {
    rec.priorityRank = idx + 1;
    const tag =
      rec.item.displayQty === 0
        ? `Ưu tiên #${idx + 1} (hết trước)`
        : `Ưu tiên #${idx + 1}`;
    rec.actionSummary = `${tag} · Mẻ sau bơm +${rec.kitchenProduceQty} ${rec.item.unit} (còn ${rec.item.displayQty}/${rec.item.displayTarget})`;
  });

  return recs;
}

export function formatKitchenZaloMessage(
  recommendations: ReplenishmentRecommendation[],
  dateStr: string,
  shift: ShiftType
): string {
  const thawList = recommendations.filter((r) => r.thawFillQty > 0);
  const produceList = recommendations
    .filter((r) => r.kitchenProduceQty > 0)
    .sort((a, b) => {
      const statusWeight = { urgent: 0, warning: 1, ok: 2 };
      if (statusWeight[a.status] !== statusWeight[b.status]) {
        return statusWeight[a.status] - statusWeight[b.status];
      }
      if (a.priorityRank !== null && b.priorityRank !== null) {
        return a.priorityRank - b.priorityRank;
      }
      return a.item.sortOrder - b.item.sortOrder;
    });

  const lines: string[] = [
    `[LỆNH BÁO BẾP & FILL TỦ — TIỆM BÁNH NGÕ]`,
    `Ngày ${formatDateVi(dateStr)} · ${SHIFT_LABELS[shift]}`,
    ``,
  ];

  if (thawList.length === 0 && produceList.length === 0) {
    lines.push(`Tất cả bánh trong tủ trưng bày & tủ cấp đông đều ĐỦ ĐỊNH MỨC.`);
    return lines.join('\n');
  }

  if (thawList.length > 0) {
    lines.push(`1) RÃ ĐÔNG & FILL RA TỦ MÁT (${thawList.length} món):`);
    for (const r of thawList) {
      lines.push(
        `- ${r.item.name}: rã đông ${r.thawFillQty} ${r.item.unit} (mát đang ${r.item.displayQty}/${r.item.displayTarget}, đông còn ${r.item.freezerQty})`
      );
    }
    lines.push(``);
  }

  if (produceList.length > 0) {
    lines.push(`2) BẾP LÀM MẺ MỚI (${produceList.length} món):`);
    for (const r of produceList) {
      const destLabel = r.produceDestination === 'freezer' ? 'cấp đông' : 'tủ mát';
      const batchNote =
        r.kitchenProduceBatches !== null
          ? ` (${r.kitchenProduceBatches} mẻ)`
          : '';
      const priorityNote =
        r.priorityRank !== null
          ? ` [Ưu tiên #${r.priorityRank}${r.item.displayQty === 0 ? ' - hết trước' : ''}]`
          : '';
      const urgentPrefix = r.status === 'urgent' ? '[GẤP] ' : '';
      lines.push(
        `- ${urgentPrefix}${r.item.name}: làm +${r.kitchenProduceQty} ${r.item.unit}${batchNote} → ${destLabel}${priorityNote}`
      );
    }
  }

  return lines.join('\n').trim();
}
