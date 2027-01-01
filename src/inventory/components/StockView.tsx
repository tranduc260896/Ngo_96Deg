import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Flame,
  Minus,
  Refrigerator,
  Search,
  Snowflake,
  TrendingUp,
} from 'lucide-react';
import {
  ITEM_GROUP_LABELS,
  type InventoryItem,
  type InventoryTab,
  type ItemGroup,
  type ReplenishmentRecommendation,
} from '../types';
import { useInventory } from '../context/InventoryContext';
import { buildDailyReport } from '../engine/reports';
import { getLocalDateString } from '../engine/dateUtils';
import type { StockActionMode } from './StockActionModal';

type ZoneFilter = 'all' | 'display' | 'freezer';

interface StockViewProps {
  onOpenAction: (item: InventoryItem, mode: StockActionMode) => void;
  onNavigateTab: (tab: InventoryTab) => void;
}

const GROUP_ORDER: ItemGroup[] = [
  'mousse',
  'tiramisu',
  'bltm',
  'sukem',
  'lemon_butter',
  'bread_shell',
  'other',
];

function StatusBadge({ rec }: { rec: ReplenishmentRecommendation }) {
  if (rec.status === 'urgent') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDE8E8] border border-red-200 px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C]">
        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{rec.item.displayQty === 0 && rec.item.storageMode !== 'freezer_only' ? 'Hết tủ mát' : 'Cần làm gấp'}</span>
      </span>
    );
  }
  if (rec.status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
        <Flame className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{rec.thawFillQty > 0 ? 'Cần fill tủ' : 'Thiếu định mức'}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#137333]">
      <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>Đủ định mức</span>
    </span>
  );
}

