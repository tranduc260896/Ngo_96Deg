import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { STORE_INFO } from '../data/store';
import type { OrderDraft, PageId } from '../types';
import { buildOrderSummaryText, formatVnd } from '../utils/format';

interface CartDrawerProps {
  onNavigate: (page: PageId) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    items,
    totalCount,
    totalPrice,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    showToast,
  } = useCart();

  const [draft, setDraft] = useState<OrderDraft>({
    customerName: '',
    phone: '',
    fulfillment: 'pickup',
    address: '',
    note: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof OrderDraft, string>>>({});
  const [copiedOrder, setCopiedOrder] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isCartOpen) return;
    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActive?.focus();
    };
  }, [isCartOpen, closeCart]);

  if (!isCartOpen) return null;

  const validateDraft = (): boolean => {
    const nextErrors: Partial<Record<keyof OrderDraft, string>> = {};
    if (draft.customerName.trim().length < 2) {
      nextErrors.customerName = 'Vui lòng nhập tên người nhận (tối thiểu 2 ký tự).';
    }
    const cleanPhone = draft.phone.replace(/[\s.-]/g, '');
    if (!/^0?\d{9,10}$/.test(cleanPhone)) {
      nextErrors.phone = 'Vui lòng nhập số điện thoại hợp lệ (9–11 chữ số).';
    }
    if (draft.fulfillment === 'delivery' && draft.address.trim().length < 6) {
      nextErrors.address = 'Vui lòng nhập địa chỉ giao bánh tại TP.HCM.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSendZalo = async () => {
    if (!validateDraft()) return;
    const text = buildOrderSummaryText(items, draft);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 3000);
    } catch {
      // Bỏ qua nếu clipboard bị hạn chế
    }
    showToast(`Đã sao chép đơn hàng — đang mở Zalo ${STORE_INFO.zaloPhone}...`);
    window.open(STORE_INFO.zaloUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSendMessenger = async () => {
    if (!validateDraft()) return;
    const text = buildOrderSummaryText(items, draft);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Bỏ qua nếu clipboard bị hạn chế
    }
    showToast('Đã sao chép nội dung đơn — đang mở Messenger Tiệm Bánh Ngõ...');
    window.open(STORE_INFO.messengerUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyOnly = async () => {
    if (!validateDraft()) return;
    const text = buildOrderSummaryText(items, draft);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrder(true);
      showToast('Đã sao chép đơn hàng! Bạn có thể dán vào Zalo hoặc Messenger.');
      window.setTimeout(() => setCopiedOrder(false), 3000);
    } catch {
      showToast('Trình duyệt không hỗ trợ sao chép tự động.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-[60] flex justify-end bg-[#2E1416]/65 backdrop-blur-xs"
      onClick={closeCart}
    >
      <div
        className="w-full max-w-md bg-[#FDF9EE] h-full flex flex-col shadow-2xl border-l border-[#E6D7BE]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#801C28] text-[#FDF9EE] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5B53A]" aria-hidden="true" />
            <div>
              <h3 id="cart-drawer-title" className="text-lg font-bold">
                Giỏ Bánh Của Bạn ({totalCount})
              </h3>
              <p className="text-xs text-[#FDF9EE]/80">{STORE_INFO.shortAddress}</p>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeCart}
            aria-label="Đóng giỏ hàng"
            className="w-11 h-11 rounded-full bg-[#FDF9EE]/15 hover:bg-[#FDF9EE]/25 text-[#FDF9EE] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#801C28]/10 text-[#801C28] flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" aria-hidden="true" />
            </div>
            <h4 className="text-xl font-bold text-[#2E1416] mt-4">
              Giỏ hàng đang trống
            </h4>
            <p className="text-sm text-[#6B4C4F] mt-2 max-w-xs">
              Chọn vài chiếc Donut vỏ ủ chậm 35K, bánh lạnh Tiramisu/Mousse hoặc Combo tiết kiệm để bắt đầu nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                closeCart();
                onNavigate('menu');
              }}
              className="mt-6 inline-flex items-center justify-center rounded-full bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] px-6 min-h-[44px] text-sm font-semibold transition-colors"
            >
              Xem Thực Đơn Ngay
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6B4C4F]">
                  Sản phẩm đã chọn
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-[#801C28] hover:underline"
                >
                  Xóa tất cả
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.key}
                  className="rounded-2xl bg-white border border-[#E6D7BE] p-3 flex gap-3 items-start"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F6EEDC]"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-16 h-16 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-[#801C28] flex items-center justify-center shrink-0"
                    >
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#2E1416] leading-snug">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Xóa ${item.name}`}
                        className="text-[#6B4C4F] hover:text-[#B91C1C] p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.variant && (
                      <p className="text-xs font-semibold text-[#801C28] mt-0.5">{item.variant}</p>
                    )}
                    {item.note && (
                      <p className="text-xs text-[#6B4C4F] mt-0.5 line-clamp-2">{item.note}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#801C28]">
                        {formatVnd(item.price * item.quantity)}
                      </span>
                      <div className="inline-flex items-center rounded-lg border border-[#E6D7BE] bg-[#FDF9EE]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, -1)}
                          aria-label={`Giảm số lượng ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#801C28] hover:bg-[#801C28]/10 rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-[#2E1416]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, 1)}
                          aria-label={`Tăng số lượng ${item.name}`}
                          className="w-8 h-8 flex items-center justify-center text-[#801C28] hover:bg-[#801C28]/10 rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-4 space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#801C28]">
                Thông tin nhận bánh
              </p>

              <div>
                <label htmlFor="order-name" className="block text-xs font-semibold text-[#2E1416] mb-1">
                  Họ &amp; tên *
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={draft.customerName}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, customerName: e.target.value }));
                    setErrors((err) => ({ ...err, customerName: undefined }));
                  }}
                  placeholder="Nguyễn Minh Anh"
                  className="w-full rounded-xl border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[42px] text-sm"
                />
                {errors.customerName && (
                  <p className="text-xs text-[#B91C1C] mt-1">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-phone" className="block text-xs font-semibold text-[#2E1416] mb-1">
                  Số điện thoại (Zalo) *
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => {
                    setDraft((d) => ({ ...d, phone: e.target.value }));
                    setErrors((err) => ({ ...err, phone: undefined }));
                  }}
                  placeholder="090x xxx xxx"
                  className="w-full rounded-xl border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[42px] text-sm"
                />
                {errors.phone && <p className="text-xs text-[#B91C1C] mt-1">{errors.phone}</p>}
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#2E1416] mb-1.5">
                  Hình thức nhận bánh
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, fulfillment: 'pickup' }))}
                    className={`rounded-xl min-h-[42px] text-xs font-bold border transition-colors ${
                      draft.fulfillment === 'pickup'
                        ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                        : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE]'
                    }`}
                  >
                    Ghé lấy tại tiệm
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, fulfillment: 'delivery' }))}
                    className={`rounded-xl min-h-[42px] text-xs font-bold border transition-colors ${
                      draft.fulfillment === 'delivery'
                        ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                        : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE]'
                    }`}
                  >
                    Giao tận nơi TP.HCM
                  </button>
                </div>
              </div>

              {draft.fulfillment === 'delivery' && (
                <div>
                  <label htmlFor="order-address" className="block text-xs font-semibold text-[#2E1416] mb-1">
                    Địa chỉ giao hàng *
                  </label>
                  <input
                    id="order-address"
                    type="text"
                    value={draft.address}
                    onChange={(e) => {
                      setDraft((d) => ({ ...d, address: e.target.value }));
                      setErrors((err) => ({ ...err, address: undefined }));
                    }}
                    placeholder="Số nhà, đường, phường, quận..."
                    className="w-full rounded-xl border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[42px] text-sm"
                  />
                  {errors.address && (
                    <p className="text-xs text-[#B91C1C] mt-1">{errors.address}</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="order-note" className="block text-xs font-semibold text-[#2E1416] mb-1">
                  Ghi chú giờ nhận / yêu cầu thêm
                </label>
                <input
                  id="order-note"
                  type="text"
                  maxLength={200}
                  value={draft.note}
                  onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
                  placeholder="VD: Lấy lúc 15h chiều nay..."
                  className="w-full rounded-xl border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[42px] text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {items.length > 0 && (
          <div className="border-t border-[#E6D7BE] bg-white p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#6B4C4F]">Tổng tạm tính</span>
              <span className="text-2xl font-extrabold text-[#801C28]">
                {formatVnd(totalPrice)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSendZalo}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0068FF] hover:bg-[#0057d6] text-white min-h-[46px] px-4 text-sm font-bold shadow-md transition-colors"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>Gửi đơn qua Zalo {STORE_INFO.zaloPhone}</span>
            </button>

            <button
              type="button"
              onClick={handleSendMessenger}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] min-h-[44px] px-4 text-sm font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E5B53A]" aria-hidden="true" />
              <span>Gửi đơn qua Facebook Messenger</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyOnly}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#801C28]/30 hover:border-[#801C28] text-[#801C28] min-h-[42px] px-3 text-xs font-bold transition-colors"
              >
                {copiedOrder ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedOrder ? 'Đã chép đơn' : 'Sao chép đơn'}</span>
              </button>
              <a
                href={STORE_INFO.hotlineHref}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6D7BE] hover:border-[#801C28] text-[#2E1416] min-h-[42px] px-3 text-xs font-bold transition-colors"
              >
                <Phone className="w-4 h-4 text-[#801C28]" aria-hidden="true" />
                <span>Gọi {STORE_INFO.hotline}</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
