import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Info,
  RotateCcw,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  ITEM_GROUP_LABELS,
  QUICK_VARIANCE_REASONS,
  type ItemGroup,
  type ReconciliationItemRecord,
} from '../types';
import { useInventory } from '../context/InventoryContext';
import { buildDailyReport, formatDailyZaloReport } from '../engine/reports';
import { formatDateVi, formatTimeVi, formatVnd, getLocalDateString } from '../engine/dateUtils';

const GROUP_ORDER: ItemGroup[] = [
  'mousse',
  'tiramisu',
  'bltm',
  'sukem',
  'lemon_butter',
  'bread_shell',
  'other',
];

interface DraftReconRow {
  kiotvietSold: number;
  actualDisplay: number;
  actualFreezer: number;
  reason: string;
}

interface ReconciliationViewProps {
  initialDate?: string | null;
}

export function ReconciliationView({ initialDate }: ReconciliationViewProps) {
  const { state, recommendations, saveReconciliation, showNotice } = useInventory();
  const [selectedDate, setSelectedDate] = useState<string>(
    () => initialDate || getLocalDateString()
  );
  const [staffMorning, setStaffMorning] = useState('');
  const [staffEvening, setStaffEvening] = useState('');
  const [shiftNote, setShiftNote] = useState('');
  const [syncActualToStock, setSyncActualToStock] = useState(true);
  const [onlyDiscrepancy, setOnlyDiscrepancy] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, DraftReconRow>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedZalo, setCopiedZalo] = useState(false);

  useEffect(() => {
    if (initialDate) setSelectedDate(initialDate);
  }, [initialDate]);

  const isToday = selectedDate === getLocalDateString();

  const dailyReport = useMemo(
    () => buildDailyReport(state, selectedDate),
    [state, selectedDate]
  );

  const rowById = useMemo(
    () => new Map(dailyReport.rows.map((r) => [r.itemId, r])),
    [dailyReport]
  );

  // Gợi ý danh sách nhân viên từ các ngày đã chốt trước đó
  const staffSuggestions = useMemo(() => {
    const names = new Set<string>();
    for (const rec of Object.values(state.reconciliations ?? {})) {
      if (rec.staffMorning.trim()) names.add(rec.staffMorning.trim());
      if (rec.staffEvening.trim()) names.add(rec.staffEvening.trim());
    }
    return Array.from(names);
  }, [state.reconciliations]);

  const activeItems = useMemo(
    () =>
      [...state.items]
        .filter((it) => it.active || Boolean(dailyReport.reconciliation?.entries[it.id]))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.items, dailyReport.reconciliation]
  );

  // Nạp dữ liệu đối soát khi đổi ngày hoặc khi state thay đổi
  useEffect(() => {
    const saved = dailyReport.reconciliation;
    setStaffMorning(saved?.staffMorning ?? '');
    setStaffEvening(saved?.staffEvening ?? '');
    setShiftNote(saved?.shiftNote ?? '');
    setFormError(null);

    const useLiveStock = isToday && (!saved || dailyReport.reconciliationStale);
    const nextDrafts: Record<string, DraftReconRow> = {};
    for (const item of activeItems) {
      const row = rowById.get(item.id);
      const savedEntry = saved?.entries[item.id];
      nextDrafts[item.id] = {
        kiotvietSold:
          savedEntry && !dailyReport.reconciliationStale
            ? savedEntry.kiotvietSold
            : (row?.soldQuick ?? savedEntry?.kiotvietSold ?? 0),
        actualDisplay: useLiveStock
          ? item.displayQty
          : savedEntry
            ? savedEntry.actualDisplay
            : (row?.closingDisplay ?? item.displayQty),
        actualFreezer: useLiveStock
          ? item.freezerQty
          : savedEntry
            ? savedEntry.actualFreezer
            : (row?.closingFreezer ?? item.freezerQty),
        reason: savedEntry?.reason ?? '',
      };
    }
    setDrafts(nextDrafts);
  }, [selectedDate, dailyReport, activeItems, rowById, isToday]);

  const updateDraft = (itemId: string, patch: Partial<DraftReconRow>) => {
    setFormError(null);
    setDrafts((prev) => {
      const cur = prev[itemId] ?? {
        kiotvietSold: 0,
        actualDisplay: 0,
        actualFreezer: 0,
        reason: '',
      };
      return {
        ...prev,
        [itemId]: { ...cur, ...patch },
      };
    });
  };

  const handleCopyQuickToKiot = () => {
    setFormError(null);
    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of activeItems) {
        const row = rowById.get(item.id);
        const cur = next[item.id];
        if (!cur) continue;
        next[item.id] = {
          ...cur,
          kiotvietSold: row?.soldQuick ?? 0,
        };
      }
      return next;
    });
    showNotice('Đã điền cột KiotViet theo số đã bấm trừ trong ca.', 'success');
  };

  const handleResetActualToLive = () => {
    setFormError(null);
    setDrafts((prev) => {
      const next = { ...prev };
      for (const item of activeItems) {
        const row = rowById.get(item.id);
        const cur = next[item.id];
        if (!cur) continue;
        next[item.id] = {
          ...cur,
          actualDisplay: isToday ? item.displayQty : (row?.closingDisplay ?? item.displayQty),
          actualFreezer: isToday ? item.freezerQty : (row?.closingFreezer ?? item.freezerQty),
        };
      }
      return next;
    });
    showNotice('Đã đặt lại cột Thực tế khớp với tồn hiện tại trên app.', 'success');
  };

  const handleCopyZaloClosing = async () => {
    const msg = formatDailyZaloReport(dailyReport, recommendations);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedZalo(true);
      showNotice('Đã sao chép Báo cáo Chốt ca & Giải trình chuẩn Zalo!', 'success');
      window.setTimeout(() => setCopiedZalo(false), 2500);
    } catch {
      showNotice('Trình duyệt không hỗ trợ tự động sao chép.', 'warning');
    }
  };

  const computedRows = useMemo(() => {
    return activeItems.map((item) => {
      const row = rowById.get(item.id);
      const draft = drafts[item.id] ?? {
        kiotvietSold: row?.soldQuick ?? 0,
        actualDisplay: row?.closingDisplay ?? item.displayQty,
        actualFreezer: row?.closingFreezer ?? item.freezerQty,
        reason: '',
      };

      const openingTotal = row?.openingTotal ?? item.displayQty + item.freezerQty;
      const producedQty = row?.producedQty ?? 0;
      const wasteQty = row?.wasteQty ?? 0;
      const soldQuick = row?.soldQuick ?? 0;

      const theoreticalTotal =
        openingTotal + producedQty - draft.kiotvietSold - wasteQty;
      const actualTotal =
        (item.storageMode === 'freezer_only' ? 0 : draft.actualDisplay) +
        (item.storageMode === 'display_only' ? 0 : draft.actualFreezer);
      const variance = actualTotal - theoreticalTotal;
      const missingReason = variance !== 0 && draft.reason.trim().length === 0;
      const quickDiff = soldQuick - draft.kiotvietSold;

      return {
        item,
        row,
        draft,
        openingTotal,
        producedQty,
        wasteQty,
        soldQuick,
        theoreticalTotal,
        actualTotal,
        variance,
        missingReason,
        quickDiff,
      };
    });
  }, [activeItems, rowById, drafts]);

  const summary = useMemo(() => {
    let totalKiotSold = 0;
    let totalRevenue = 0;
    let discrepancyCount = 0;
    let missingReasonCount = 0;
    let netVariance = 0;

    for (const r of computedRows) {
      totalKiotSold += r.draft.kiotvietSold;
      totalRevenue += r.draft.kiotvietSold * r.item.unitPrice;
      if (r.variance !== 0) {
        discrepancyCount += 1;
        netVariance += r.variance;
      }
      if (r.missingReason) missingReasonCount += 1;
    }

    return {
      totalKiotSold,
      totalRevenue,
      discrepancyCount,
      missingReasonCount,
      netVariance,
    };
  }, [computedRows]);

  const grouped = useMemo(() => {
    const map = new Map<ItemGroup, typeof computedRows>();
    for (const g of GROUP_ORDER) map.set(g, []);
    for (const r of computedRows) {
      if (onlyDiscrepancy && r.variance === 0) continue;
      const list = map.get(r.item.group) ?? [];
      list.push(r);
      map.set(r.item.group, list);
    }
    return GROUP_ORDER.filter((g) => (map.get(g)?.length ?? 0) > 0).map((g) => ({
      group: g,
      label: ITEM_GROUP_LABELS[g],
      rows: map.get(g) ?? [],
    }));
  }, [computedRows, onlyDiscrepancy]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const entries: ReconciliationItemRecord[] = computedRows.map((r) => ({
      itemId: r.item.id,
      kiotvietSold: r.draft.kiotvietSold,
      actualDisplay:
        r.item.storageMode === 'freezer_only' ? 0 : r.draft.actualDisplay,
      actualFreezer:
        r.item.storageMode === 'display_only' ? 0 : r.draft.actualFreezer,
      reason: r.draft.reason,
    }));

    const res = saveReconciliation({
      date: selectedDate,
      shift: state.activeShift,
      staffMorning,
      staffEvening,
      shiftNote,
      syncActualToStock: isToday && syncActualToStock,
      entries,
    });

    if (!res.ok && res.error) {
      setFormError(res.error);
      setOnlyDiscrepancy(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-44 sm:pb-32">
      <datalist id="ngo-staff-list">
        {staffSuggestions.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {/* Quy tắc 2 vòng kiểm soát (Chống trừ tồn 2 lần) */}
      <div className="rounded-2xl bg-white border border-[#E6D7BE] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
            <div className="w-9 h-9 rounded-xl bg-[#801C28]/10 text-[#801C28] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#2E1416]">
                Đối soát KiotViet cuối ngày (Không trừ tồn lần 2)
              </h2>
              <p className="text-xs text-[#6B4C4F] mt-0.5 leading-relaxed">
                Trong ca bạn đã trừ bán thực tại trên tab <strong>Tủ kho</strong>. Cuối ca, nhập tổng số bán <strong>KiotViet</strong> (đã gồm Grab/ShopeeFood) vào ô xanh để so sánh <strong>Tồn thực tế</strong> với <strong>Tồn lý thuyết</strong>. Mọi món lệch ≠ 0 đều phải ghi rõ lý do giải trình.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {summary.discrepancyCount === 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4EA] border border-emerald-200 px-3 py-1 text-xs font-extrabold text-[#137333]">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>KHỚP 100%</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE8E8] border border-red-200 px-3 py-1 text-xs font-extrabold text-[#B91C1C]">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lệch {summary.discrepancyCount} món</span>
              </span>
            )}
          </div>
        </div>

        {/* Color Legend chuẩn ChotCa_TiemBanh_ChuanHoa.xlsx */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] pt-1 border-t border-[#EFE4D0]">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F4FD] border border-sky-200 px-2.5 py-1 font-bold text-[#0B3D91]">
            Ô Xanh: Bán KiotViet (POS + Grab/SP)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF8E1] border border-amber-200 px-2.5 py-1 font-bold text-[#7A4F08]">
            Ô Vàng: Tồn đếm thực tế cuối ca
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F6EEDC] px-2.5 py-1 font-semibold text-[#6B4C4F]">
            Lệch = Thực tế − Lý thuyết
          </span>
        </div>

        {/* Metadata inputs (chuẩn MAU_CHOT_CA) */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F] mb-1">
              Ngày đối soát
            </label>
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-[#801C28] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] pl-9 pr-3 text-sm font-bold text-[#2E1416]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F] mb-1">
              NV Ca Sáng
            </label>
            <input
              type="text"
              list="ngo-staff-list"
              maxLength={60}
              value={staffMorning}
              onChange={(e) => setStaffMorning(e.target.value)}
              placeholder="Tên NV ca sáng"
              className="w-full min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-sm text-[#2E1416]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F] mb-1">
              NV Ca Tối (Chốt ca)
            </label>
            <input
              type="text"
              list="ngo-staff-list"
              maxLength={60}
              value={staffEvening}
              onChange={(e) => setStaffEvening(e.target.value)}
              placeholder="Tên NV chốt ca"
              className="w-full min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-sm text-[#2E1416]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F] mb-1">
              Ghi chú bàn giao ca
            </label>
            <input
              type="text"
              maxLength={240}
              value={shiftNote}
              onChange={(e) => setShiftNote(e.target.value)}
              placeholder="VD: Đã chụp ảnh tủ bánh gửi Zalo"
              className="w-full min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-sm text-[#2E1416]"
            />
          </div>
        </div>

        {/* Utility Toolbar */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopyQuickToKiot}
            className="min-h-[42px] px-3 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-xs font-bold text-[#801C28] inline-flex items-center gap-1.5 hover:bg-[#EDE1C7]"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>KiotViet = Trừ trong ca</span>
          </button>

          <button
            type="button"
            onClick={handleResetActualToLive}
            className="min-h-[42px] px-3 rounded-xl bg-white border border-[#E6D7BE] text-xs font-bold text-[#6B4C4F] inline-flex items-center gap-1.5 hover:bg-[#FDF9EE]"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Thực tế = Tồn máy</span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyDiscrepancy((v) => !v)}
            className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold transition-colors ${
              onlyDiscrepancy
                ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                : 'bg-white text-[#2E1416] border-[#E6D7BE] hover:bg-[#FDF9EE]'
            }`}
          >
            Chỉ món lệch ({summary.discrepancyCount})
          </button>

          {dailyReport.reconciled && (
            <button
              type="button"
              onClick={handleCopyZaloClosing}
              className="ml-auto min-h-[42px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#9A2332]"
            >
              {copiedZalo ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{copiedZalo ? 'Đã chép Zalo' : 'Copy chốt ca Zalo'}</span>
            </button>
          )}
        </div>

        {dailyReport.reconciled && !dailyReport.reconciliationStale && (
          <p className="rounded-xl bg-[#E6F4EA] border border-emerald-200 px-3 py-2 text-xs font-semibold text-[#137333] flex items-center gap-1.5">
            <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Ngày {formatDateVi(selectedDate)} đã lưu đối soát lúc{' '}
              {formatTimeVi(dailyReport.reconciliation!.savedAt)}. Bạn có thể chỉnh sửa và bấm Lưu lại bất cứ lúc nào.
            </span>
          </p>
        )}

        {dailyReport.reconciliationStale && (
          <p className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-bold text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <span>
              Tủ kho có phát sinh bán/nhập mới sau lần chốt lúc{' '}
              {formatTimeVi(dailyReport.reconciliation!.savedAt)}. Số tồn thực tế bên dưới đã tự cập nhật theo kho hiện tại — hãy rà lại KiotViet và bấm Lưu Đối soát!
            </span>
          </p>
        )}

        {formError && (
          <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-bold text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </p>
        )}
      </div>

      {/* Grouped Reconciliation Cards */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6D7BE] p-8 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
          <p className="text-base font-bold text-[#2E1416]">Không có món nào bị lệch kho!</p>
          <p className="text-xs text-[#6B4C4F]">
            Toàn bộ món đều khớp 100% giữa Tồn thực tế và Tồn lý thuyết KiotViet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(({ group, label, rows }) => (
            <section
              key={group}
              className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs"
            >
              <div className="bg-[#F6EEDC] border-b border-[#E6D7BE] px-4 py-2.5 flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#801C28]">
                  {label}
                </h3>
                <span className="text-[11px] font-semibold text-[#6B4C4F]">
                  {rows.length} loại
                </span>
              </div>

              <div className="divide-y divide-[#EFE4D0]">
                {rows.map(
                  ({
                    item,
                    draft,
                    openingTotal,
                    producedQty,
                    wasteQty,
                    soldQuick,
                    theoreticalTotal,
                    actualTotal,
                    variance,
                    missingReason,
                    quickDiff,
                  }) => {
                    const isOver = variance > 0;
                    const isShort = variance < 0;

                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 sm:px-4 space-y-3 ${
                          isShort
                            ? 'bg-red-50/45'
                            : isOver
                              ? 'bg-amber-50/55'
                              : ''
                        }`}
                      >
                        {/* Row Header + Variance Badge */}
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-[#2E1416]">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#6B4C4F] mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                              <span>
                                Tồn đầu: <strong className="text-[#2E1416]">{openingTotal}</strong>
                              </span>
                              <span>·</span>
                              <span>
                                Bếp giao: <strong className="text-emerald-700">+{producedQty}</strong>
                              </span>
                              <span>·</span>
                              <span>
                                Hủy: <strong className="text-red-700">{wasteQty}</strong>
                              </span>
                              <span>·</span>
                              <span>
                                Bấm trừ trong ca: <strong className="text-[#801C28]">{soldQuick}</strong>
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {variance === 0 ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#137333]">
                                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                                <span>Khớp 100%</span>
                              </span>
                            ) : isOver ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-amber-300 px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                <span>Thừa +{variance} {item.unit}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2.5 py-0.5 text-[11px] font-extrabold text-red-800">
                                <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                                <span>Thiếu {variance} {item.unit}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Inputs Grid: KiotViet Sold (Blue) | Actual Count (Yellow) | Theoretical (Readonly) */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          {/* KiotViet Sold — SINGLE COLUMN (POS + Grab/SP unified) */}
                          <div className="sm:col-span-4">
                            <label className="block text-[10px] font-extrabold uppercase tracking-wide text-[#0B3D91] mb-1">
                              Bán KiotViet ({item.unit})
                            </label>
                            <div className="flex items-center rounded-xl border border-sky-300 bg-[#E8F4FD] overflow-hidden">
                              <button
                                type="button"
                                aria-label={`Giảm KiotViet ${item.name}`}
                                onClick={() =>
                                  updateDraft(item.id, {
                                    kiotvietSold: Math.max(0, draft.kiotvietSold - 1),
                                  })
                                }
                                className="min-h-[44px] w-10 flex items-center justify-center font-bold text-[#0B3D91] hover:bg-sky-100"
                              >
                                −
                              </button>
                              <input
                                type="number"
                                min={0}
                                inputMode="numeric"
                                aria-label={`Bán KiotViet ${item.name}`}
                                value={draft.kiotvietSold}
                                onChange={(e) =>
                                  updateDraft(item.id, {
                                    kiotvietSold: Math.max(
                                      0,
                                      parseInt(e.target.value || '0', 10)
                                    ),
                                  })
                                }
                                className="w-full min-h-[44px] text-center text-sm font-extrabold text-[#0B3D91] bg-transparent outline-none"
                              />
                              <button
                                type="button"
                                aria-label={`Tăng KiotViet ${item.name}`}
                                onClick={() =>
                                  updateDraft(item.id, {
                                    kiotvietSold: draft.kiotvietSold + 1,
                                  })
                                }
                                className="min-h-[44px] w-10 flex items-center justify-center font-bold text-[#0B3D91] hover:bg-sky-100"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {/* Actual Physical Count (Yellow) */}
                          <div className="sm:col-span-5 grid grid-cols-2 gap-2">
                            {item.storageMode !== 'freezer_only' && (
                              <div className={item.storageMode === 'display_only' ? 'col-span-2' : ''}>
                                <label className="block text-[10px] font-extrabold uppercase tracking-wide text-[#7A4F08] mb-1">
                                  Thực tế Tủ mát
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  inputMode="numeric"
                                  aria-label={`Tồn thực tế tủ mát ${item.name}`}
                                  value={draft.actualDisplay}
                                  onChange={(e) =>
                                    updateDraft(item.id, {
                                      actualDisplay: Math.max(
                                        0,
                                        parseInt(e.target.value || '0', 10)
                                      ),
                                    })
                                  }
                                  className="w-full min-h-[44px] rounded-xl border border-amber-300 bg-[#FFF8E1] px-3 text-center text-sm font-extrabold text-[#7A4F08]"
                                />
                              </div>
                            )}

                            {item.storageMode !== 'display_only' && (
                              <div className={item.storageMode === 'freezer_only' ? 'col-span-2' : ''}>
                                <label className="block text-[10px] font-extrabold uppercase tracking-wide text-[#7A4F08] mb-1">
                                  Thực tế Cấp đông
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  inputMode="numeric"
                                  aria-label={`Tồn thực tế cấp đông ${item.name}`}
                                  value={draft.actualFreezer}
                                  onChange={(e) =>
                                    updateDraft(item.id, {
                                      actualFreezer: Math.max(
                                        0,
                                        parseInt(e.target.value || '0', 10)
                                      ),
                                    })
                                  }
                                  className="w-full min-h-[44px] rounded-xl border border-amber-300 bg-[#FFF8E1] px-3 text-center text-sm font-extrabold text-[#7A4F08]"
                                />
                              </div>
                            )}
                          </div>

                          {/* Theoretical vs Actual Summary Box */}
                          <div className="sm:col-span-3 rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 py-2 text-xs flex sm:flex-col justify-between">
                            <span className="text-[#6B4C4F]">
                              Lý thuyết Kiot:{' '}
                              <strong className="text-[#2E1416] tabular-nums">
                                {theoreticalTotal}
                              </strong>
                            </span>
                            <span className="text-[#6B4C4F]">
                              Tổng thực tế:{' '}
                              <strong className="text-[#2E1416] tabular-nums">
                                {actualTotal}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Quick-deduct vs KiotViet diagnostic hint */}
                        {quickDiff !== 0 && (
                          <p className="text-[11px] font-semibold text-[#6B4C4F]">
                            Đối chiếu thao tác ca: Bấm trừ trong ca ({soldQuick}) khác KiotViet ({draft.kiotvietSold}){' '}
                            <strong className="text-[#801C28]">
                              ({quickDiff > 0 ? `bấm dư +${quickDiff}` : `bấm thiếu ${quickDiff}`})
                            </strong>
                            .
                          </p>
                        )}

                        {/* Mandatory Reason / Explanation when variance ≠ 0 */}
                        {(variance !== 0 || draft.reason.trim().length > 0) && (
                          <div
                            className={`rounded-xl p-3 space-y-2 border ${
                              missingReason
                                ? 'bg-red-50 border-red-300'
                                : 'bg-[#FDF9EE] border-[#E6D7BE]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="text-xs font-extrabold text-[#801C28]">
                                Lý do giải trình lệch kho {variance !== 0 ? '(Bắt buộc *)' : ''}
                              </label>
                              {isOver && (
                                <span className="text-[10px] font-semibold text-amber-900">
                                  Thừa bánh: kiểm tra quên nhập bếp giao / quên bấm bill
                                </span>
                              )}
                              {isShort && (
                                <span className="text-[10px] font-semibold text-red-800">
                                  Thiếu bánh: kiểm tra hủy chưa ghi / thất thoát
                                </span>
                              )}
                            </div>

                            {/* 1-tap reason chips */}
                            <div className="flex flex-wrap gap-1.5">
                              {QUICK_VARIANCE_REASONS.map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => updateDraft(item.id, { reason: preset })}
                                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                                    draft.reason === preset
                                      ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                                      : 'bg-white text-[#2E1416] border-[#E6D7BE] hover:bg-[#F6EEDC]'
                                  }`}
                                >
                                  {preset}
                                </button>
                              ))}
                            </div>

                            <input
                              type="text"
                              maxLength={200}
                              value={draft.reason}
                              onChange={(e) =>
                                updateDraft(item.id, { reason: e.target.value })
                              }
                              placeholder="Ghi rõ lý do tại sao không khớp giữa Thực tế và KiotViet..."
                              className={`w-full min-h-[42px] rounded-xl bg-white border px-3 text-xs text-[#2E1416] ${
                                missingReason ? 'border-red-400 ring-1 ring-red-200' : 'border-[#E6D7BE]'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                    );
                  }
                )}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Sticky Confirm Bar */}
      <div className="fixed bottom-[64px] md:bottom-4 left-0 right-0 z-30 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto pointer-events-auto rounded-2xl bg-[#5A1019] text-[#FDF9EE] p-3.5 shadow-xl border border-[#E5B53A]/40 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="text-xs text-[#FDF9EE]/85">
                Tổng bán KiotViet: <strong className="text-[#E5B53A]">{summary.totalKiotSold} bánh</strong> · Niêm yết:{' '}
                <strong className="text-[#FDF9EE]">{formatVnd(summary.totalRevenue)}</strong>
              </p>
              {summary.discrepancyCount === 0 ? (
                <p className="text-[11px] font-bold text-emerald-300 mt-0.5">
                  Kho bánh KHỚP 100% — Không có chênh lệch!
                </p>
              ) : (
                <p className="text-[11px] font-bold text-[#E5B53A] mt-0.5">
                  Có {summary.discrepancyCount} món lệch kho (tổng lệch {summary.netVariance > 0 ? `+${summary.netVariance}` : summary.netVariance})
                  {summary.missingReasonCount > 0
                    ? ` · Còn ${summary.missingReasonCount} món chưa giải trình`
                    : ' · Đã giải trình đủ'}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#E5B53A] text-[#3B0D12] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 hover:bg-[#ECC454] transition-colors ml-auto"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Lưu Đối soát Chốt ca</span>
            </button>
          </div>

          {isToday && (
            <label className="flex items-center gap-2 text-[11px] text-[#FDF9EE]/85 cursor-pointer select-none pt-1 border-t border-white/10">
              <input
                type="checkbox"
                checked={syncActualToStock}
                onChange={(e) => setSyncActualToStock(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#E5B53A]"
              />
              <span>
                Nếu có sửa tay số <strong>Thực tế</strong> (ô vàng), đồng bộ luôn về Tủ kho (KHÔNG trừ KiotViet lần 2).
              </span>
            </label>
          )}
        </div>
      </div>
    </form>
  );
}
