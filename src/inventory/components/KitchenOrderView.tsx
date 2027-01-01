import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChefHat,
  Copy,
  Eye,
  Flame,
  Snowflake,
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { formatKitchenZaloMessage } from '../engine/replenishment';
import { getLocalDateString } from '../engine/dateUtils';
import { SHIFT_LABELS } from '../types';

export function KitchenOrderView() {
  const { state, recommendations, thawAndFill, produceKitchen, showNotice } =
    useInventory();
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const todayStr = getLocalDateString();

  const thawList = useMemo(
    () =>
      recommendations
        .filter((r) => r.thawFillQty > 0)
        .sort((a, b) => b.thawFillQty - a.thawFillQty),
    [recommendations]
  );

  const produceList = useMemo(
    () =>
      recommendations
        .filter((r) => r.kitchenProduceQty > 0)
        .sort((a, b) => {
          const weight = { urgent: 0, warning: 1, ok: 2 };
          if (weight[a.status] !== weight[b.status]) {
            return weight[a.status] - weight[b.status];
          }
          if (a.priorityRank !== null && b.priorityRank !== null) {
            return a.priorityRank - b.priorityRank;
          }
          if (a.priorityRank !== null) return -1;
          if (b.priorityRank !== null) return 1;
          return a.item.sortOrder - b.item.sortOrder;
        }),
    [recommendations]
  );

  const zaloMessage = useMemo(
    () => formatKitchenZaloMessage(recommendations, todayStr, state.activeShift),
    [recommendations, todayStr, state.activeShift]
  );

  const handleCopyZalo = async () => {
    try {
      await navigator.clipboard.writeText(zaloMessage);
      setCopied(true);
      showNotice('Đã sao chép Lệnh Báo Bếp — dán thẳng vào nhóm Zalo Bếp nhé!', 'success');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setShowPreview(true);
      showNotice('Không thể tự sao chép trên trình duyệt này — hãy chọn thủ công ở khung xem trước.', 'warning');
    }
  };

  const totalTasks = thawList.length + produceList.length;

  return (
    <div className="space-y-5">
      {/* Top Zalo Share Hero */}
      <div className="rounded-2xl bg-[#801C28] text-[#FDF9EE] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#E5B53A]">
              Lệnh Báo Bếp &amp; Fill Tủ · {SHIFT_LABELS[state.activeShift]}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">
              {totalTasks > 0
                ? `${thawList.length} món cần rã đông · ${produceList.length} món bếp cần làm`
                : 'Tủ mát & Tủ cấp đông đều đủ định mức'}
            </h2>
            <p className="text-xs text-[#FDF9EE]/85 mt-1">
              Tự tính theo định mức chuẩn của Ngõ: Mousse (6/4), Tiramisu (4/10), BLTM ưu tiên vị hết trước, Su kem dưới 5 hộp, Bánh bơ chanh vàng 1 mẻ 5 cái.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopyZalo}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#E5B53A] text-[#3B0D12] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#ECC454] transition-colors shadow-xs"
            >
              {copied ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copied ? 'Đã sao chép!' : 'Copy gửi Zalo Bếp'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              aria-label="Xem trước tin nhắn Zalo"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 text-[#FDF9EE] inline-flex items-center justify-center hover:bg-white/25 transition-colors"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {showPreview && (
          <pre className="rounded-xl bg-[#5A1019] border border-white/15 p-3 text-xs text-[#FDF9EE]/95 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
            {zaloMessage}
          </pre>
        )}
      </div>

      {totalTasks === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E6D7BE] p-8 text-center space-y-2.5">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" aria-hidden="true" />
          <h3 className="text-lg font-extrabold text-[#2E1416]">
            Mọi tủ bánh đang ở mức chuẩn!
          </h3>
          <p className="text-sm text-[#6B4C4F] max-w-md mx-auto">
            Chưa có món nào cần rã đông fill ra tủ mát hay báo bếp làm mẻ mới. Khi bán hàng hoặc nhập báo cáo KiotViet, danh sách lệnh bếp sẽ tự động hiện tại đây.
          </p>
        </div>
      ) : (
        <>
          {/* Section 1: Thaw & Fill to Display */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-amber-800 inline-flex items-center gap-1.5">
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>1. Rã đông &amp; Fill ra Tủ trưng bày ({thawList.length})</span>
              </h3>
            </div>

            {thawList.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E6D7BE] px-4 py-3.5 text-xs text-[#6B4C4F]">
                Không có món Mousse / Tiramisu nào cần rã đông từ tủ cấp đông lúc này.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {thawList.map((rec) => (
                  <div
                    key={`thaw-${rec.item.id}`}
                    className="rounded-2xl bg-white border border-amber-300 p-4 shadow-xs flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-base font-bold text-[#2E1416]">
                          {rec.item.name}
                        </h4>
                        <span className="rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap">
                          Rã đông +{rec.thawFillQty} {rec.item.unit}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B4C4F]">
                        Tủ mát đang <strong>{rec.item.displayQty}/{rec.item.displayTarget}</strong> · Tủ cấp đông hiện có{' '}
                        <strong>{rec.item.freezerQty}</strong> (sau khi rã đông còn{' '}
                        <strong>{rec.freezerAfterThaw}/{rec.item.freezerMin}</strong>).
                      </p>
                      {rec.displayUnmet > 0 && (
                        <p className="text-xs font-semibold text-red-700 inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            Cấp đông không đủ fill hết — còn thiếu thêm {rec.displayUnmet} {rec.item.unit} cho tủ mát!
                          </span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        thawAndFill(
                          rec.item.id,
                          rec.thawFillQty,
                          'Xác nhận rã đông fill theo lệnh báo bếp'
                        )
                      }
                      className="w-full min-h-[44px] rounded-xl bg-[#E5B53A] text-[#3B0D12] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#ECC454] transition-colors"
                    >
                      <Flame className="w-4 h-4" aria-hidden="true" />
                      <span>
                        Đã rã đông &amp; Fill {rec.thawFillQty} {rec.item.unit} ra tủ mát
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Section 2: Kitchen Production */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#801C28] inline-flex items-center gap-1.5">
                <ChefHat className="w-4 h-4" aria-hidden="true" />
                <span>2. Bếp làm mẻ mới ({produceList.length})</span>
              </h3>
            </div>

            {produceList.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#E6D7BE] px-4 py-3.5 text-xs text-[#6B4C4F]">
                Hiện chưa có món nào cần bếp làm mẻ mới.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {produceList.map((rec) => {
                  const destText =
                    rec.produceDestination === 'freezer' ? 'Tủ cấp đông' : 'Tủ trưng bày';
                  return (
                    <div
                      key={`prod-${rec.item.id}`}
                      className={`rounded-2xl bg-white border p-4 shadow-xs flex flex-col justify-between gap-3 ${
                        rec.status === 'urgent'
                          ? 'border-red-300 ring-1 ring-red-100'
                          : 'border-[#E6D7BE]'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {rec.priorityRank !== null && (
                                <span className="rounded-md bg-[#801C28] text-[#FDF9EE] px-2 py-0.5 text-[10px] font-extrabold">
                                  Ưu tiên #{rec.priorityRank}
                                  {rec.item.displayQty === 0 ? ' · Hết trước' : ''}
                                </span>
                              )}
                              {rec.status === 'urgent' && rec.priorityRank === null && (
                                <span className="rounded-md bg-red-100 text-red-800 px-2 py-0.5 text-[10px] font-extrabold">
                                  Gấp
                                </span>
                              )}
                            </div>
                            <h4 className="text-base font-bold text-[#2E1416] mt-1">
                              {rec.item.name}
                            </h4>
                          </div>
                          <span className="rounded-full bg-[#801C28]/10 text-[#801C28] px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap">
                            +{rec.kitchenProduceQty} {rec.item.unit}
                            {rec.kitchenProduceBatches !== null
                              ? ` (${rec.kitchenProduceBatches} mẻ)`
                              : ''}
                          </span>
                        </div>

                        <p className="text-xs text-[#6B4C4F] leading-relaxed">
                          {rec.actionSummary}
                        </p>

                        <p className="text-[11px] font-semibold text-[#6B4C4F] inline-flex items-center gap-1">
                          {rec.produceDestination === 'freezer' ? (
                            <Snowflake className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                          ) : (
                            <ChefHat className="w-3.5 h-3.5 text-[#801C28]" aria-hidden="true" />
                          )}
                          <span>Nhập thành phẩm vào: {destText}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          produceKitchen(
                            rec.item.id,
                            rec.kitchenProduceQty,
                            rec.produceDestination,
                            'Hoàn thành lệnh báo bếp'
                          )
                        }
                        className="w-full min-h-[44px] rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#9A2332] transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>
                          Bếp đã làm +{rec.kitchenProduceQty} {rec.item.unit} → {destText}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
