import { useEffect, useState } from 'react';
import { Cake, MapPin, Menu, MessageSquare, Phone, ShoppingBag, X } from 'lucide-react';
import { STORE_INFO } from '../data/store';
import { useCart } from '../context/CartContext';
import type { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, anchor?: string) => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'menu', label: 'Thực đơn' },
  { id: 'combo', label: 'Món mới & Combo' },
  { id: 'cakes', label: 'Đặt bánh kem' },
  { id: 'stories', label: 'Chuyện Ngõ' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const { totalCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (page: PageId, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(page, anchor);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Thanh thông tin thương hiệu màu đỏ đô đậm kèm Zalo & Hotline */}
      <div className="bg-[#5A1019] text-[#FDF9EE] text-xs sm:text-[13px] border-b border-[#E5B53A]/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href={STORE_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#E5B53A] transition-colors min-w-0"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E5B53A] shrink-0" aria-hidden="true" />
              <span className="truncate">{STORE_INFO.shortAddress}</span>
            </a>
            <span className="hidden md:inline text-[#FDF9EE]/40 shrink-0">|</span>
            <span className="hidden md:inline text-[#FDF9EE]/90 whitespace-nowrap shrink-0">
              {STORE_INFO.hours} · Đối tác {STORE_INFO.partner}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={STORE_INFO.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 font-semibold text-[#FDF9EE] hover:text-[#E5B53A] whitespace-nowrap transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#E5B53A] shrink-0" aria-hidden="true" />
              <span>Zalo: {STORE_INFO.zaloPhone}</span>
            </a>
            <span className="hidden sm:inline text-[#FDF9EE]/30">|</span>
            <a
              href={STORE_INFO.hotlineHref}
              className="inline-flex items-center gap-1 font-semibold text-[#E5B53A] hover:underline whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{STORE_INFO.hotline}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Thanh điều hướng chính */}
      <nav
        aria-label="Điều hướng chính"
        className="bg-[#FDF9EE]/95 backdrop-blur-md border-b border-[#E6D7BE] shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
          {/* Logo chính thức của tiệm */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center shrink-0 rounded-lg py-1 focus-visible:outline-2"
            aria-label="Tiệm Bánh Ngõ by 96 Degrees - Về trang chủ"
          >
            <img
              src={STORE_INFO.logoRed}
              alt="Logo Tiệm Bánh Ngõ by 96 Degrees"
              className="h-9 sm:h-12 w-auto max-w-[126px] sm:max-w-[165px] object-contain"
              width={160}
              height={52}
            />
          </button>

          {/* Liên kết Desktop */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-1.5 min-w-0">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 px-3 xl:px-3.5 py-2 rounded-full text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#801C28] text-[#FDF9EE] shadow-xs'
                      : 'text-[#2E1416] hover:text-[#801C28] hover:bg-[#801C28]/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNavClick('home', 'cua-hang')}
              className="whitespace-nowrap shrink-0 px-3 xl:px-3.5 py-2 rounded-full text-sm font-semibold text-[#2E1416] hover:text-[#801C28] hover:bg-[#801C28]/8 transition-colors"
            >
              Cửa hàng
            </button>
          </div>

          {/* Hành động nhanh: Đặt bánh kem + Giỏ hàng + Menu Mobile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('cakes')}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] px-3 sm:px-4 min-h-[44px] text-xs sm:text-sm font-semibold shadow-sm hover:shadow-md transition-all"
            >
              <Cake className="w-4 h-4 text-[#E5B53A] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Đặt bánh kem</span>
              <span className="sm:hidden">Bánh kem</span>
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Mở giỏ hàng, hiện có ${totalCount} sản phẩm`}
              className="whitespace-nowrap shrink-0 relative inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#801C28]/25 bg-white hover:border-[#801C28] text-[#801C28] px-2.5 sm:px-3.5 min-h-[44px] min-w-[44px] shadow-xs transition-colors"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline text-sm font-semibold">Giỏ hàng</span>
              <span
                aria-live="polite"
                className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-[#801C28] text-[#FDF9EE] text-[11px] font-bold"
              >
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
              className="lg:hidden shrink-0 inline-flex items-center justify-center rounded-full border border-[#801C28]/25 bg-white text-[#801C28] w-11 h-11 hover:bg-[#801C28]/5 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Ngăn kéo menu Mobile */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E6D7BE] bg-[#FDF9EE] px-4 py-4 shadow-lg animate-fade-up">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#801C28] text-[#FDF9EE]'
                        : 'text-[#2E1416] hover:bg-[#801C28]/8 hover:text-[#801C28]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNavClick('home', 'cua-hang')}
                className="w-full text-left px-4 py-3 rounded-xl text-base font-semibold text-[#2E1416] hover:bg-[#801C28]/8 hover:text-[#801C28] transition-colors"
              >
                Cửa hàng &amp; Bản đồ
              </button>

              <div className="mt-3 pt-3 border-t border-[#E6D7BE] grid grid-cols-1 gap-2">
                <a
                  href={STORE_INFO.zaloUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-[#0068FF] text-white text-sm font-semibold text-center"
                >
                  Nhắn Zalo · {STORE_INFO.zaloPhone}
                </a>
                <a
                  href={STORE_INFO.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl border border-[#801C28]/25 text-[#2E1416] text-sm font-medium text-center"
                >
                  Fanpage Facebook Tiệm Bánh Ngõ
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