function StockProgressBar({
  label,
  current,
  target,
  unit,
  tone,
  extraTag,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
  tone: 'display' | 'freezer';
  extraTag?: string;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 100;
  const barColor =
    current === 0
      ? 'bg-red-600'
      : current < target
        ? tone === 'freezer'
          ? 'bg-sky-600'
          : 'bg-amber-500'
        : 'bg-emerald-600';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#6B4C4F]">
          {tone === 'display' ? (
            <Refrigerator className="w-3.5 h-3.5 text-[#801C28]" aria-hidden="true" />
          ) : (
            <Snowflake className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
          )}
          <span>{label}</span>
          {extraTag && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F6EEDC] text-[#6B4C4F]">
              {extraTag}
            </span>
          )}
        </span>
        <span className="font-extrabold text-[#2E1416] tabular-nums">
          {current}
          <span className="font-semibold text-[#6B4C4F]">
            /{target} {unit}
          </span>
        </span>
      </div>
      <div className="h-2 rounded-full bg-[#F1E6D2] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function StockView({ onOpenAction, onNavigateTab }: StockViewProps) {
  const { state, recommendations, quickDeduct } = useInventory();
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('all');
  const [onlyNeedsAction, setOnlyNeedsAction] = useState(false);
  const [query, setQuery] = useState('');

  const todayStr = getLocalDateString();
  const todayReport = useMemo(
    () => buildDailyReport(state, todayStr),
    [state, todayStr]
  );

  const summary = useMemo(() => {
    const needThaw = recommendations.filter((r) => r.thawFillQty > 0).length;
    const needProduce = recommendations.filter((r) => r.kitchenProduceQty > 0).length;
    return {
      needThaw,
      needProduce,
      soldToday: todayReport.totals.totalSold,
    };
  }, [recommendations, todayReport]);

  const filteredRecs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recommendations.filter((rec) => {
      if (zoneFilter === 'display' && rec.item.storageMode === 'freezer_only') return false;
      if (zoneFilter === 'freezer' && rec.item.storageMode === 'display_only') return false;
      if (onlyNeedsAction && !rec.needsAction) return false;
      if (q && !rec.item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [recommendations, zoneFilter, onlyNeedsAction, query]);

  const grouped = useMemo(() => {
    const map = new Map<ItemGroup, ReplenishmentRecommendation[]>();
    for (const grp of GROUP_ORDER) map.set(grp, []);
    for (const rec of filteredRecs) {
      const list = map.get(rec.item.group) ?? [];
      list.push(rec);
      map.set(rec.item.group, list);
    }
    return GROUP_ORDER.filter((g) => (map.get(g)?.length ?? 0) > 0).map((g) => ({
      group: g,
      label: ITEM_GROUP_LABELS[g],
      items: map.get(g) ?? [],
    }));
  }, [filteredRecs]);

  return (
    <div className="space-y-4">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('kitchen')}
          className="text-left rounded-2xl bg-white border border-[#E6D7BE] p-3 shadow-xs hover:border-[#801C28]/40 transition-colors"
        >
          <div className="flex items-center justify-between text-amber-700">
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
              Fill mát
            </span>
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-[#2E1416] tabular-nums">
            {summary.needThaw}
          </p>
          <p className="text-[10.5px] sm:text-[11px] text-[#6B4C4F] whitespace-nowrap">cần rã đông</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('kitchen')}
          className="text-left rounded-2xl bg-white border border-[#E6D7BE] p-3 shadow-xs hover:border-[#801C28]/40 transition-colors"
        >
          <div className="flex items-center justify-between text-[#801C28]">
            <ChefHat className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
              Bếp làm
            </span>
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-[#801C28] tabular-nums">
            {summary.needProduce}
          </p>
          <p className="text-[10.5px] sm:text-[11px] text-[#6B4C4F] whitespace-nowrap">cần làm mới</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('reports')}
          className="text-left rounded-2xl bg-white border border-[#E6D7BE] p-3 shadow-xs hover:border-[#801C28]/40 transition-colors"
        >
          <div className="flex items-center justify-between text-emerald-700">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
              Hôm nay
            </span>
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-[#2E1416] tabular-nums">
            {summary.soldToday}
          </p>
          <p className="text-[10.5px] sm:text-[11px] text-[#6B4C4F] whitespace-nowrap">bánh đã bán</p>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-[#F6EEDC] border border-[#E6D7BE] p-3 space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5 bg-white/80 p-1 rounded-xl border border-[#E6D7BE]">
          {(
            [
              { id: 'all', label: 'Tất cả (2 tủ)' },
              { id: 'display', label: 'Tủ trưng bày' },
              { id: 'freezer', label: 'Tủ cấp đông' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setZoneFilter(opt.id)}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                zoneFilter === opt.id
                  ? 'bg-[#801C28] text-[#FDF9EE] shadow-xs'
                  : 'text-[#6B4C4F] hover:text-[#2E1416]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search
              className="w-4 h-4 text-[#6B4C4F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên bánh (VD: Mousse, Su kem...)"
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] pl-9 pr-3 text-sm text-[#2E1416] placeholder:text-[#6B4C4F]/70"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyNeedsAction((v) => !v)}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-colors ${
              onlyNeedsAction
                ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                : 'bg-white text-[#2E1416] border-[#E6D7BE] hover:bg-[#FDF9EE]'
            }`}
          >
            Chỉ món thiếu ({recommendations.filter((r) => r.needsAction).length})
          </button>
        </div>
      </div>

      {/* Grouped Stock Cards */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6D7BE] p-8 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
          <p className="text-base font-bold text-[#2E1416]">Không có món nào khớp bộ lọc</p>
          <p className="text-sm text-[#6B4C4F]">
            {onlyNeedsAction
              ? 'Tất cả món trong bộ lọc hiện tại đều đang đủ định mức!'
              : 'Thử xóa từ khóa tìm kiếm hoặc chuyển sang chế độ Tất cả.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {grouped.map(({ group, label, items }) => (
            <section key={group} className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#801C28]">
                  {label}
                </h2>
                <span className="text-xs font-semibold text-[#6B4C4F]">
                  {items.length} loại
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((rec) => {
                  const { item } = rec;
                  const saleZoneLabel =
                    item.storageMode === 'freezer_only' ? 'Trừ vỏ -1' : 'Bán -1';

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl bg-white border p-4 shadow-xs space-y-3 transition-colors ${
                        rec.status === 'urgent'
                          ? 'border-red-300 ring-1 ring-red-100'
                          : rec.status === 'warning'
                            ? 'border-amber-300'
                            : 'border-[#E6D7BE]'
                      }`}
                    >
                      {/* Top Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#2E1416] leading-snug truncate">
                            {item.name}
                          </h3>
                          {rec.priorityRank !== null && (
                            <p className="text-xs font-bold text-[#801C28] mt-0.5">
                              Ưu tiên bơm mẻ sau #{rec.priorityRank}
                              {item.displayQty === 0 ? ' (hết trước)' : ''}
                            </p>
                          )}
                        </div>
                        <StatusBadge rec={rec} />
                      </div>

                      {/* Stock Progress Bars */}
                      <div className="space-y-2.5">
                        {item.storageMode !== 'freezer_only' &&
                          zoneFilter !== 'freezer' && (
                            <StockProgressBar
                              label="Tủ trưng bày"
                              current={item.displayQty}
                              target={item.displayTarget}
                              unit={item.unit}
                              tone="display"
                              extraTag={
                                item.reorderThreshold !== null
                                  ? `Làm khi < ${item.reorderThreshold}`
                                  : item.batchSize !== null
                                    ? `1 mẻ = ${item.batchSize}`
                                    : undefined
                              }
                            />
                          )}

                        {item.storageMode !== 'display_only' &&
                          zoneFilter !== 'display' && (
                            <StockProgressBar
                              label="Tủ cấp đông"
                              current={item.freezerQty}
                              target={item.freezerMin}
                              unit={item.unit}
                              tone="freezer"
                              extraTag="Tối thiểu"
                            />
                          )}
                      </div>

                      {/* Smart Action Hint */}
                      <p
                        className={`text-xs rounded-xl px-3 py-2 font-medium leading-relaxed ${
                          rec.status === 'urgent'
                            ? 'bg-red-50 text-red-900'
                            : rec.status === 'warning'
                              ? 'bg-amber-50 text-amber-950'
                              : 'bg-[#FDF9EE] text-[#6B4C4F]'
                        }`}
                      >
                        {rec.actionSummary}
                      </p>

                      {/* Action Buttons (min 44px touch targets) */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => quickDeduct(item.id, 1)}
                          aria-label={`Trừ nhanh 1 ${item.unit} ${item.name}`}
                          className="min-h-[44px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#9A2332] active:scale-[0.98] transition-all shadow-xs"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                          <span>{saleZoneLabel}</span>
                        </button>

                        {item.storageMode === 'dual' && (
                          <button
                            type="button"
                            onClick={() => onOpenAction(item, 'thaw')}
                            disabled={item.freezerQty === 0}
                            className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                              rec.thawFillQty > 0
                                ? 'bg-[#E5B53A] text-[#3B0D12] border-[#D19E22] hover:bg-[#ECC454]'
                                : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE] hover:bg-[#F6EEDC]'
                            }`}
                          >
                            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              Fill{rec.thawFillQty > 0 ? ` +${rec.thawFillQty}` : ''}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onOpenAction(item, 'produce')}
                          className="min-h-[44px] px-3 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-xs font-bold text-[#2E1416] inline-flex items-center gap-1.5 hover:bg-[#EDE1C7] transition-colors"
                        >
                          <ChefHat className="w-3.5 h-3.5 text-[#801C28]" aria-hidden="true" />
                          <span>Nhập bếp</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenAction(item, 'audit')}
                          aria-label={`Kiểm kê hoặc ghi hủy ${item.name}`}
                          title="Kiểm kê / Hủy bánh"
                          className="ml-auto min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] text-[#6B4C4F] inline-flex items-center justify-center hover:text-[#801C28] hover:border-[#801C28]/40 transition-colors"
                        >
                          <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
