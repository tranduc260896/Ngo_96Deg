import { ArrowRight, Cake, Coffee, MapPin, MessageSquare, Sparkles } from 'lucide-react';
import { STORE_INFO } from '../data/store';
import type { PageId } from '../types';

interface HeroSectionProps {
  onNavigate: (page: PageId, anchor?: string) => void;
}

const HERO_GALLERY = [
  {
    src: '/assets/donuts/red-velvet.webp',
    name: 'Red Velvet',
    price: '35K',
  },
  {
    src: '/assets/donuts/double-matcha.webp',
    name: 'Double Matcha',
    price: '35K',
  },
  {
    src: '/assets/donuts/double-chocolate.webp',
    name: 'Double Chocolate',
    price: '35K',
  },
  {
    src: '/assets/donuts/dau-tay.webp',
    name: 'Dâu Tây Kem Phô Mai',
    price: '35K',
  },
];

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section
      id="trang-chu"
      className="relative overflow-hidden brand-pattern text-[#FDF9EE] scroll-mt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full border border-[#E5B53A]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full border border-[#FDF9EE]/10"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Cột nội dung thương hiệu — Chủ đạo Donut & Bánh lạnh hằng ngày */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#5A1019]/80 border border-[#E5B53A]/40 px-4 py-1.5 text-xs sm:text-sm font-medium text-[#E5B53A]">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{STORE_INFO.tagline} · Phú Nhuận, TP. HCM</span>
            </div>

            <div className="pt-1">
              <img
                src={STORE_INFO.logoCream}
                alt="Tiệm bánh Ngõ by 96 Degrees"
                className="h-16 sm:h-20 w-auto object-contain drop-shadow-sm"
                width={260}
                height={84}
              />
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.15] tracking-tight text-[#FDF9EE]">
              Donut Ủ Chậm, Bánh Lạnh Tươi &amp; Cà Phê Ấm Lòng Giữa Phú Nhuận
            </h1>

            <p className="text-base sm:text-lg text-[#FDF9EE]/90 leading-relaxed max-w-xl">
              Chủ đạo với <strong>16 vị Donut vỏ bánh ủ chậm kiểu Đài Loan</strong> mềm như bông và dẻo nhẹ,
              cùng tủ bánh lạnh <strong>Tiramisu mascarpone Ý</strong>, <strong>Mousse trái cây</strong>,{' '}
              <strong>Bông lan trứng muối</strong>, <strong>Flan Gato</strong> và đồ uống từ đối tác{' '}
              <span className="text-[#E5B53A] font-semibold">{STORE_INFO.partner}</span>.
            </p>

            {/* 2 nút hành động mở trang riêng */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E5B53A] hover:bg-[#f0c54f] text-[#3B0D12] px-6 min-h-[48px] text-sm sm:text-base font-bold shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Khám phá Thực đơn</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('cakes')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FDF9EE] hover:bg-white text-[#801C28] px-6 min-h-[48px] text-sm sm:text-base font-bold shadow-lg transition-all hover:-translate-y-0.5"
              >
                <Cake className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Đặt Bánh Sinh Nhật</span>
              </button>
            </div>

            {/* Chỉ số nhanh */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#FDF9EE]/15 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#E5B53A]">16</p>
                <p className="text-xs sm:text-sm text-[#FDF9EE]/85 mt-0.5">Vị Donut ủ chậm</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#E5B53A]">16+</p>
                <p className="text-xs sm:text-sm text-[#FDF9EE]/85 mt-0.5">Bánh lạnh &amp; nướng</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#E5B53A]">26</p>
                <p className="text-xs sm:text-sm text-[#FDF9EE]/85 mt-0.5">Mẫu bánh kem đặt trước</p>
              </div>
            </div>
          </div>

          {/* Cột hình ảnh Donut thật + Thẻ liên hệ Zalo nhanh */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {HERO_GALLERY.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className={`group text-left relative overflow-hidden rounded-3xl bg-[#FDF9EE] p-2 shadow-xl transition-transform duration-300 hover:-translate-y-1 ${
                    idx % 2 === 1 ? 'sm:translate-y-5' : ''
                  }`}
                >
                  <div className="aspect-square overflow-hidden rounded-2xl bg-[#F6EEDC]">
                    <img
                      src={item.src}
                      alt={`Donut ${item.name} tại Tiệm Bánh Ngõ`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      width={400}
                      height={400}
                    />
                  </div>
                  <div className="mt-2 px-2 pb-1 flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-semibold text-[#2E1416] truncate">
                      {item.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-2.5 py-0.5">
                      {item.price}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-6 sm:mt-10 rounded-2xl bg-[#FDF9EE] text-[#2E1416] p-4 shadow-2xl border border-[#E5B53A]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#0068FF]/10 text-[#0068FF] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#801C28]">
                    Đặt bánh nhanh qua Zalo: {STORE_INFO.zaloPhone}
                  </p>
                  <p className="text-xs text-[#6B4C4F] mt-0.5">
                    Donut &amp; bánh lạnh có sẵn mỗi ngày · Bánh sinh nhật đặt trước 2–3 ngày
                  </p>
                </div>
              </div>
              <a
                href={STORE_INFO.zaloUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0068FF] hover:bg-[#0057d6] text-white px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors shrink-0"
              >
                <span>Nhắn Zalo ngay</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#FDF9EE]/15 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-[#FDF9EE]/85">
          <div className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#E5B53A]" aria-hidden="true" />
            <span>{STORE_INFO.address}</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <Coffee className="w-4 h-4 text-[#E5B53A]" aria-hidden="true" />
            <span>with coffee partner <strong className="text-[#FDF9EE]">{STORE_INFO.partner}</strong></span>
          </div>
        </div>
      </div>
    </section>
  );
}
