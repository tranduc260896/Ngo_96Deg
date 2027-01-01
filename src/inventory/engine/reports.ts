import type {
  DailyItemRow,
  DailyReport,
  InventoryItem,
  InventoryState,
  MonthlyDaySummary,
  MonthlyItemRank,
  MonthlyReport,
  ReconciliationStatus,
  ReplenishmentRecommendation,
  StockTransaction,
} from '../types';
import { formatDateVi, formatMonthVi, formatVnd, getDaysInMonth } from './dateUtils';

export function buildDailyReport(state: InventoryState, dateStr: string): DailyReport {
  const dayTxs = state.transactions
    .filter((tx) => tx.businessDate === dateStr)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const reconciliation = state.reconciliations?.[dateStr] ?? null;
  const reconciled = reconciliation !== null;
  const reconciliationStale =
    reconciled &&
    dayTxs.some((tx) => tx.timestamp > reconciliation.savedAt);

  const itemById = new Map<string, InventoryItem>(state.items.map((it) => [it.id, it]));
  const orderedIds: string[] = [...state.items]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .filter(
      (it) =>
        it.active ||
        dayTxs.some((tx) => tx.itemId === it.id) ||
        Boolean(reconciliation?.entries[it.id])
    )
    .map((it) => it.id);

  for (const tx of dayTxs) {
    if (!orderedIds.includes(tx.itemId)) orderedIds.push(tx.itemId);
  }

  // Suy ngược tồn cuối ngày dateStr từ tồn hiện tại trừ tổng biến động các ngày sau dateStr
  const afterDisplayDelta = new Map<string, number>();
  const afterFreezerDelta = new Map<string, number>();

  for (const tx of state.transactions) {
    if (tx.businessDate > dateStr) {
      afterDisplayDelta.set(
        tx.itemId,
        (afterDisplayDelta.get(tx.itemId) ?? 0) + tx.displayDelta
      );
      afterFreezerDelta.set(
        tx.itemId,
        (afterFreezerDelta.get(tx.itemId) ?? 0) + tx.freezerDelta
      );
    }
  }

  const rows: DailyItemRow[] = [];
  const totals = {
    totalSold: 0,
    soldKiotViet: 0,
    soldQuick: 0,
    totalRevenue: 0,
    totalProduced: 0,
    totalThawFill: 0,
    totalWaste: 0,
    totalWasteValue: 0,
    discrepancyItemCount: 0,
    netVariance: 0,
    shortageCount: 0,
  };

  for (const itemId of orderedIds) {
    const item = itemById.get(itemId);
    const itemDayTxs = dayTxs.filter((tx) => tx.itemId === itemId);
    const reconEntry = reconciliation?.entries[itemId] ?? null;

    const currentDisplay = item?.displayQty ?? 0;
    const currentFreezer = item?.freezerQty ?? 0;

    const computedClosingDisplay = currentDisplay - (afterDisplayDelta.get(itemId) ?? 0);
    const computedClosingFreezer = currentFreezer - (afterFreezerDelta.get(itemId) ?? 0);

    let dayDisplayDelta = 0;
    let dayFreezerDelta = 0;
    let producedQty = 0;
    let thawFillQty = 0;
    let soldQuick = 0;
    let wasteQty = 0;
    let auditNetDelta = 0;
    let shortageWarning = 0;
    const unitPrice = item?.unitPrice ?? itemDayTxs[0]?.unitPrice ?? 0;

    for (const tx of itemDayTxs) {
      dayDisplayDelta += tx.displayDelta;
      dayFreezerDelta += tx.freezerDelta;
      shortageWarning += tx.shortageWarning;

      switch (tx.type) {
        case 'sale_quick':
          soldQuick += tx.quantity;
          break;
        case 'kitchen_produce':
          producedQty += tx.quantity;
          break;
        case 'thaw_fill':
          thawFillQty += tx.quantity;
          break;
        case 'waste_gift':
          wasteQty += tx.quantity;
          break;
        case 'audit_adjust':
          auditNetDelta += tx.displayDelta + tx.freezerDelta;
          break;
      }
    }

    const openingDisplay = computedClosingDisplay - dayDisplayDelta;
    const openingFreezer = computedClosingFreezer - dayFreezerDelta;
    const openingTotal = openingDisplay + openingFreezer;

    // Khi đã lưu đối soát và chưa có giao dịch mới hơn, lấy tồn thực đếm trong bản đối soát;
    // nếu có giao dịch phát sinh sau thời điểm chốt, ưu tiên tồn mới nhất để không bao giờ bị cũ số.
    const closingDisplay =
      reconEntry && !reconciliationStale
        ? reconEntry.actualDisplay
        : computedClosingDisplay;
    const closingFreezer =
      reconEntry && !reconciliationStale
        ? reconEntry.actualFreezer
        : computedClosingFreezer;
    const closingTotal = closingDisplay + closingFreezer;

    const kiotvietSold = reconEntry ? reconEntry.kiotvietSold : null;
    const effectiveSold = kiotvietSold !== null ? kiotvietSold : soldQuick;

    // Công thức chuẩn ChotCa_TiemBanh_ChuanHoa.xlsx:
    // Tồn lý thuyết = Tồn đầu + Bếp giao - Bán KiotViet - Hủy
    // Lệch kho = Tồn thực tế - Tồn lý thuyết (>0: thừa, <0: thiếu)
    const theoreticalTotal = openingTotal + producedQty - effectiveSold - wasteQty;
    const variance = kiotvietSold !== null ? closingTotal - theoreticalTotal : null;
    const quickVsKiotDiff = kiotvietSold !== null ? soldQuick - kiotvietSold : null;
    const revenue = effectiveSold * unitPrice;
    const wasteValue = wasteQty * unitPrice;

    rows.push({
      itemId,
      itemName: item?.name ?? itemDayTxs[0]?.itemName ?? itemId,
      group: item?.group ?? 'other',
      unit: item?.unit ?? 'cái',
      unitPrice,
      storageMode: item?.storageMode ?? 'display_only',
      openingDisplay,
      openingFreezer,
      openingTotal,
      producedQty,
      thawFillQty,
      soldQuick,
      kiotvietSold,
      effectiveSold,
      wasteQty,
      wasteValue,
      auditNetDelta,
      theoreticalTotal,
      closingDisplay,
      closingFreezer,
      closingTotal,
      variance,
      quickVsKiotDiff,
      reason: reconEntry?.reason ?? '',
      revenue,
      shortageWarning,
    });

    totals.totalSold += effectiveSold;
    totals.soldKiotViet += kiotvietSold ?? 0;
    totals.soldQuick += soldQuick;
    totals.totalRevenue += revenue;
    totals.totalProduced += producedQty;
    totals.totalThawFill += thawFillQty;
    totals.totalWaste += wasteQty;
    totals.totalWasteValue += wasteValue;
    if (variance !== null && variance !== 0) {
      totals.discrepancyItemCount += 1;
      totals.netVariance += variance;
    }
    if (shortageWarning > 0) totals.shortageCount += 1;
  }

  let reconciliationStatus: ReconciliationStatus = 'not_reconciled';
  if (reconciled) {
    reconciliationStatus =
      totals.discrepancyItemCount === 0 ? 'matched' : 'discrepancy';
  }

  return {
    date: dateStr,
    reconciled,
    reconciliationStale,
    reconciliationStatus,
    reconciliation,
    rows,
    transactions: dayTxs,
    totals,
  };
}

