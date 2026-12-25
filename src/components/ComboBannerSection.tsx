import { Plus, Sparkles, Tag } from 'lucide-react';
import { MENU_ITEMS } from '../data/menu';
import { useCart } from '../context/CartContext';
import type { MenuItem } from '../types';
import { formatShortPrice } from '../utils/format';

interface ComboBannerSectionProps {
  onSelectProduct: (item: MenuItem) => void;
}

export function ComboBannerSection({ onSelectProduct }: ComboBannerSectionProps) {
  const { addToCart } = useCart();
  const newItems = MENU_ITEMS.filter((i) => i.subCategory === 'Món Mới');
  const combos = MENU_ITEMS.filter((i) => i.subCategory === 'Combo Tiết Kiệm');

  return (
    <section
      id="combo-moi"
      className="py-16 sm:py-20 brand-pattern text-[#FDF9EE] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#FDF9EE]/20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B53A]">
              TIỆM BÁNH NGÕ · BY 96 DEGREES
            </p>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#FDF9EE] mt-2">
              Món Mới &amp; Combo Tiết Kiệm
            </h2>
          </div>
          <p className="font-serif-display italic text-lg text-[#FDF9EE]/85">
            Good Things, Every Day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
          {/* Cột trái: Món mới nóng giòn */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5B53A] text-[#3B0D12] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Món mới vừa ra lò</span>
            </div>

            {newItems.map((item) => (
              <article
                key={item.id}
                className="rounded-3xl bg-[#5A1019]/70 border border-[#FDF9EE]/20 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5 hover:border-[#E5B53A]/60 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="w-32 h-32 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden bg-[#801C28] border border-[#FDF9EE]/25"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    width={128}
                    height={128}
                  />
                </button>
                <div className="flex-1 text-center sm:text-left">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="hover:text-[#E5B53A] transition-colors"
                  >
                    <h3 className="font-serif-display text-xl font-bold text-[#FDF9EE]">
                      {item.name}
                    </h3>
                  </button>
                  <p className="text-sm text-[#FDF9EE]/80 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-4 flex items-center justify-center sm:justify-between gap-3 flex-wrap">
                    <span className="inline-flex items-center rounded-full bg-[#E5B53A] text-[#3B0D12] font-extrabold text-base px-4 py-1">
                      {formatShortPrice(item.price)}
                    </span>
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
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF9EE] hover:bg-white text-[#801C28] px-4 min-h-[44px] text-xs sm:text-sm font-bold transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Đặt món</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Cột phải: Combo tiết kiệm (giống bảng kem ấm trên nền đỏ) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5B53A] text-[#3B0D12] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Combo Tiết Kiệm Sáng &amp; Trà Chiều</span>
            </div>

            {combos.map((combo) => (
              <article
                key={combo.id}
                className="rounded-3xl bg-[#FDF9EE] text-[#2E1416] p-5 sm:p-6 shadow-xl border border-[#E5B53A]/40 flex flex-col sm:flex-row items-center gap-5"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(combo)}
                  className="w-full sm:w-56 shrink-0 rounded-2xl overflow-hidden bg-[#F6EEDC] border border-[#E6D7BE]"
                >
                  <img
                    src={combo.image}
                    alt={combo.name}
                    loading="lazy"
                    className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
                    width={240}
                    height={144}
                  />
                </button>
                <div className="flex-1 w-full">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center rounded-full bg-[#E5B53A] text-[#3B0D12] text-xs font-extrabold px-3 py-1">
                      {combo.savingsLabel || 'Ưu đãi'}
                    </span>
                    <span className="rounded-full bg-[#801C28] text-[#FDF9EE] font-extrabold text-lg px-4 py-1">
                      {formatShortPrice(combo.price)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(combo)}
                    className="text-left mt-3 block"
                  >
                    <h3 className="font-serif-display text-xl font-bold text-[#801C28] hover:underline">
                      {combo.name}
                    </h3>
                  </button>
                  <p className="text-sm text-[#6B4C4F] mt-1.5 leading-relaxed">
                    {combo.description}
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          productId: combo.id,
                          name: combo.name,
                          price: combo.price,
                          quantity: 1,
                          image: combo.image,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] px-5 min-h-[44px] text-sm font-semibold transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Thêm Combo vào giỏ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(combo)}
                      className="rounded-xl border border-[#801C28]/25 hover:border-[#801C28] text-[#801C28] px-4 min-h-[44px] text-sm font-semibold transition-colors"
                    >
                      Tùy chọn vị
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
