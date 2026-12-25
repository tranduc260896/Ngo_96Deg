import {
  ArrowRight,
  Award,
  BookOpen,
  Cake,
  Coffee,
  Flame,
  Plus,
  Sparkles,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS } from '../data/menu';
import { useCart } from '../context/CartContext';
import type { MenuItem, PageId } from '../types';
import { formatVnd } from '../utils/format';

interface StoryAndHighlightsProps {
  onSelectProduct: (item: MenuItem) => void;
  onNavigate: (page: PageId) => void;
}

const PILLARS = [
  {
    icon: Sparkles,
    title: 'Vỏ bánh ủ chậm kiểu Đài Loan',
    desc: 'Bột được ủ chậm đủ thời gian cho chiếc Donut mềm như bông, dẻo nhẹ và giữ trọn độ tươi ngon trong từng miếng cắn.',
  },
  {
    icon: Award,
    title: 'Bánh lạnh ít ngọt · Nguyên liệu chọn lọc',
    desc: 'Kem mascarpone Ý, trái cây tươi, sốt phô mai và chà bông nhà làm — cân bằng độ béo thơm ăn hoài không ngán.',
  },
  {
    icon: Coffee,
    title: 'Đồng hành cùng Con Soc Coffee',
    desc: 'Kết hợp bánh tươi ra lò mỗi sáng cùng cà phê rang mộc Con Soc Coffee, trà trái cây tươi và Matcha MK4 chuẩn vị.',
  },
];

const SECTION_CARDS: {
  page: PageId;
  icon: typeof UtensilsCrossed;
  badge: string;
  title: string;
  desc: string;
  cta: string;
  image: string;
}[] = [
  {
    page: 'menu',
    icon: UtensilsCrossed,
    badge: '53 món mỗi ngày',
    title: 'Thực đơn Donut, Bánh Lạnh & Đồ Uống',
    desc: '16 vị Donut ủ chậm (25K–35K), Tiramisu, Mousse, Bông lan trứng muối, Flan Gato, Brownies và đồ uống Con Soc.',
    cta: 'Mở Thực đơn',
    image: '/assets/store/store-donut-showcase.webp',
  },
  {
    page: 'combo',
    icon: Tag,
    badge: 'Tiết kiệm đến 6K',
    title: 'Món Mới & Combo Tiết Kiệm',
    desc: 'Bánh mì kem phô mai (25K), bánh mì chuột gà xé (15K), Combo sáng 39K và Combo Donut + Trà trái cây 59K.',
    cta: 'Xem Món mới & Combo',
    image: '/assets/menu/combo-2.webp',
  },
  {
    page: 'cakes',
    icon: Cake,
    badge: '26 mẫu đặt trước',
    title: 'Đặt Bánh Kem Sinh Nhật',
    desc: 'Chọn trực tiếp 26 mẫu Tiramisu, Flan Gato & Bông lan trứng muối (10cm–20cm), đặt trước 2–3 ngày, cọc 100.000đ.',
    cta: 'Đặt bánh kem ngay',
    image: '/assets/cakes/cake-01.webp',
  },
  {
    page: 'stories',
    icon: BookOpen,
    badge: 'Ảnh thực tế tại tiệm',
    title: 'Chuyện Ở Ngõ & Tin Tức',
    desc: 'Khám phá câu chuyện bếp bánh, hợp tác Con Soc Coffee và thư viện ảnh thực tế tại 220/19 Nguyễn Trọng Tuyển.',
    cta: 'Đọc Chuyện Ngõ',
    image: '/assets/store/store-front-crowd.webp',
  },
];

