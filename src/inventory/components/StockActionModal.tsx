import { useEffect, useState } from 'react';
import {
  ChefHat,
  ClipboardCheck,
  Flame,
  Snowflake,
  Trash2,
  X,
} from 'lucide-react';
import type { InventoryItem, ReplenishmentRecommendation } from '../types';
import { useInventory } from '../context/InventoryContext';

export type StockActionMode = 'thaw' | 'produce' | 'waste' | 'audit';

interface StockActionModalProps {
  item: InventoryItem | null;
  initialMode: StockActionMode;
  recommendation?: ReplenishmentRecommendation;
  onClose: () => void;
}

export function StockActionModal({
  item,
  initialMode,
  recommendation,
  onClose,
}: StockActionModalProps) {
  const { thawAndFill, produceKitchen, recordWasteOrGift, auditAdjustStock } =
    useInventory();

  const availableModes: StockActionMode[] = item
    ? item.storageMode === 'dual'
      ? ['thaw', 'produce', 'waste', 'audit']
      : ['produce', 'waste', 'audit']
    : ['produce'];

  const [mode, setMode] = useState<StockActionMode>(() =>
    availableModes.includes(initialMode) ? initialMode : availableModes[0]
  );

  const defaultProduceQty = () => {
    if (!item) return 1;
    if (recommendation && recommendation.kitchenProduceQty > 0) {
      return recommendation.kitchenProduceQty;
    }
    if (item.batchSize) return item.batchSize;
    return 1;
  };

  const defaultThawQty = () => {
    if (!item) return 1;
    if (recommendation && recommendation.thawFillQty > 0) {
      return recommendation.thawFillQty;
    }
    return Math.min(1, item.freezerQty);
  };

  const [qty, setQty] = useState<number>(1);
  const [destination, setDestination] = useState<'freezer' | 'display'>('freezer');
  const [wasteZone, setWasteZone] = useState<'display' | 'freezer'>('display');
  const [auditDisplay, setAuditDisplay] = useState<number>(0);
  const [auditFreezer, setAuditFreezer] = useState<number>(0);
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    const validInitial =
      item.storageMode !== 'dual' && initialMode === 'thaw'
        ? 'produce'
        : initialMode;
    setMode(validInitial);
    setDestination(item.storageMode === 'display_only' ? 'display' : 'freezer');
    setWasteZone(item.storageMode === 'freezer_only' ? 'freezer' : 'display');
    setAuditDisplay(item.displayQty);
    setAuditFreezer(item.freezerQty);
    setNote('');
    setError(null);

    if (validInitial === 'thaw') {
      setQty(defaultThawQty());
    } else if (validInitial === 'produce') {
      setQty(defaultProduceQty());
    } else {
      setQty(1);
    }
  }, [item, initialMode]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const switchMode = (nextMode: StockActionMode) => {
    setMode(nextMode);
    setError(null);
    if (nextMode === 'thaw') setQty(defaultThawQty());
    else if (nextMode === 'produce') setQty(defaultProduceQty());
    else if (nextMode === 'waste') setQty(1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'thaw') {
      const res = thawAndFill(item.id, qty, note);
      if (!res.ok) {
        setError(res.error ?? 'Không thể thực hiện rã đông.');
        return;
      }
      onClose();
      return;
    }

    if (mode === 'produce') {
      const res = produceKitchen(item.id, qty, destination, note);
      if (!res.ok) {
        setError(res.error ?? 'Không thể nhập bếp.');
        return;
      }
      onClose();
      return;
    }

    if (mode === 'waste') {
      const res = recordWasteOrGift(item.id, wasteZone, qty, note);
      if (!res.ok) {
        setError(res.error ?? 'Không thể ghi hủy/tặng.');
        return;
      }
      onClose();
      return;
    }

    const res = auditAdjustStock(item.id, auditDisplay, auditFreezer, note);
    if (!res.ok) {
      setError(res.error ?? 'Không thể cập nhật kiểm kê.');
      return;
    }
    onClose();
  };

  const modeTabs: { id: StockActionMode; label: string; icon: typeof Flame }[] = [
    ...(item.storageMode === 'dual'
      ? [{ id: 'thaw' as const, label: 'Rã đông Fill', icon: Flame }]
      : []),
    { id: 'produce', label: 'Nhập bếp', icon: ChefHat },
    { id: 'waste', label: 'Hủy / Tặng', icon: Trash2 },
    { id: 'audit', label: 'Kiểm kê', icon: ClipboardCheck },
  ];

  const quickBatchChoices =
    item.batchSize && item.batchSize > 1
      ? [item.batchSize, item.batchSize * 2]
      : item.storageMode === 'freezer_only'
        ? [5, 10, 20]
        : [2, 4, 6, 10];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2E1416]/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-action-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FDF9EE] border border-[#E6D7BE] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#801C28] text-[#FDF9EE] px-5 py-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#E5B53A]">
              Thao tác kho nhanh
            </p>
            <h2 id="stock-action-title" className="text-lg font-bold leading-snug mt-0.5">
              {item.name}
            </h2>
            <p className="text-xs text-[#FDF9EE]/85 mt-1">
              {item.storageMode === 'dual' &&
                `Tủ mát: ${item.displayQty}/${item.displayTarget} · Cấp đông: ${item.freezerQty}/${item.freezerMin} ${item.unit}`}
              {item.storageMode === 'display_only' &&
                `Tủ trưng bày: ${item.displayQty}/${item.displayTarget} ${item.unit}`}
              {item.storageMode === 'freezer_only' &&
                `Tủ cấp đông: ${item.freezerQty}/${item.freezerMin} ${item.unit}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 rounded-xl flex items-center justify-center text-[#FDF9EE]/90 hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 pt-3 pb-2 bg-[#F6EEDC] border-b border-[#E6D7BE] flex gap-1.5 overflow-x-auto no-scrollbar">
          {modeTabs.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#801C28] text-[#FDF9EE] shadow-sm'
                    : 'bg-white text-[#2E1416] border border-[#E6D7BE] hover:bg-[#FDF9EE]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {mode === 'thaw' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-3 text-xs text-amber-950 flex items-start gap-2.5">
                <Snowflake className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    Chuyển từ Tủ cấp đông → Tủ trưng bày (tủ mát)
                  </p>
                  <p className="text-amber-900/85 mt-0.5">
                    Cấp đông hiện có <strong>{item.freezerQty} {item.unit}</strong>. Tủ mát đang thiếu{' '}
                    <strong>{Math.max(0, item.displayTarget - item.displayQty)} {item.unit}</strong>.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#2E1416] mb-1.5">
                  Số lượng rã đông &amp; fill ({item.unit})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(0, q - 1))}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28] hover:bg-[#F6EEDC]"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={0}
                    max={item.freezerQty}
                    value={qty}
                    onChange={(e) => setQty(Math.max(0, parseInt(e.target.value || '0', 10)))}
                    className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-center text-lg font-extrabold text-[#2E1416]"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(item.freezerQty, q + 1))}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28] hover:bg-[#F6EEDC]"
                  >
                    +
                  </button>
                </div>
                {item.freezerQty > 0 && recommendation && recommendation.thawFillQty > 0 && (
                  <button
                    type="button"
                    onClick={() => setQty(recommendation.thawFillQty)}
                    className="mt-2 text-xs font-semibold text-[#801C28] underline underline-offset-2"
                  >
                    Chọn đúng mức gợi ý: {recommendation.thawFillQty} {item.unit}
                  </button>
                )}
              </div>
            </div>
          )}

          {mode === 'produce' && (
            <div className="space-y-4">
              {item.storageMode === 'dual' && (
                <div>
                  <label className="block text-sm font-semibold text-[#2E1416] mb-1.5">
                    Nhập bánh vào tủ nào?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDestination('freezer')}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        destination === 'freezer'
                          ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                          : 'bg-white text-[#2E1416] border-[#E6D7BE]'
                      }`}
                    >
                      Tủ cấp đông (Mặc định)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDestination('display')}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                        destination === 'display'
                          ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                          : 'bg-white text-[#2E1416] border-[#E6D7BE]'
                      }`}
                    >
                      Fill thẳng Tủ mát
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#2E1416] mb-1.5">
                  Số lượng bếp vừa làm ({item.unit})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28] hover:bg-[#F6EEDC]"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(0, parseInt(e.target.value || '0', 10)))}
                    className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-center text-lg font-extrabold text-[#2E1416]"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28] hover:bg-[#F6EEDC]"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {quickBatchChoices.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQty(n)}
                      className="min-h-[36px] px-3 rounded-lg bg-[#F6EEDC] border border-[#E6D7BE] text-xs font-bold text-[#801C28] hover:bg-[#E5B53A]/30"
                    >
                      +{n} {item.batchSize ? `(${n / item.batchSize} mẻ)` : item.unit}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {mode === 'waste' && (
            <div className="space-y-4">
              {item.storageMode === 'dual' && (
                <div>
                  <label className="block text-sm font-semibold text-[#2E1416] mb-1.5">
                    Hủy / Tặng từ tủ nào?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWasteZone('display')}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold ${
                        wasteZone === 'display'
                          ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                          : 'bg-white text-[#2E1416] border-[#E6D7BE]'
                      }`}
                    >
                      Tủ trưng bày ({item.displayQty})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWasteZone('freezer')}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold ${
                        wasteZone === 'freezer'
                          ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                          : 'bg-white text-[#2E1416] border-[#E6D7BE]'
                      }`}
                    >
                      Tủ cấp đông ({item.freezerQty})
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-[#2E1416] mb-1.5">
                  Số lượng hủy / tặng ({item.unit})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28]"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(0, parseInt(e.target.value || '0', 10)))}
                    className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-center text-lg font-extrabold text-[#2E1416]"
                  />
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] font-bold text-lg text-[#801C28]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'audit' && (
            <div className="space-y-3">
              <p className="text-xs text-[#6B4C4F]">
                Nhập số lượng thực đếm trong tủ để đối soát. Hệ thống sẽ ghi nhận chênh lệch vào Báo cáo Ngày.
              </p>
              {item.storageMode !== 'freezer_only' && (
                <div>
                  <label className="block text-sm font-semibold text-[#2E1416] mb-1">
                    Tồn thực tế — Tủ trưng bày (hiện tại: {item.displayQty})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={auditDisplay}
                    onChange={(e) =>
                      setAuditDisplay(Math.max(0, parseInt(e.target.value || '0', 10)))
                    }
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-base font-bold text-[#2E1416]"
                  />
                </div>
              )}
              {item.storageMode !== 'display_only' && (
                <div>
                  <label className="block text-sm font-semibold text-[#2E1416] mb-1">
                    Tồn thực tế — Tủ cấp đông (hiện tại: {item.freezerQty})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={auditFreezer}
                    onChange={(e) =>
                      setAuditFreezer(Math.max(0, parseInt(e.target.value || '0', 10)))
                    }
                    className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-base font-bold text-[#2E1416]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Note */}
          <div>
            <label className="block text-xs font-semibold text-[#6B4C4F] mb-1">
              Ghi chú / Lý do (tùy chọn)
            </label>
            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                mode === 'waste'
                  ? 'VD: Bánh hết hạn cuối ca, sứt góc, tặng khách...'
                  : mode === 'audit'
                    ? 'VD: Đếm thực tế chốt ca tối...'
                    : 'VD: Mẻ chiều, rã đông ca sáng...'
              }
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm text-[#2E1416] placeholder:text-[#6B4C4F]/60"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-sm font-bold text-[#2E1416] hover:bg-[#EDE1C7]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[#801C28] text-sm font-bold text-[#FDF9EE] hover:bg-[#9A2332] shadow-sm transition-colors"
            >
              {mode === 'thaw' && 'Xác nhận Rã đông Fill'}
              {mode === 'produce' && 'Xác nhận Nhập bếp'}
              {mode === 'waste' && 'Xác nhận Hủy / Tặng'}
              {mode === 'audit' && 'Lưu Kiểm kê'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
