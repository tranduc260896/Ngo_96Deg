import { useDeferredValue, useMemo, useState } from 'react';
import { Coffee, Eye, Plus, Search, Sparkles, X } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menu';
import { useCart } from '../context/CartContext';
import type { MenuCategoryId, MenuItem } from '../types';
import { formatVnd, normalizeVietnamese } from '../utils/format';

interface MenuSectionProps {
  onSelectProduct: (item: MenuItem) => void;
}

export function MenuSection({ onSelectProduct }: MenuSectionProps) {
  const { addToCart } = useCart();
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);

  const categoryCounts = useMemo(() => {
    const counts: Record<MenuCategoryId, number> = {
      all: MENU_ITEMS.length,
      'donut-cream': 0,
      'donut-classic': 0,
      'new-combo': 0,
      bakery: 0,
      drinks: 0,
    };
    MENU_ITEMS.forEach((item) => {
      counts[item.category] += 1;
    });
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const normQuery = normalizeVietnamese(deferredQuery);
    return MENU_ITEMS.filter((item) => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      if (!matchCat) return false;
      if (!normQuery) return true;
      const haystack = normalizeVietnamese(
        `${item.name} ${item.description} ${item.subCategory} ${item.badge || ''}`
      );
      return haystack.includes(normQuery);
    });
  }, [activeCategory, deferredQuery]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, MenuItem[]>();
    filteredItems.forEach((item) => {
      const list = groups.get(item.subCategory) ?? [];
      list.push(item);
      groups.set(item.subCategory, list);
    });
    return Array.from(groups.entries());
  }, [filteredItems]);

  const currentCatMeta = MENU_CATEGORIES.find((c) => c.id === activeCategory)!;

  return (
    <section id="thuc-don" className="py-16 sm:py-24 bg-[#FDF9EE] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Tiêu đề Thực đơn */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
              THỰC ĐƠN CHỦ ĐẠO BÁN MỖI NGÀY
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#2E1416] mt-2">
              Donut Ủ Chậm, Bánh Lạnh &amp; Đồ Uống
            </h2>
            <p className="text-sm sm:text-base text-[#6B4C4F] mt-2 max-w-2xl">
              {currentCatMeta.subtitle}
            </p>
          </div>

          {/* Ô tìm kiếm tiếng Việt không dấu */}
          <div className="relative w-full lg:w-88">
            <label htmlFor="menu-search" className="sr-only">
              Tìm kiếm bánh hoặc đồ uống
            </label>
            <Search
              className="w-4 h-4 text-[#801C28] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm vị bánh: matcha, chà bông, tiramisu..."
              className="w-full rounded-full bg-white border border-[#E6D7BE] focus:border-[#801C28] pl-11 pr-10 min-h-[46px] text-sm text-[#2E1416] placeholder:text-[#6B4C4F]/70 shadow-xs transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#6B4C4F] hover:bg-[#801C28]/10 hover:text-[#801C28]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Thanh Tab danh mục: cuộn ngang mượt trên Mobile, hiện đủ 6 tab không cắt mép trên Desktop */}
        <div
          role="tablist"
          aria-label="Danh mục thực đơn"
          className="mt-8 flex items-center gap-2 overflow-x-auto lg:flex-wrap lg:overflow-visible no-scrollbar pb-2"
        >
          {MENU_CATEGORIES.map((cat) => {
            const isActive = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 sm:px-4 min-h-[42px] text-xs sm:text-sm font-semibold transition-all border ${
                  isActive
                    ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28] shadow-md'
                    : 'bg-white text-[#2E1416] border-[#E6D7BE] hover:border-[#801C28]/50 hover:text-[#801C28]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs rounded-full px-2 py-0.5 font-bold ${
                    isActive
                      ? 'bg-[#FDF9EE]/20 text-[#FDF9EE]'
                      : 'bg-[#F6EEDC] text-[#801C28]'
                  }`}
                >
                  {categoryCounts[cat.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Nội dung danh sách sản phẩm */}
        {groupedItems.length === 0 ? (
          <div className="mt-12 rounded-3xl bg-white border border-[#E6D7BE] p-10 text-center">
            <p className="text-xl font-bold text-[#2E1416]">
              Không tìm thấy món phù hợp với &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-[#6B4C4F] mt-2">
              Thử tìm bằng tên vị ngắn gọn hơn như &ldquo;matcha&rdquo;, &ldquo;dâu&rdquo;, &ldquo;tiramisu&rdquo; hoặc xem lại toàn bộ thực đơn.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-5 inline-flex items-center justify-center rounded-full bg-[#801C28] text-[#FDF9EE] px-6 min-h-[44px] text-sm font-semibold hover:bg-[#9A2332] transition-colors"
            >
              Xem lại tất cả thực đơn
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-12">
            {groupedItems.map(([subTitle, items]) => {
              const hasPhotos = items.some((i) => Boolean(i.image));
              return (
                <div key={subTitle}>
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-2.5 border-b border-[#801C28]/20">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#801C28]" aria-hidden="true" />
                      <h3 className="text-xl sm:text-2xl font-bold text-[#801C28]">
                        {subTitle}
                      </h3>
                      {subTitle === 'Coffee' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#801C28]/10 text-[#801C28] text-xs font-semibold px-3 py-0.5">
                          <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                          Đối tác Con Soc Coffee
                        </span>
                      )}
                      {!hasPhotos && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F6EEDC] text-[#6B4C4F] border border-[#E6D7BE] text-[11px] font-medium px-2.5 py-0.5">
                          <Sparkles className="w-3 h-3 text-[#801C28]" aria-hidden="true" />
                          Hình món đang được cập nhật
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-[#6B4C4F]">
                      {items.length} món
                    </span>
                  </div>

                  {/* Nhóm CÓ ảnh thực tế: Grid thẻ ảnh lớn */}
                  {hasPhotos ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {items.map((item) => (
                        <article
                          key={item.id}
                          className="group rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
                        >
                          {item.image && (
                            <button
                              type="button"
                              onClick={() => onSelectProduct(item)}
                              className="relative aspect-square w-full overflow-hidden bg-[#FDF9EE] text-left"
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
                                <span
                                  className={`absolute top-3 left-3 rounded-full text-xs font-bold px-3 py-1 shadow-sm ${
                                    item.badge === 'Mới' || item.badge === 'Tiết kiệm'
                                      ? 'bg-[#E5B53A] text-[#3B0D12]'
                                      : 'bg-[#801C28] text-[#FDF9EE]'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 bg-[#5A1019]/0 group-hover:bg-[#5A1019]/15 transition-colors flex items-center justify-center"
                              >
                                <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 rounded-full bg-white/95 text-[#801C28] text-xs font-bold px-3.5 py-2 shadow-md">
                                  <Eye className="w-3.5 h-3.5" />
                                  Xem chi tiết
                                </span>
                              </span>
                            </button>
                          )}

                          <div className="p-4 flex flex-col flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(item)}
                                className="text-left"
                              >
                                <h4 className="text-base font-bold text-[#2E1416] group-hover:text-[#801C28] transition-colors leading-snug">
                                  {item.code ? `${item.code}. ` : ''}
                                  {item.name}
                                </h4>
                              </button>
                              <span className="shrink-0 font-bold text-base text-[#801C28]">
                                {formatVnd(item.price)}
                              </span>
                            </div>

                            {item.savingsLabel && (
                              <span className="mt-1 inline-block self-start text-[11px] font-bold text-[#801C28] bg-[#E5B53A]/30 rounded-md px-2 py-0.5">
                                {item.savingsLabel}
                              </span>
                            )}

                            <p className="text-xs sm:text-sm text-[#6B4C4F] mt-2 line-clamp-2 flex-1 leading-relaxed">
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
                              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] min-h-[44px] text-sm font-semibold transition-colors"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                              <span>Thêm vào giỏ</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    /* Nhóm CHƯA có hình (Tiramisu, Mousse, Cakes & Drinks): thẻ thực đơn tinh tế không ghép ảnh tạm */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {items.map((item) => (
                        <article
                          key={item.id}
                          className="group rounded-2xl bg-white border border-[#E6D7BE] hover:border-[#801C28]/45 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(item)}
                                className="text-left"
                              >
                                <h4 className="text-base font-bold text-[#2E1416] group-hover:text-[#801C28] transition-colors leading-snug">
                                  {item.name}
                                </h4>
                              </button>
                              <span className="shrink-0 rounded-full bg-[#801C28]/8 text-[#801C28] font-bold text-sm px-3 py-1">
                                {formatVnd(item.price)}
                              </span>
                            </div>

                            {item.badge && (
                              <span
                                className={`mt-1.5 inline-block rounded-full text-[11px] font-bold px-2.5 py-0.5 ${
                                  item.badge === 'Con Soc Coffee'
                                    ? 'bg-[#F6EEDC] text-[#801C28] border border-[#801C28]/20'
                                    : 'bg-[#801C28] text-[#FDF9EE]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}

                            <p className="text-xs sm:text-sm text-[#6B4C4F] mt-2 leading-relaxed">
                              {item.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#E6D7BE]/60 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectProduct(item)}
                              className="text-xs font-semibold text-[#6B4C4F] hover:text-[#801C28] underline underline-offset-4 min-h-[40px] px-1"
                            >
                              Ghi chú / Tùy chọn
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({
                                  productId: item.id,
                                  name: item.name,
                                  price: item.price,
                                  quantity: 1,
                                })
                              }
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#801C28] hover:bg-[#9A2332] text-[#FDF9EE] px-4 min-h-[40px] text-xs sm:text-sm font-semibold transition-colors"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                              <span>Thêm</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
