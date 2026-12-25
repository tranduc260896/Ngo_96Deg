import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Camera, Expand, X } from 'lucide-react';
import { NEWS_ARTICLES, STORE_GALLERY } from '../data/stories';
import type { NewsArticle, StorePhoto } from '../types';

export function NewsAndStorySection() {
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [activePhoto, setActivePhoto] = useState<StorePhoto | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!activeArticle && !activePhoto) return;
    const prevActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveArticle(null);
        setActivePhoto(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevActive?.focus();
    };
  }, [activeArticle, activePhoto]);

  return (
    <section id="chuyen-ngo" className="py-16 sm:py-24 bg-[#FDF9EE] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Phần 1: Tin tức & Câu chuyện Tiệm Bánh Ngõ */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                TIN TỨC &amp; CHUYỆN Ở NGÕ
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#2E1416] mt-2">
                Góc Nhỏ Kể Chuyện Bánh Ngọt &amp; Cà Phê
              </h2>
              <p className="text-sm sm:text-base text-[#6B4C4F] mt-2 max-w-2xl">
                Những câu chuyện hậu trường từ gian bếp ủ bột, tủ bánh mỗi sáng và hình ảnh thực tế tại 220/19 Nguyễn Trọng Tuyển.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {NEWS_ARTICLES.map((article) => (
              <article
                key={article.id}
                className="group rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveArticle(article)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-[#F6EEDC] text-left"
                >
                  <img
                    src={article.image}
                    alt={article.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    width={640}
                    height={400}
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-3 py-1 shadow-sm">
                    {article.tag}
                  </span>
                </button>
                <div className="p-5 flex flex-col flex-1">
                  <span className="text-xs font-semibold text-[#801C28]">{article.date}</span>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="text-left mt-1.5"
                  >
                    <h3 className="text-lg font-bold text-[#2E1416] group-hover:text-[#801C28] transition-colors leading-snug">
                      {article.title}
                    </h3>
                  </button>
                  <p className="text-xs sm:text-sm text-[#6B4C4F] mt-2 leading-relaxed flex-1">
                    {article.excerpt}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(article)}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#801C28] hover:text-[#9A2332] self-start"
                  >
                    <span>Đọc chi tiết</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Phần 2: Khoảnh khắc thực tế tại Tiệm Bánh Ngõ */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                HÌNH ẢNH THỰC TẾ TẠI TIỆM
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#2E1416] mt-1">
                Một Vòng Ghé Tiệm Bánh Ngõ Phú Nhuận
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#6B4C4F]">
              Bấm vào ảnh để xem lớn toàn màn hình
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STORE_GALLERY.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActivePhoto(photo)}
                className="group relative rounded-3xl overflow-hidden bg-[#F6EEDC] border border-[#E6D7BE] aspect-[4/3] text-left shadow-xs hover:shadow-lg transition-all"
              >
                <img
                  src={photo.image}
                  alt={photo.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  width={600}
                  height={450}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2E1416]/85 via-[#2E1416]/15 to-transparent p-4 flex flex-col justify-end">
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#FDF9EE] leading-snug">
                        {photo.title}
                      </p>
                      <p className="text-xs text-[#FDF9EE]/80 mt-0.5 line-clamp-2">
                        {photo.caption}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/90 text-[#801C28] flex items-center justify-center shrink-0 opacity-90 group-hover:scale-105 transition-transform">
                      <Expand className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modal đọc bài viết chi tiết */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2E1416]/75 backdrop-blur-xs"
          onClick={() => setActiveArticle(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FDF9EE] border border-[#E6D7BE] shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setActiveArticle(null)}
              aria-label="Đóng bài viết"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/95 text-[#2E1416] hover:bg-[#801C28] hover:text-white shadow-md flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="w-full aspect-[16/9] object-cover"
            />
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#801C28] text-[#FDF9EE] text-xs font-bold px-3 py-1">
                  {activeArticle.tag}
                </span>
                <span className="text-xs font-semibold text-[#6B4C4F]">{activeArticle.date}</span>
              </div>
              <h3 id="article-modal-title" className="text-2xl font-bold text-[#2E1416] leading-snug">
                {activeArticle.title}
              </h3>
              <div className="space-y-3 text-sm sm:text-base text-[#2E1416]/90 leading-relaxed">
                {activeArticle.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal phóng to ảnh không gian tiệm */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#2E1416]/90 backdrop-blur-sm"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative w-full max-w-4xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#FDF9EE] mb-3">
              <div>
                <p className="text-base sm:text-lg font-bold">{activePhoto.title}</p>
                <p className="text-xs text-[#FDF9EE]/80">{activePhoto.caption}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Đóng ảnh"
                className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={activePhoto.image}
              alt={activePhoto.title}
              className="max-h-[78vh] w-auto rounded-2xl shadow-2xl border border-white/15 object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
