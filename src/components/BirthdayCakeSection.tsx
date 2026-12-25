import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cake,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  MapPin,
  Search,
  Send,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { BIRTHDAY_CAKES, CAKE_LINES } from '../data/cakes';
import { STORE_INFO } from '../data/store';
import { useCart } from '../context/CartContext';
import type { BirthdayCake, CakeLineId } from '../types';
import {
  buildBirthdayCakeOrderText,
  buildTransferContent,
  buildVietQRUrl,
  formatVnd,
  getSuggestedPreOrderDate,
  getUpcomingWeekendDate,
} from '../utils/format';

const TIME_SLOTS = [
  '09:00 – 11:00 (Sáng)',
  '11:00 – 14:00 (Trưa)',
  '14:00 – 17:00 (Chiều)',
  '17:00 – 20:00 (Tối)',
];

const ACCESSORIES_LIST = ['Nến sinh nhật', 'Dao & dĩa giấy', 'Thiệp chúc mừng'];

const RECENT_CAKE_ORDER_KEY = 'tiembanhngo_recent_cake_order_v1';

export function BirthdayCakeSection() {
  const { showToast } = useCart();

  // Bước 1: Chọn mẫu & kích thước
  const [activeLine, setActiveLine] = useState<CakeLineId>('all');
  const [selectedCakeId, setSelectedCakeId] = useState<string>(BIRTHDAY_CAKES[0].id);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState<number>(0);
  const [zoomCake, setZoomCake] = useState<BirthdayCake | null>(null);
  const [message, setMessage] = useState('');
  const [styleNote, setStyleNote] = useState('');
  const [accessories, setAccessories] = useState<string[]>([
    'Nến sinh nhật',
    'Dao & dĩa giấy',
  ]);
  const [samplePhotoName, setSamplePhotoName] = useState('');

  // Bước 2: Thời gian & Thông tin nhận bánh
  const minDate = useMemo(() => getSuggestedPreOrderDate(2), []);
  const [pickupDate, setPickupDate] = useState<string>(() => getSuggestedPreOrderDate(2));
  const [pickupSlot, setPickupSlot] = useState<string>(TIME_SLOTS[2]);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  // Bước 3: Đặt cọc & Xác nhận
  const [receiptName, setReceiptName] = useState('');
  const [depositConfirmed, setDepositConfirmed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

  const zoomCloseBtnRef = useRef<HTMLButtonElement>(null);

  const counts = useMemo(() => {
    const map: Record<CakeLineId, number> = {
      all: BIRTHDAY_CAKES.length,
      tiramisu: 0,
      'flan-gato': 0,
      bltm: 0,
    };
    BIRTHDAY_CAKES.forEach((c) => {
      map[c.line] += 1;
    });
    return map;
  }, []);

  const visibleCakes = useMemo(() => {
    if (activeLine === 'all') return BIRTHDAY_CAKES;
    return BIRTHDAY_CAKES.filter((c) => c.line === activeLine);
  }, [activeLine]);

  const selectedCake = useMemo(
    () => BIRTHDAY_CAKES.find((c) => c.id === selectedCakeId) ?? BIRTHDAY_CAKES[0],
    [selectedCakeId]
  );

  const activeSize = selectedCake.sizes[selectedSizeIdx] ?? selectedCake.sizes[0];
  const remainingAmount = Math.max(0, activeSize.price - STORE_INFO.depositValue);
  const transferContent = buildTransferContent(selectedCake.code, pickupDate);
  const vietQrUrl = buildVietQRUrl(selectedCake.code, pickupDate);

  useEffect(() => {
    if (!zoomCake) return;
    const prevActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    zoomCloseBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomCake(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevActive?.focus();
    };
  }, [zoomCake]);

  const handleSelectCake = (cake: BirthdayCake) => {
    setSelectedCakeId(cake.id);
    setSelectedSizeIdx(0);
    setSubmittedSummary(null);
  };

  const toggleAccessory = (item: string) => {
    setAccessories((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleCopy = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`Đã sao chép ${label}`);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      showToast('Không thể sao chép tự động, vui lòng chép thủ công.');
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!pickupDate || pickupDate < minDate) {
      nextErrors.pickupDate = 'Vui lòng chọn ngày nhận bánh trước ít nhất 2 ngày.';
    }
    if (customerName.trim().length < 2) {
      nextErrors.customerName = 'Vui lòng nhập họ và tên người đặt.';
    }
    const cleanPhone = customerPhone.replace(/[\s.-]/g, '');
    if (!/^0?\d{9,10}$/.test(cleanPhone)) {
      nextErrors.customerPhone = 'Vui lòng nhập số điện thoại / Zalo hợp lệ (9–11 số).';
    }
    if (fulfillment === 'delivery' && deliveryAddress.trim().length < 6) {
      nextErrors.deliveryAddress = 'Vui lòng nhập đầy đủ địa chỉ giao bánh tại TP.HCM.';
    }
    if (!depositConfirmed) {
      nextErrors.depositConfirmed =
        'Vui lòng xác nhận quy định đặt trước 2–3 ngày và đặt cọc 100.000đ.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Vui lòng kiểm tra lại các thông tin bắt buộc còn thiếu.');
      return;
    }

    const summaryText = buildBirthdayCakeOrderText({
      cake: selectedCake,
      size: activeSize,
      message,
      styleNote,
      accessories,
      hasSamplePhoto: Boolean(samplePhotoName),
      pickupDate,
      pickupSlot,
      fulfillment,
      deliveryAddress,
      customerName,
      customerPhone,
      hasReceipt: Boolean(receiptName),
    });

    try {
      window.localStorage.setItem(
        RECENT_CAKE_ORDER_KEY,
        JSON.stringify({ createdAt: new Date().toISOString(), summaryText })
      );
    } catch {
      // Bỏ qua nếu bị chặn localStorage
    }

    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      // Bỏ qua nếu clipboard không khả dụng
    }

    setSubmittedSummary(summaryText);
    showToast('Đã tạo & sao chép đơn bánh kem! Bấm mở Zalo 0989 219 220 để gửi đơn.');
  };

  return (
    <section
      id="banh-kem-qr"
      className="py-16 sm:py-24 bg-[#F6EEDC] border-y border-[#E6D7BE] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Tiêu đề khu vực đặt bánh sinh nhật trực tiếp trên website */}
        <div className="rounded-3xl brand-pattern text-[#FDF9EE] p-6 sm:p-8 lg:p-10 shadow-xl">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5B53A] text-[#3B0D12] px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
              <Cake className="w-4 h-4" aria-hidden="true" />
              <span>Đặt Bánh Kem Sinh Nhật · Làm Tươi Theo Đơn</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold leading-tight text-[#FDF9EE]">
              Chọn Mẫu &amp; Đặt Bánh Sinh Nhật Trực Tiếp Ngay Tại Website
            </h2>
            <p className="text-sm sm:text-base text-[#FDF9EE]/85 leading-relaxed">
              Chọn mẫu từ 26 thiết kế thực tế của Ngõ, xem giá theo size, chuyển cọc 100.000đ qua VietQR
              và gửi đơn xác nhận trực tiếp qua Zalo <strong>{STORE_INFO.zaloPhone}</strong>.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF9EE] text-[#801C28] px-3.5 py-1.5 text-xs font-bold">
                <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                {STORE_INFO.preOrderLeadTime} · Không có sẵn
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5B53A] text-[#3B0D12] px-3.5 py-1.5 text-xs font-bold">
                <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                {STORE_INFO.depositAmount}
              </span>
            </div>
          </div>
        </div>

        {/* FORM ĐẶT BÁNH 3 BƯỚC ĐỒNG BỘ HOÀN TOÀN VỚI LINK QR */}
        <form id="cake-order-form" onSubmit={handleSubmitOrder} className="mt-8 space-y-6">
          {/* ================= BƯỚC 1: CHỌN MẪU & KÍCH THƯỚC ================= */}
          <div className="rounded-3xl bg-white border border-[#E6D7BE] p-5 sm:p-7 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E6D7BE]">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#801C28] text-[#FDF9EE] text-sm font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#2E1416]">
                    Chọn mẫu bánh từ Menu Ngõ
                  </h3>
                  <p className="text-xs text-[#6B4C4F]">
                    Toàn bộ 26 mẫu bánh thật tách nền gọn đẹp · Bấm kính lúp để phóng to mẫu
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#801C28] bg-[#801C28]/8 px-3 py-1 rounded-full self-start sm:self-auto">
                Đang chọn: {selectedCake.code}
              </span>
            </div>

            {/* Chip lọc 3 dòng bánh kem */}
            <div
              role="tablist"
              aria-label="Phân dòng bánh kem đặt trước"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {CAKE_LINES.map((line) => {
                const isActive = line.id === activeLine;
                return (
                  <button
                    key={line.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveLine(line.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 min-h-[40px] text-xs sm:text-sm font-semibold transition-all border ${
                      isActive
                        ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28] shadow-xs'
                        : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE] hover:border-[#801C28]/50'
                    }`}
                  >
                    <span>
                      {line.label} ({counts[line.id]})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Lưới 26 mẫu ảnh cắt tròn sạch đẹp như trang đặt bánh QR */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-[520px] overflow-y-auto pr-1">
              {visibleCakes.map((cake) => {
                const isSelected = cake.id === selectedCake.id;
                const minPrice = Math.min(...cake.sizes.map((s) => s.price));
                return (
                  <div
                    key={cake.id}
                    className={`group relative rounded-2xl border overflow-hidden bg-white transition-all flex flex-col ${
                      isSelected
                        ? 'border-[#801C28] ring-2 ring-[#801C28] shadow-md'
                        : 'border-[#E6D7BE] hover:border-[#801C28]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCake(cake)}
                      className="text-left flex-1 flex flex-col"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-white p-2">
                        <img
                          src={cake.image}
                          alt={`${cake.code} - ${cake.name}`}
                          loading="lazy"
                          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
                          width={320}
                          height={320}
                        />
                        <span className="absolute top-2 left-2 rounded-full bg-[#5A1019]/90 text-[#E5B53A] text-[10px] font-bold px-2 py-0.5">
                          {cake.code}
                        </span>
                        {isSelected && (
                          <span
                            aria-label="Đang chọn"
                            className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#801C28] text-white flex items-center justify-center shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                      <div className="px-2.5 pb-2.5 pt-1">
                        <p className="text-xs font-bold text-[#2E1416] truncate">{cake.name}</p>
                        <p className="text-[11px] font-semibold text-[#801C28] mt-0.5">
                          Từ {formatVnd(minPrice)}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomCake(cake)}
                      aria-label={`Xem rõ mẫu ${cake.code} ${cake.name}`}
                      className="absolute right-2 bottom-14 w-8 h-8 rounded-full bg-white/95 border border-[#E6D7BE] text-[#801C28] hover:bg-[#801C28] hover:text-white flex items-center justify-center shadow-xs transition-colors"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Banner mẫu bánh đang chọn */}
            <div className="rounded-2xl bg-[#FDF9EE] border border-[#E6D7BE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCake.image}
                  alt={selectedCake.name}
                  className="w-20 h-20 rounded-2xl object-contain bg-white border border-[#E6D7BE] p-1 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-md bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-2 py-0.5">
                      {selectedCake.code}
                    </span>
                    <h4 className="text-base font-bold text-[#2E1416]">{selectedCake.name}</h4>
                  </div>
                  <p className="text-xs text-[#6B4C4F] mt-1">
                    {selectedCake.ingredients.join(' · ')}
                  </p>
                  <span className="mt-1.5 inline-block rounded-full bg-[#E5B53A]/30 text-[#3B0D12] text-[11px] font-semibold px-2.5 py-0.5">
                    {selectedCake.leadTimeNote}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setZoomCake(selectedCake)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#801C28]/25 hover:border-[#801C28] text-[#801C28] px-4 min-h-[40px] text-xs font-semibold shrink-0 transition-colors"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xem rõ mẫu</span>
              </button>
            </div>

            {/* Chọn kích thước & Bảng tính tiền cọc */}
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2E1416] mb-2.5">
                  Kích thước &amp; giá *
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedCake.sizes.map((opt, idx) => {
                    const active = idx === selectedSizeIdx;
                    return (
                      <button
                        key={opt.size}
                        type="button"
                        onClick={() => setSelectedSizeIdx(idx)}
                        className={`rounded-2xl p-3.5 text-left border transition-all ${
                          active
                            ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28] shadow-sm'
                            : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE] hover:border-[#801C28]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm">{opt.size}</span>
                          <span
                            className={`text-xs ${
                              active ? 'text-[#FDF9EE]/80' : 'text-[#6B4C4F]'
                            }`}
                          >
                            {opt.servings}
                          </span>
                        </div>
                        <p
                          className={`font-bold text-base mt-1 ${
                            active ? 'text-[#E5B53A]' : 'text-[#801C28]'
                          }`}
                        >
                          {formatVnd(opt.price)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bảng tóm tắt Giá - Cọc - Còn lại */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-[#FDF9EE] border border-[#E6D7BE] p-4">
                <div>
                  <p className="text-xs text-[#6B4C4F]">Giá mẫu đã chọn</p>
                  <p className="text-lg font-bold text-[#2E1416] mt-0.5">
                    {formatVnd(activeSize.price)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B4C4F]">Đặt cọc trước</p>
                  <p className="text-lg font-bold text-[#801C28] mt-0.5">
                    {formatVnd(STORE_INFO.depositValue)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#6B4C4F]">Còn lại khi nhận</p>
                  <p className="text-lg font-bold text-[#2E1416] mt-0.5">
                    {formatVnd(remainingAmount)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#6B4C4F]">
                * Đơn giá chưa bao gồm phí giao hàng (nếu giao tận nơi, phí ship tính theo ứng dụng Grab, Ahamove, Lalamove...).
              </p>
            </div>

            {/* Lời chúc, Ghi chú, Phụ kiện & Ảnh mẫu riêng */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="cake-message" className="text-xs font-bold text-[#2E1416]">
                    Lời chúc viết lên bánh
                  </label>
                  <span className="text-[11px] font-medium text-[#6B4C4F]">
                    {message.length}/60
                  </span>
                </div>
                <input
                  id="cake-message"
                  type="text"
                  maxLength={60}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="VD: Happy Birthday Em Bé..."
                  className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                />
              </div>

              <div>
                <label htmlFor="cake-style-note" className="block text-xs font-bold text-[#2E1416] mb-1.5">
                  Ghi chú thêm (ít ngọt, không rhum, đổi màu chữ...)
                </label>
                <input
                  id="cake-style-note"
                  type="text"
                  maxLength={140}
                  value={styleNote}
                  onChange={(e) => setStyleNote(e.target.value)}
                  placeholder="VD: Không dùng rượu rhum cho bé ăn cùng..."
                  className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-[#2E1416] mb-2">Phụ kiện đi kèm</p>
                <div className="flex flex-wrap gap-2">
                  {ACCESSORIES_LIST.map((acc) => {
                    const checked = accessories.includes(acc);
                    return (
                      <label
                        key={acc}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#801C28]/10 border-[#801C28] text-[#801C28]'
                            : 'bg-[#FDF9EE] border-[#E6D7BE] text-[#2E1416]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAccessory(acc)}
                          className="accent-[#801C28] w-4 h-4"
                        />
                        <span>{acc}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sample-photo-input"
                  className="block text-xs font-bold text-[#2E1416] mb-2"
                >
                  Gửi ảnh mẫu riêng (nếu muốn tùy biến thêm)
                </label>
                <label
                  htmlFor="sample-photo-input"
                  className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#801C28]/40 bg-[#FDF9EE] hover:bg-[#F6EEDC] px-3.5 min-h-[44px] text-xs font-medium text-[#6B4C4F] cursor-pointer transition-colors"
                >
                  <ImagePlus className="w-4 h-4 text-[#801C28] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {samplePhotoName || 'Chọn ảnh tham khảo (không bắt buộc)'}
                  </span>
                </label>
                <input
                  id="sample-photo-input"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => setSamplePhotoName(e.target.files?.[0]?.name || '')}
                />
              </div>
            </div>
          </div>

          {/* ================= BƯỚC 2 & BƯỚC 3 SONG SONG TRÊN DESKTOP ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* BƯỚC 2: THỜI GIAN & THÔNG TIN NHẬN BÁNH */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6D7BE] p-5 sm:p-7 shadow-sm space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#E6D7BE]">
                <span className="w-8 h-8 rounded-full bg-[#801C28] text-[#FDF9EE] text-sm font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#2E1416]">
                    Thời gian &amp; Thông tin nhận bánh
                  </h3>
                  <p className="text-xs text-[#6B4C4F]">
                    Tiệm cần ít nhất 2 ngày để làm cốt bánh tươi mới
                  </p>
                </div>
              </div>

              {/* Ngày nhận + 3 nút chọn nhanh */}
              <div>
                <label htmlFor="cake-pickup-date" className="block text-xs font-bold text-[#2E1416] mb-1.5">
                  Ngày nhận bánh *
                </label>
                <input
                  id="cake-pickup-date"
                  type="date"
                  min={minDate}
                  value={pickupDate}
                  onChange={(e) => {
                    setPickupDate(e.target.value);
                    setErrors((prev) => ({ ...prev, pickupDate: '' }));
                  }}
                  className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setPickupDate(getSuggestedPreOrderDate(2))}
                    className="rounded-full bg-[#F6EEDC] hover:bg-[#801C28] hover:text-[#FDF9EE] text-[#2E1416] px-3 py-1 text-xs font-medium transition-colors"
                  >
                    Sớm nhất (+2 ngày)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickupDate(getSuggestedPreOrderDate(3))}
                    className="rounded-full bg-[#F6EEDC] hover:bg-[#801C28] hover:text-[#FDF9EE] text-[#2E1416] px-3 py-1 text-xs font-medium transition-colors"
                  >
                    +3 ngày
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickupDate(getUpcomingWeekendDate(2))}
                    className="rounded-full bg-[#F6EEDC] hover:bg-[#801C28] hover:text-[#FDF9EE] text-[#2E1416] px-3 py-1 text-xs font-medium transition-colors"
                  >
                    Cuối tuần này
                  </button>
                </div>
                {errors.pickupDate && (
                  <p className="text-xs text-[#B91C1C] mt-1">{errors.pickupDate}</p>
                )}
              </div>

              {/* Khung giờ nhận */}
              <div>
                <label htmlFor="cake-pickup-slot" className="block text-xs font-bold text-[#2E1416] mb-1.5">
                  Khung giờ nhận bánh *
                </label>
                <select
                  id="cake-pickup-slot"
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hình thức nhận bánh */}
              <div>
                <p className="text-xs font-bold text-[#2E1416] mb-1.5">Hình thức nhận bánh *</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl min-h-[44px] px-3 text-xs sm:text-sm font-semibold border transition-colors ${
                      fulfillment === 'pickup'
                        ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                        : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE]'
                    }`}
                  >
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tự đến lấy tại tiệm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillment('delivery')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl min-h-[44px] px-3 text-xs sm:text-sm font-semibold border transition-colors ${
                      fulfillment === 'delivery'
                        ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                        : 'bg-[#FDF9EE] text-[#2E1416] border-[#E6D7BE]'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Giao tận nơi</span>
                  </button>
                </div>

                {fulfillment === 'pickup' ? (
                  <p className="mt-2 rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3.5 py-2.5 text-xs text-[#6B4C4F]">
                    Nhận tại: <strong className="text-[#2E1416]">{STORE_INFO.address}</strong>
                  </p>
                ) : (
                  <div className="mt-2.5">
                    <label htmlFor="cake-delivery-address" className="sr-only">
                      Địa chỉ giao hàng
                    </label>
                    <input
                      id="cake-delivery-address"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        setErrors((prev) => ({ ...prev, deliveryAddress: '' }));
                      }}
                      placeholder="Số nhà, tên đường, phường, quận..."
                      className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                    />
                    {errors.deliveryAddress && (
                      <p className="text-xs text-[#B91C1C] mt-1">{errors.deliveryAddress}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Họ tên & SĐT Zalo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="cake-customer-name" className="block text-xs font-bold text-[#2E1416] mb-1.5">
                    Họ và tên *
                  </label>
                  <input
                    id="cake-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setErrors((prev) => ({ ...prev, customerName: '' }));
                    }}
                    placeholder="Nguyễn Minh Anh"
                    className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                  />
                  {errors.customerName && (
                    <p className="text-xs text-[#B91C1C] mt-1">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cake-customer-phone" className="block text-xs font-bold text-[#2E1416] mb-1.5">
                    Số điện thoại / Zalo *
                  </label>
                  <input
                    id="cake-customer-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, customerPhone: '' }));
                    }}
                    placeholder="090x xxx xxx"
                    className="w-full rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] focus:border-[#801C28] px-3.5 min-h-[44px] text-sm"
                  />
                  {errors.customerPhone && (
                    <p className="text-xs text-[#B91C1C] mt-1">{errors.customerPhone}</p>
                  )}
                </div>
              </div>
            </div>

            {/* BƯỚC 3: ĐẶT CỌC VIETQR & GỬI ĐƠN QUA ZALO */}
            <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E6D7BE] p-5 sm:p-7 shadow-sm flex flex-col justify-between space-y-5">
              <div className="space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-[#E6D7BE]">
                  <span className="w-8 h-8 rounded-full bg-[#801C28] text-[#FDF9EE] text-sm font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-[#2E1416]">
                      Đặt cọc 100.000đ giữ lịch làm bánh
                    </h3>
                    <p className="text-xs text-[#6B4C4F]">
                      Quét VietQR tự động điền sẵn số tiền &amp; nội dung chuyển khoản
                    </p>
                  </div>
                </div>

                {/* Khối VietQR + Thông tin tài khoản ngân hàng */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-2xl bg-[#FDF9EE] border border-[#E6D7BE] p-4">
                  <div className="sm:col-span-5 flex justify-center">
                    <div className="rounded-2xl bg-white p-2 border border-[#E6D7BE] shadow-xs w-[174px] aspect-[158/187] flex items-center justify-center">
                      <img
                        src={vietQrUrl}
                        alt={`Mã VietQR chuyển cọc 100.000đ ${transferContent}`}
                        loading="lazy"
                        width={158}
                        height={187}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-7 space-y-2.5 text-xs">
                    <div>
                      <p className="text-[#6B4C4F]">Ngân hàng</p>
                      <p className="font-bold text-[#2E1416] text-sm">{STORE_INFO.bankName} ({STORE_INFO.bankCode})</p>
                    </div>
                    <div>
                      <p className="text-[#6B4C4F]">Chủ tài khoản</p>
                      <p className="font-bold text-[#2E1416]">{STORE_INFO.bankAccountName}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#E6D7BE] px-3 py-2">
                      <div>
                        <p className="text-[11px] text-[#6B4C4F]">Số tài khoản</p>
                        <p className="font-bold text-sm text-[#801C28]">{STORE_INFO.bankAccount}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('acc', STORE_INFO.bankAccount, 'số tài khoản')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#801C28]/10 hover:bg-[#801C28] text-[#801C28] hover:text-white px-2.5 py-1.5 text-xs font-semibold transition-colors"
                      >
                        {copiedKey === 'acc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Chép</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#E6D7BE] px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6B4C4F]">Nội dung chuyển khoản</p>
                        <p className="font-bold text-sm text-[#801C28] truncate">{transferContent}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy('info', transferContent, 'nội dung chuyển khoản')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#801C28]/10 hover:bg-[#801C28] text-[#801C28] hover:text-white px-2.5 py-1.5 text-xs font-semibold shrink-0 transition-colors"
                      >
                        {copiedKey === 'info' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Chép</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Biên lai cọc (tùy chọn) */}
                <div>
                  <label
                    htmlFor="receipt-input"
                    className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#801C28]/35 bg-[#FDF9EE] hover:bg-[#F6EEDC] px-3.5 min-h-[42px] text-xs font-medium text-[#6B4C4F] cursor-pointer transition-colors"
                  >
                    <ImagePlus className="w-4 h-4 text-[#801C28] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {receiptName || 'Đính kèm ảnh chụp biên lai cọc (hoặc gửi trực tiếp qua Zalo)'}
                    </span>
                  </label>
                  <input
                    id="receipt-input"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setReceiptName(e.target.files?.[0]?.name || '')}
                  />
                </div>

                {/* Checkbox xác nhận */}
                <div>
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#2E1416] leading-relaxed">
                    <input
                      id="deposit-confirmed"
                      type="checkbox"
                      checked={depositConfirmed}
                      onChange={(e) => {
                        setDepositConfirmed(e.target.checked);
                        setErrors((prev) => ({ ...prev, depositConfirmed: '' }));
                      }}
                      className="accent-[#801C28] w-4 h-4 mt-0.5 shrink-0"
                    />
                    <span>
                      Tôi đã đọc quy định <strong>đặt trước 2–3 ngày</strong> và đồng ý / đã đặt cọc{' '}
                      <strong>100.000 VNĐ</strong> để Tiệm Bánh Ngõ giữ lịch làm bánh.
                    </span>
                  </label>
                  {errors.depositConfirmed && (
                    <p className="text-xs text-[#B91C1C] mt-1">{errors.depositConfirmed}</p>
                  )}
                </div>
              </div>

              {/* Nút Submit chính */}
              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] min-h-[50px] px-5 text-sm sm:text-base font-bold shadow-md transition-colors"
                >
                  <Send className="w-4 h-4 text-[#E5B53A]" aria-hidden="true" />
                  <span>Xác Nhận &amp; Gửi Đơn Qua Zalo (Cọc 100.000đ)</span>
                </button>

                {submittedSummary && (
                  <div className="rounded-2xl bg-[#FDF9EE] border-2 border-[#801C28] p-4 space-y-3 animate-fade-up">
                    <p className="text-xs font-bold text-[#801C28]">
                      Đơn bánh kem của bạn đã sẵn sàng &amp; đã được sao chép!
                    </p>
                    <pre className="text-[11px] text-[#2E1416] bg-white rounded-xl p-3 border border-[#E6D7BE] whitespace-pre-wrap font-sans max-h-40 overflow-y-auto">
                      {submittedSummary}
                    </pre>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <a
                        href={STORE_INFO.zaloUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0068FF] hover:bg-[#0057d6] text-white min-h-[42px] px-3 text-xs font-bold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Mở Zalo {STORE_INFO.zaloPhone} dán đơn</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy('summary', submittedSummary, 'nội dung đơn bánh')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#801C28]/30 text-[#801C28] min-h-[42px] px-3 text-xs font-bold transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Chép lại đơn hàng</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Modal phóng to xem rõ mẫu bánh kem */}
      {zoomCake && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zoom-cake-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2E1416]/75 backdrop-blur-xs"
          onClick={() => setZoomCake(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-[#FDF9EE] border border-[#E6D7BE] shadow-2xl overflow-hidden animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={zoomCloseBtnRef}
              type="button"
              onClick={() => setZoomCake(null)}
              aria-label="Đóng xem mẫu bánh"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white text-[#2E1416] hover:bg-[#801C28] hover:text-white shadow-md flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-white p-5">
              <img
                src={zoomCake.image}
                alt={zoomCake.name}
                className="w-full aspect-square object-contain"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-2.5 py-0.5">
                  {zoomCake.code}
                </span>
                <span className="text-xs font-semibold text-[#801C28]">{zoomCake.lineLabel}</span>
              </div>
              <h4 id="zoom-cake-title" className="text-lg font-bold text-[#2E1416]">
                {zoomCake.name}
              </h4>
              <p className="text-xs text-[#6B4C4F]">{zoomCake.ingredients.join(' · ')}</p>
              <div className="flex flex-wrap gap-2">
                {zoomCake.sizes.map((s) => (
                  <span
                    key={s.size}
                    className="rounded-lg bg-white border border-[#E6D7BE] px-2.5 py-1 text-xs font-semibold text-[#2E1416]"
                  >
                    {s.size}: <strong className="text-[#801C28]">{formatVnd(s.price)}</strong>
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  handleSelectCake(zoomCake);
                  setZoomCake(null);
                }}
                className="w-full rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] min-h-[44px] text-sm font-bold transition-colors"
              >
                Chọn mẫu bánh này
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
