import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ITEM_GROUP_LABELS,
  type InventoryItem,
  type ItemGroup,
  type StorageMode,
  type UpsertItemInput,
} from '../types';
import { useInventory } from '../context/InventoryContext';

interface ItemFormModalProps {
  open: boolean;
  editingItem: InventoryItem | null;
  onClose: () => void;
}

export function ItemFormModal({ open, editingItem, onClose }: ItemFormModalProps) {
  const { upsertItem } = useInventory();

  const [name, setName] = useState('');
  const [group, setGroup] = useState<ItemGroup>('mousse');
  const [unit, setUnit] = useState('hộp');
  const [unitPrice, setUnitPrice] = useState(40000);
  const [storageMode, setStorageMode] = useState<StorageMode>('dual');
  const [displayTarget, setDisplayTarget] = useState(6);
  const [freezerMin, setFreezerMin] = useState(4);
  const [reorderThreshold, setReorderThreshold] = useState<string>('');
  const [batchSize, setBatchSize] = useState<string>('');
  const [trackFirstEmpty, setTrackFirstEmpty] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingItem) {
      setName(editingItem.name);
      setGroup(editingItem.group);
      setUnit(editingItem.unit);
      setUnitPrice(editingItem.unitPrice);
      setStorageMode(editingItem.storageMode);
      setDisplayTarget(editingItem.displayTarget);
      setFreezerMin(editingItem.freezerMin);
      setReorderThreshold(
        editingItem.reorderThreshold !== null ? String(editingItem.reorderThreshold) : ''
      );
      setBatchSize(editingItem.batchSize !== null ? String(editingItem.batchSize) : '');
      setTrackFirstEmpty(editingItem.trackFirstEmpty);
      setNote(editingItem.note);
    } else {
      setName('');
      setGroup('mousse');
      setUnit('hộp');
      setUnitPrice(40000);
      setStorageMode('dual');
      setDisplayTarget(6);
      setFreezerMin(4);
      setReorderThreshold('');
      setBatchSize('');
      setTrackFirstEmpty(false);
      setNote('');
    }
  }, [open, editingItem]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: UpsertItemInput = {
      id: editingItem?.id,
      name,
      group,
      unit,
      unitPrice,
      storageMode,
      displayTarget: storageMode === 'freezer_only' ? 0 : displayTarget,
      freezerMin: storageMode === 'display_only' ? 0 : freezerMin,
      reorderThreshold:
        storageMode === 'display_only' && reorderThreshold.trim() !== ''
          ? parseInt(reorderThreshold, 10)
          : null,
      batchSize: batchSize.trim() !== '' ? parseInt(batchSize, 10) : null,
      trackFirstEmpty: storageMode === 'display_only' ? trackFirstEmpty : false,
      note,
    };

    const res = upsertItem(payload);
    if (!res.ok) {
      setError(res.error ?? 'Vui lòng kiểm tra lại thông tin.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2E1416]/60 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#FDF9EE] border border-[#E6D7BE] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="bg-[#801C28] text-[#FDF9EE] px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#E5B53A]">
              Cấu hình danh mục &amp; định mức
            </p>
            <h2 id="item-form-title" className="text-lg font-bold mt-0.5">
              {editingItem ? `Chỉnh sửa: ${editingItem.name}` : 'Thêm món / vị bánh mới'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-[#FDF9EE]/90 hover:bg-white/15"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Tên món / vị bánh *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Mousse Chanh dây"
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Nhóm bánh
              </label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as ItemGroup)}
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
              >
                {Object.entries(ITEM_GROUP_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Đơn vị tính *
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="hộp / cái"
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Đơn giá bán tham chiếu (VNĐ)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Math.max(0, parseInt(e.target.value || '0', 10)))}
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-bold text-[#2E1416]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Chế độ lưu trữ tủ
              </label>
              <select
                value={storageMode}
                onChange={(e) => setStorageMode(e.target.value as StorageMode)}
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
              >
                <option value="dual">2 tủ (Trưng bày + Cấp đông)</option>
                <option value="display_only">Chỉ Tủ trưng bày (Tủ mát)</option>
                <option value="freezer_only">Chỉ Tủ cấp đông (Vỏ bánh)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F6EEDC] border border-[#E6D7BE]">
            {storageMode !== 'freezer_only' && (
              <div>
                <label className="block text-xs font-bold text-[#2E1416] mb-1">
                  Định mức Tủ trưng bày
                </label>
                <input
                  type="number"
                  min={0}
                  value={displayTarget}
                  onChange={(e) =>
                    setDisplayTarget(Math.max(0, parseInt(e.target.value || '0', 10)))
                  }
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-bold text-[#2E1416]"
                />
              </div>
            )}
            {storageMode !== 'display_only' && (
              <div>
                <label className="block text-xs font-bold text-[#2E1416] mb-1">
                  Định mức Tủ cấp đông
                </label>
                <input
                  type="number"
                  min={0}
                  value={freezerMin}
                  onChange={(e) =>
                    setFreezerMin(Math.max(0, parseInt(e.target.value || '0', 10)))
                  }
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-bold text-[#2E1416]"
                />
              </div>
            )}
            {storageMode === 'display_only' && (
              <div>
                <label className="block text-xs font-bold text-[#2E1416] mb-1">
                  Ngưỡng báo làm mới (&lt; X)
                </label>
                <input
                  type="number"
                  min={1}
                  value={reorderThreshold}
                  onChange={(e) => setReorderThreshold(e.target.value)}
                  placeholder="Để trống nếu báo ngay"
                  className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#2E1416] mb-1">
                Số lượng / 1 mẻ (tùy chọn)
              </label>
              <input
                type="number"
                min={1}
                value={batchSize}
                onChange={(e) => setBatchSize(e.target.value)}
                placeholder="VD: 5"
                className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm font-medium text-[#2E1416]"
              />
            </div>
          </div>

          {storageMode === 'display_only' && (
            <label className="flex items-start gap-2.5 cursor-pointer select-none rounded-xl bg-white border border-[#E6D7BE] p-3">
              <input
                type="checkbox"
                checked={trackFirstEmpty}
                onChange={(e) => setTrackFirstEmpty(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#801C28]"
              />
              <span className="text-xs text-[#2E1416] leading-relaxed">
                <strong>Ưu tiên bơm vị hết trước</strong> (như Bông lan trứng muối — vị nào bán về 0 trước sẽ tự xếp hạng #1 cho mẻ sau).
              </span>
            </label>
          )}

          <div>
            <label className="block text-xs font-bold text-[#2E1416] mb-1">
              Ghi chú định mức
            </label>
            <input
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú ngắn gọn cho Quầy & Bếp..."
              className="w-full min-h-[44px] rounded-xl bg-white border border-[#E6D7BE] px-3 text-sm text-[#2E1416]"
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
              className="flex-1 min-h-[48px] rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-sm font-bold text-[#2E1416]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] rounded-xl bg-[#801C28] text-sm font-bold text-[#FDF9EE] hover:bg-[#9A2332] shadow-sm"
            >
              {editingItem ? 'Lưu thay đổi' : 'Thêm vào kho'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
