import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, FileText, X } from 'lucide-react';
import { ORIGINAL_MENU_SHEETS } from '../data/store';

export function OriginalMenuGallery() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const previousActive = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null);
      if (e.key === 'ArrowRight') {
        setActiveIdx((i) => (i === null ? 0 : (i + 1) % ORIGINAL_MENU_SHEETS.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIdx((i) =>
          i === null ? 0 : (i - 1 + ORIGINAL_MENU_SHEETS.length) % ORIGINAL_MENU_SHEETS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousActive?.focus();
    };
  }, [activeIdx]);

  return (
    <section id="menu-goc" className="py-16 sm:py-20 bg-[#FDF9EE] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#801C28]">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              BẢNG GIÁ CHÍNH THỨC TẠI QUÁN
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#2E1416] mt-2">
              Xem Trọn Bộ 4 Tờ Menu Gốc Của Ngõ
            </h2>
            <p className="text-sm sm:text-base text-[#6B4C4F] mt-2">
              Bấm vào từng tờ menu để phóng to sắc nét, dễ dàng chọn bánh và đồ uống cho nhóm bạn hoặc văn phòng.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ORIGINAL_MENU_SHEETS.map((sheet, idx) => (
            <button
              key={sheet.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className="group text-left rounded-3xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6EEDC]">
                <img
                  src={sheet.image}
                  alt={sheet.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  width={480}
                  height={360}
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#801C28]/95 text-[#FDF9EE] text-xs font-bold px-3 py-1.5 shadow-md">
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  Phóng to
                </span>
              </div>
              <div className="p-4 flex-1">
                <h3 className="font-serif-display text-lg font-bold text-[#801C28]">
                  {sheet.title}
                </h3>
                <p className="text-xs text-[#6B4C4F] mt-1 leading-relaxed">{sheet.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox xem toàn màn hình */}
      {activeIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Xem menu ${ORIGINAL_MENU_SHEETS[activeIdx].title}`}
          className="fixed inset-0 z-[60] bg-[#2E1416]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveIdx(null)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-[#FDF9EE] mb-3 px-1">
              <div>
                <p className="font-serif-display text-lg sm:text-xl font-bold">
                  {ORIGINAL_MENU_SHEETS[activeIdx].title} ({activeIdx + 1}/{ORIGINAL_MENU_SHEETS.length})
                </p>
                <p className="text-xs text-[#FDF9EE]/80 hidden sm:block">
                  {ORIGINAL_MENU_SHEETS[activeIdx].subtitle}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Đóng xem menu"
                className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center">
              <button
                type="button"
                onClick={() =>
                  setActiveIdx(
                    (activeIdx - 1 + ORIGINAL_MENU_SHEETS.length) % ORIGINAL_MENU_SHEETS.length
                  )
                }
                aria-label="Xem tờ menu trước"
                className="absolute left-2 z-10 w-11 h-11 rounded-full bg-[#801C28]/90 hover:bg-[#801C28] text-white flex items-center justify-center shadow-lg"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img
                src={ORIGINAL_MENU_SHEETS[activeIdx].image}
                alt={ORIGINAL_MENU_SHEETS[activeIdx].title}
                className="max-h-[78vh] w-auto rounded-2xl shadow-2xl border border-white/20 object-contain"
              />

              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx + 1) % ORIGINAL_MENU_SHEETS.length)}
                aria-label="Xem tờ menu tiếp theo"
                className="absolute right-2 z-10 w-11 h-11 rounded-full bg-[#801C28]/90 hover:bg-[#801C28] text-white flex items-center justify-center shadow-lg"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