export function buildMonthlyReport(state: InventoryState, monthStr: string): MonthlyReport {
  const daysInMonth = getDaysInMonth(monthStr);
  const dailySeries: MonthlyDaySummary[] = [];

  const rankMap = new Map<
    string,
    {
      itemId: string;
      itemName: string;
      group: InventoryItem['group'];
      unit: string;
      unitPrice: number;
      totalSold: number;
      totalRevenue: number;
      totalProduced: number;
      totalWaste: number;
      totalWasteValue: number;
      discrepancyDays: number;
    }
  >();

  const totals = {
    totalSold: 0,
    totalRevenue: 0,
    totalProduced: 0,
    totalThawFill: 0,
    totalWaste: 0,
    totalWasteValue: 0,
    wasteRatePct: 0,
    reconciledDays: 0,
    totalDiscrepancyItems: 0,
  };

  let activeDays = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = `${monthStr}-${String(d).padStart(2, '0')}`;
    const hasTx = state.transactions.some((tx) => tx.businessDate === dayStr);
    const hasRecon = Boolean(state.reconciliations?.[dayStr]);

    if (!hasTx && !hasRecon) {
      dailySeries.push({
        date: dayStr,
        dayOfMonth: d,
        reconciled: false,
        reconciliationStatus: 'not_reconciled',
        totalSold: 0,
        totalRevenue: 0,
        totalProduced: 0,
        totalWaste: 0,
        totalWasteValue: 0,
        discrepancyItemCount: 0,
        netVariance: 0,
      });
      continue;
    }

    const dayRep = buildDailyReport(state, dayStr);
    const hasActivity =
      dayRep.totals.totalSold > 0 ||
      dayRep.totals.totalProduced > 0 ||
      dayRep.totals.totalWaste > 0 ||
      dayRep.reconciled;

    if (hasActivity) activeDays += 1;
    if (dayRep.reconciled) totals.reconciledDays += 1;

    totals.totalSold += dayRep.totals.totalSold;
    totals.totalRevenue += dayRep.totals.totalRevenue;
    totals.totalProduced += dayRep.totals.totalProduced;
    totals.totalThawFill += dayRep.totals.totalThawFill;
    totals.totalWaste += dayRep.totals.totalWaste;
    totals.totalWasteValue += dayRep.totals.totalWasteValue;
    totals.totalDiscrepancyItems += dayRep.totals.discrepancyItemCount;

    dailySeries.push({
      date: dayStr,
      dayOfMonth: d,
      reconciled: dayRep.reconciled,
      reconciliationStatus: dayRep.reconciliationStatus,
      totalSold: dayRep.totals.totalSold,
      totalRevenue: dayRep.totals.totalRevenue,
      totalProduced: dayRep.totals.totalProduced,
      totalWaste: dayRep.totals.totalWaste,
      totalWasteValue: dayRep.totals.totalWasteValue,
      discrepancyItemCount: dayRep.totals.discrepancyItemCount,
      netVariance: dayRep.totals.netVariance,
    });

    for (const r of dayRep.rows) {
      if (
        r.effectiveSold === 0 &&
        r.producedQty === 0 &&
        r.wasteQty === 0 &&
        (r.variance === null || r.variance === 0)
      ) {
        continue;
      }
      let rank = rankMap.get(r.itemId);
      if (!rank) {
        rank = {
          itemId: r.itemId,
          itemName: r.itemName,
          group: r.group,
          unit: r.unit,
          unitPrice: r.unitPrice,
          totalSold: 0,
          totalRevenue: 0,
          totalProduced: 0,
          totalWaste: 0,
          totalWasteValue: 0,
          discrepancyDays: 0,
        };
        rankMap.set(r.itemId, rank);
      }
      rank.totalSold += r.effectiveSold;
      rank.totalRevenue += r.revenue;
      rank.totalProduced += r.producedQty;
      rank.totalWaste += r.wasteQty;
      rank.totalWasteValue += r.wasteValue;
      if (r.variance !== null && r.variance !== 0) {
        rank.discrepancyDays += 1;
      }
    }
  }

  const denom = totals.totalSold + totals.totalWaste;
  totals.wasteRatePct =
    denom > 0 ? Number(((totals.totalWaste / denom) * 100).toFixed(1)) : 0;

  const itemRankings: MonthlyItemRank[] = Array.from(rankMap.values())
    .map((r) => {
      const itemDenom = r.totalSold + r.totalWaste;
      return {
        ...r,
        wasteRatePct:
          itemDenom > 0 ? Number(((r.totalWaste / itemDenom) * 100).toFixed(1)) : 0,
        avgPerActiveDay:
          activeDays > 0 ? Number((r.totalSold / activeDays).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.totalSold - a.totalSold || b.totalRevenue - a.totalRevenue);

  return {
    month: monthStr,
    daysInMonth,
    activeDays,
    totals,
    dailySeries,
    itemRankings,
  };
}

export function formatDailyZaloReport(
  report: DailyReport,
  recommendations: ReplenishmentRecommendation[]
): string {
  const { totals } = report;
  const statusText =
    report.reconciliationStatus === 'matched'
      ? 'ĐÃ CHỐT KIOTVIET - KHỚP 100%'
      : report.reconciliationStatus === 'discrepancy'
        ? `CẦN KIỂM TRA LỆCH (${totals.discrepancyItemCount} món)`
        : 'CHƯA CHỐT ĐỐI SOÁT KIOTVIET (Tạm tính trong ca)';

  const lines: string[] = [
    `[BÁO CÁO CHỐT CA & ĐỐI SOÁT NGÀY ${formatDateVi(report.date)}]`,
    `Tiệm Bánh Ngõ by 96 Degrees`,
    `Trạng thái: ${statusText}`,
    ``,
    `• Tổng bán${report.reconciled ? ' (KiotViet)' : ' (Trừ thực tại)'}: ${totals.totalSold} bánh`,
    `• Doanh thu niêm yết: ${formatVnd(totals.totalRevenue)}`,
    `• Bếp giao/nhập: +${totals.totalProduced} | Rã đông fill: ${totals.totalThawFill} | Hủy/Tặng: ${totals.totalWaste} (${formatVnd(totals.totalWasteValue)})`,
  ];

  const discrepancyRows = report.rows.filter(
    (r) => r.variance !== null && r.variance !== 0
  );
  if (discrepancyRows.length > 0) {
    lines.push(``, `CÁC MÓN LỆCH KHO & GIẢI TRÌNH:`);
    for (const r of discrepancyRows) {
      const sign = (r.variance ?? 0) > 0 ? `+${r.variance} (Thừa)` : `${r.variance} (Thiếu)`;
      lines.push(`- ${r.itemName}: lệch ${sign} | Lý do: ${r.reason || '(chưa ghi)'}`);
    }
  }

  const soldRows = report.rows.filter((r) => r.effectiveSold > 0 || r.wasteQty > 0);
  if (soldRows.length > 0) {
    lines.push(``, `CHI TIẾT BÁN & TỒN CUỐI NGÀY:`);
    for (const r of soldRows) {
      const wasteNote = r.wasteQty > 0 ? ` | Hủy: ${r.wasteQty}` : '';
      const stockStr =
        r.storageMode === 'dual'
          ? `mát ${r.closingDisplay} / đông ${r.closingFreezer}`
          : r.storageMode === 'freezer_only'
            ? `đông ${r.closingFreezer}`
            : `mát ${r.closingDisplay}`;
      lines.push(`- ${r.itemName}: bán ${r.effectiveSold} ${r.unit}${wasteNote} (tồn cuối: ${stockStr})`);
    }
  }

  const pendingKitchen = recommendations.filter((r) => r.needsAction);
  if (pendingKitchen.length > 0) {
    lines.push(``, `CẦN BẾP XỬ LÝ (${pendingKitchen.length} món):`);
    for (const rec of pendingKitchen) {
      lines.push(`- ${rec.item.name}: ${rec.actionSummary}`);
    }
  }

  return lines.join('\n');
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildDailyCsv(report: DailyReport): string {
  const headers = [
    'Ngày',
    'Tên sản phẩm',
    'ĐVT',
    'Đơn giá (VNĐ)',
    'Tồn đầu (Mát)',
    'Tồn đầu (Đông)',
    'Bếp giao bổ sung',
    'Rã đông Fill',
    'Trừ nhanh trong ca',
    'Bán KiotViet (POS+App)',
    'Hủy / Tặng',
    'Tồn cuối Lý thuyết',
    'Tồn cuối Thực tế (Mát)',
    'Tồn cuối Thực tế (Đông)',
    'Lệch kho (TT - LT)',
    'Doanh thu (VNĐ)',
    'Giá trị hủy (VNĐ)',
    'Lý do giải trình',
  ];

  const rows = report.rows.map((r) => [
    formatDateVi(report.date),
    r.itemName,
    r.unit,
    r.unitPrice,
    r.openingDisplay,
    r.openingFreezer,
    r.producedQty,
    r.thawFillQty,
    r.soldQuick,
    r.kiotvietSold !== null ? r.kiotvietSold : '',
    r.wasteQty,
    r.theoreticalTotal,
    r.closingDisplay,
    r.closingFreezer,
    r.variance !== null ? r.variance : '',
    r.revenue,
    r.wasteValue,
    r.reason,
  ]);

  const totalRow = [
    'TỔNG CỘNG',
    '',
    '',
    '',
    '',
    '',
    report.totals.totalProduced,
    report.totals.totalThawFill,
    report.totals.soldQuick,
    report.reconciled ? report.totals.soldKiotViet : '',
    report.totals.totalWaste,
    '',
    '',
    '',
    report.reconciled ? report.totals.netVariance : '',
    report.totals.totalRevenue,
    report.totals.totalWasteValue,
    `${report.totals.discrepancyItemCount} món lệch kho`,
  ];

  const csvLines = [headers, ...rows, totalRow].map((line) =>
    line.map(escapeCsvCell).join(',')
  );

  return `\uFEFF${csvLines.join('\r\n')}`;
}

export function buildMonthlyCsv(report: MonthlyReport): string {
  const titleLine = [`BÁO CÁO ${formatMonthVi(report.month).toUpperCase()} — TIỆM BÁNH NGÕ`];
  const dayHeaders = [
    'Ngày',
    'Trạng thái chốt ca',
    'Tổng bán (KiotViet)',
    'Bếp giao bổ sung',
    'SL Hủy / Tặng',
    'Giá trị hủy (VNĐ)',
    'Số món lệch kho',
    'Tổng chênh lệch',
    'Doanh thu (VNĐ)',
  ];

  const statusLabel = (s: ReconciliationStatus) =>
    s === 'matched' ? 'Khớp 100%' : s === 'discrepancy' ? 'Có lệch kho' : 'Chưa chốt KiotViet';

  const dayRows = report.dailySeries
    .filter(
      (d) =>
        d.totalSold > 0 || d.totalProduced > 0 || d.totalWaste > 0 || d.reconciled
    )
    .map((d) => [
      formatDateVi(d.date),
      statusLabel(d.reconciliationStatus),
      d.totalSold,
      d.totalProduced,
      d.totalWaste,
      d.totalWasteValue,
      d.discrepancyItemCount,
      d.netVariance,
      d.totalRevenue,
    ]);

  const dayTotal = [
    'TỔNG THÁNG',
    `${report.totals.reconciledDays} ngày đã chốt`,
    report.totals.totalSold,
    report.totals.totalProduced,
    report.totals.totalWaste,
    report.totals.totalWasteValue,
    report.totals.totalDiscrepancyItems,
    '',
    report.totals.totalRevenue,
  ];

  const rankHeaders = [
    'Hạng',
    'Tên bánh',
    'Đơn giá (VNĐ)',
    'Tổng Bếp giao',
    'Tổng Bán',
    'TB/ngày',
    'Tổng SL Hủy',
    'Tỷ lệ Hủy (%)',
    'Doanh thu (VNĐ)',
    'Giá trị Hủy (VNĐ)',
    'Số ngày lệch',
  ];

  const rankRows = report.itemRankings.map((r, i) => [
    i + 1,
    r.itemName,
    r.unitPrice,
    r.totalProduced,
    r.totalSold,
    r.avgPerActiveDay,
    r.totalWaste,
    `${r.wasteRatePct}%`,
    r.totalRevenue,
    r.totalWasteValue,
    r.discrepancyDays,
  ]);

  const allLines = [
    titleLine,
    [],
    dayHeaders,
    ...dayRows,
    dayTotal,
    [],
    ['HIỆU QUẢ BÁN HÀNG & TỶ LỆ HỦY THEO TỪNG LOẠI BÁNH'],
    rankHeaders,
    ...rankRows,
  ].map((line) => line.map(escapeCsvCell).join(','));

  return `\uFEFF${allLines.join('\r\n')}`;
}

export function getRecentTransactions(
  transactions: StockTransaction[],
  limit = 20
): StockTransaction[] {
  return [...transactions]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, limit);
}