export function StoryAndHighlights({ onSelectProduct, onNavigate }: StoryAndHighlightsProps) {
  const { addToCart } = useCart();
  const featuredDonuts = MENU_ITEMS.filter(
    (i) => i.category === 'donut-cream' && i.isFeatured
  ).slice(0, 4);

  return (
    <section className="py-16 sm:py-20 cream-pattern">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 1. Tổng quan về Tiệm Bánh Ngõ */}
        <div>
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#801C28]/10 text-[#801C28] px-4 py-1 text-xs font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              Tổng quan về Tiệm Bánh Ngõ by 96 Degrees
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#801C28] mt-3">
              Tỉ mỉ từ lớp vỏ bánh đến từng muỗng kem tươi
            </h2>
            <p className="text-[#6B4C4F] mt-3 text-sm sm:text-base leading-relaxed">
              Nép mình tại hẻm 220/19 Nguyễn Trọng Tuyển (Phú Nhuận), Tiệm Bánh Ngõ by 96 Degrees
              chăm chút từng mẻ bánh nhỏ mỗi ngày với phương châm <strong>Good Things, Every Day.</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-3xl bg-white border border-[#E6D7BE] p-6 sm:p-7 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#801C28] text-[#FDF9EE] flex items-center justify-center shadow-sm">
                    <Icon className="w-6 h-6 text-[#E5B53A]" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#2E1416] mt-5">{pillar.title}</h3>
                  <p className="text-sm text-[#6B4C4F] leading-relaxed mt-2">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Lối tắt mở riêng từng chuyên mục */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
                KHÁM PHÁ NHANH CÁC CHUYÊN MỤC
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#2E1416] mt-1">
                Chọn Mục Bạn Muốn Xem Tại Ngõ
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SECTION_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.page}
                  type="button"
                  onClick={() => onNavigate(card.page)}
                  className="group text-left rounded-3xl bg-white border border-[#E6D7BE] hover:border-[#801C28]/60 overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F6EEDC]">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      width={480}
                      height={300}
                    />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#801C28] text-[#FDF9EE] text-[11px] font-bold px-2.5 py-1 shadow-sm">
                      <Icon className="w-3 h-3 text-[#E5B53A]" aria-hidden="true" />
                      {card.badge}
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <h4 className="text-base font-bold text-[#2E1416] group-hover:text-[#801C28] transition-colors leading-snug">
                      {card.title}
                    </h4>
                    <p className="text-xs text-[#6B4C4F] mt-2 leading-relaxed flex-1">
                      {card.desc}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#801C28]">
                      <span>{card.cta}</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Gợi ý 4 vị Donut bán chạy nhất trên trang chủ */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#801C28]">
                Khách ghé Ngõ gọi nhiều nhất
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#2E1416] mt-1">
                Top Donut Nhân Kem Đồng Giá 35K
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#801C28] hover:text-[#9A2332] self-start sm:self-auto"
            >
              <span>Xem trọn bộ 53 món thực đơn</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredDonuts.map((item) => (
              <article
                key={item.id}
                className="group rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="relative aspect-square w-full overflow-hidden bg-[#F6EEDC] text-left"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    width={400}
                    height={400}
                  />
                  {item.badge && (
                    <span className="absolute top-3 left-3 rounded-full bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-3 py-1 shadow-sm">
                      {item.badge}
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 rounded-full bg-[#FDF9EE]/95 text-[#801C28] text-sm font-bold px-3 py-1 shadow-sm border border-[#801C28]/15">
                    {formatVnd(item.price)}
                  </span>
                </button>
                <div className="p-4 flex flex-col flex-1">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="text-left"
                  >
                    <h4 className="text-base font-bold text-[#2E1416] group-hover:text-[#801C28] transition-colors">
                      {item.code}. {item.name}
                    </h4>
                  </button>
                  <p className="text-xs sm:text-sm text-[#6B4C4F] mt-1.5 line-clamp-2 flex-1">
                    {item.description}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        productId: item.id,
                        name: item.name,
                        price: item.price,
                        quantity: 1,
                        image: item.image,
                      })
                    }
                    className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#801C28]/10 hover:bg-[#801C28] text-[#801C28] hover:text-[#FDF9EE] min-h-[44px] text-sm font-semibold transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Thêm vào giỏ</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
