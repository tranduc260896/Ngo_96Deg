import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import type { MenuItem } from '../types';
import { useCart } from '../context/CartContext';
import { formatVnd } from '../utils/format';

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export function ProductDetailModal({ item, onClose }: ProductDetailModalProps) {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!item) return;
    setQuantity(1);
    setNote('');

    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActive?.focus();
    };
  }, [item, onClose]);

  if (!item) return null;

  const isCombo = item.subCategory === 'Combo Tiết Kiệm';
  const notePlaceholder = isCombo
    ? 'VD: Chọn cà phê sữa / Donut Double Matcha + Trà dâu, ít đá...'
    : item.category === 'drinks'
      ? 'VD: Ít đá, ít ngọt, tách đá riêng...'
      : 'VD: Đóng hộp riêng, kèm nĩa giấy...';

  const handleAdd = () => {
    addToCart({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity,
      image: item.image,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2E1416]/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${item.image ? 'max-w-2xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FDF9EE] border border-[#E6D7BE] shadow-2xl animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết sản phẩm"
          className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/95 text-[#2E1416] hover:bg-[#801C28] hover:text-[#FDF9EE] shadow-md flex items-center justify-center transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className={item.image ? 'grid grid-cols-1 sm:grid-cols-12' : 'block'}>
          {item.image && (
            <div className="sm:col-span-5 bg-[#F6EEDC] flex items-center justify-center p-4">
              <img
                src={item.image}
                alt={item.name}
                className="w-full aspect-square object-cover rounded-2xl shadow-sm"
              />
            </div>
          )}

          <div className={`${item.image ? 'sm:col-span-7' : ''} p-6 sm:p-7 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full bg-[#801C28]/10 text-[#801C28] text-xs font-bold px-3 py-1">
                  {item.subCategory}
                </span>
                {item.badge && (
                  <span className="rounded-full bg-[#E5B53A] text-[#3B0D12] text-xs font-bold px-3 py-1">
                    {item.badge}
                  </span>
                )}
              </div>

              <h3
                id="product-modal-title"
                className="text-2xl font-bold text-[#2E1416] mt-3 pr-10"
              >
                {item.code ? `${item.code}. ` : ''}
                {item.name}
              </h3>

              <div className="mt-2 flex items-center gap-3">
                <span className="text-2xl font-extrabold text-[#801C28]">
                  {formatVnd(item.price)}
                </span>
                {item.savingsLabel && (
                  <span className="text-xs font-bold text-[#801C28] bg-[#E5B53A]/35 px-2.5 py-1 rounded-full">
                    {item.savingsLabel}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#6B4C4F] mt-3 leading-relaxed">{item.description}</p>

              {!item.image && (
                <div className="mt-4 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-[#6B4C4F]">
                  <UtensilsCrossed className="w-4 h-4 text-[#801C28] shrink-0" aria-hidden="true" />
                  <span>Hình chụp thực tế của món này sẽ được Tiệm Bánh Ngõ cập nhật sớm.</span>
                </div>
              )}

              {/* Ghi chú tùy chọn */}
              <div className="mt-5">
                <label
                  htmlFor="product-note-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[#2E1416] mb-1.5"
                >
                  Ghi chú cho tiệm (tùy chọn)
                </label>
                <textarea
                  id="product-note-input"
                  rows={2}
                  maxLength={160}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={notePlaceholder}
                  className="w-full rounded-xl bg-white border border-[#E6D7BE] focus:border-[#801C28] px-3.5 py-2.5 text-sm text-[#2E1416] placeholder:text-[#6B4C4F]/65 resize-none"
                />
              </div>
            </div>

            {/* Chọn số lượng & thêm vào giỏ */}
            <div className="mt-6 pt-4 border-t border-[#E6D7BE] flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center rounded-xl bg-white border border-[#E6D7BE]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="w-11 h-11 flex items-center justify-center text-[#801C28] hover:bg-[#801C28]/8 rounded-l-xl"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-sm text-[#2E1416]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Tăng số lượng"
                  className="w-11 h-11 flex items-center justify-center text-[#801C28] hover:bg-[#801C28]/8 rounded-r-xl"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] px-5 min-h-[46px] text-sm font-bold shadow-md transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>Thêm · {formatVnd(item.price * quantity)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
