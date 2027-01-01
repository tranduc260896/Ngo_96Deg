import { Facebook, MapPin, MessageSquare, Phone } from 'lucide-react';
import { STORE_INFO } from '../data/store';
import type { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#5A1019] text-[#FDF9EE] border-t-4 border-[#E5B53A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-28 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="Về trang chủ Tiệm Bánh Ngõ"
            >
              <img
                src={STORE_INFO.logoCream}
                alt="Logo Tiệm Bánh Ngõ by 96 Degrees"
                className="h-14 w-auto object-contain"
                width={200}
                height={56}
              />
            </button>
            <p className="italic text-base font-medium text-[#E5B53A]">
              {STORE_INFO.tagline}
            </p>
            <p className="text-sm text-[#FDF9EE]/80 leading-relaxed max-w-md">
              Tiệm bánh thủ công tại Phú Nhuận chuyên Donut vỏ ủ chậm kiểu Đài Loan,
              bánh lạnh Tiramisu, Mousse, Bông lan trứng muối, Flan Gato &amp; đồ uống cùng đối tác{' '}
              <strong className="text-[#FDF9EE]">{STORE_INFO.partner}</strong>.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-base font-bold text-[#E5B53A]">Chuyên mục</h3>
            <ul className="space-y-2 text-sm text-[#FDF9EE]/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  Trang chủ &amp; Cửa hàng
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  Thực đơn Donut &amp; Bánh lạnh
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('combo')}
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  Món mới &amp; Combo tiết kiệm
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('cakes')}
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  Đặt Bánh Kem Sinh Nhật
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('stories')}
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  Tin tức &amp; Không gian Ngõ
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-base font-bold text-[#E5B53A]">Liên hệ Tiệm Bánh Ngõ</h3>
            <ul className="space-y-3 text-sm text-[#FDF9EE]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E5B53A] shrink-0 mt-1" aria-hidden="true" />
                <a
                  href={STORE_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  {STORE_INFO.address}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-[#E5B53A] shrink-0" aria-hidden="true" />
                <a
                  href={STORE_INFO.zaloUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold hover:text-[#E5B53A] transition-colors"
                >
                  Zalo: {STORE_INFO.zaloPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#E5B53A] shrink-0" aria-hidden="true" />
                <a
                  href={STORE_INFO.hotlineHref}
                  className="font-semibold hover:text-[#E5B53A] transition-colors"
                >
                  Hotline: {STORE_INFO.hotline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Facebook className="w-4 h-4 text-[#E5B53A] shrink-0" aria-hidden="true" />
                <a
                  href={STORE_INFO.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E5B53A] transition-colors"
                >
                  facebook.com/tiembanhngo96degreesPN
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#FDF9EE]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FDF9EE]/70">
          <p>© {new Date().getFullYear()} {STORE_INFO.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Zalo &amp; Hotline: {STORE_INFO.zaloPhone} · Đặt bánh sinh nhật trước 2–3 ngày</span>
            <span aria-hidden="true" className="opacity-40">|</span>
            <a
              href="/kho"
              className="text-[#E5B53A]/90 hover:text-[#E5B53A] font-semibold underline-offset-2 hover:underline transition-colors"
            >
              Nội bộ · Kho &amp; Bếp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
