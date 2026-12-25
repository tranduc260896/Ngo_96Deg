import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StoryAndHighlights } from './components/StoryAndHighlights';
import { MenuSection } from './components/MenuSection';
import { ComboBannerSection } from './components/ComboBannerSection';
import { BirthdayCakeSection } from './components/BirthdayCakeSection';
import { NewsAndStorySection } from './components/NewsAndStorySection';
import { OriginalMenuGallery } from './components/OriginalMenuGallery';
import { StoreLocationSection } from './components/StoreLocationSection';
import { Footer } from './components/Footer';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { FloatingActions } from './components/FloatingActions';
import { ToastNotification } from './components/ToastNotification';
import type { MenuItem, PageId } from './types';

const HASH_TO_PAGE: Record<string, PageId> = {
  '': 'home',
  '#trang-chu': 'home',
  '#cua-hang': 'home',
  '#thuc-don': 'menu',
  '#combo-moi': 'combo',
  '#banh-kem': 'cakes',
  '#banh-kem-qr': 'cakes',
  '#chuyen-ngo': 'stories',
};

const PAGE_TO_HASH: Record<PageId, string> = {
  home: '#trang-chu',
  menu: '#thuc-don',
  combo: '#combo-moi',
  cakes: '#banh-kem',
  stories: '#chuyen-ngo',
};

const PAGE_LABELS: Record<Exclude<PageId, 'home'>, { short: string; full: string }> = {
  menu: { short: 'Thực đơn', full: 'Thực đơn Donut, Bánh Lạnh & Đồ Uống' },
  combo: { short: 'Món mới & Combo', full: 'Món Mới & Combo Tiết Kiệm' },
  cakes: { short: 'Đặt bánh kem', full: 'Đặt Bánh Kem Sinh Nhật' },
  stories: { short: 'Chuyện Ngõ', full: 'Chuyện Ở Ngõ & Tin Tức' },
};

function resolvePageFromHash(): PageId {
  const hash = window.location.hash.toLowerCase();
  return HASH_TO_PAGE[hash] ?? 'home';
}

function AppContent() {
  const [activePage, setActivePage] = useState<PageId>(resolvePageFromHash);
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(resolvePageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page: PageId, anchor?: string) => {
    const nextHash = anchor ? `#${anchor}` : PAGE_TO_HASH[page];
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setActivePage(page);

    if (anchor) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(anchor);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9EE] text-[#2E1416]">
      <Navbar activePage={activePage} onNavigate={navigate} />

      {/* Thanh điều hướng quay lại Trang chủ khi đang mở các chuyên mục riêng */}
      {activePage !== 'home' && (
        <div className="bg-[#F6EEDC] border-b border-[#E6D7BE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#801C28] hover:text-[#9A2332] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Quay lại Trang chủ</span>
            </button>
            <span className="text-xs sm:text-sm font-semibold text-[#6B4C4F] truncate">
              <span className="sm:hidden">{PAGE_LABELS[activePage].short}</span>
              <span className="hidden sm:inline">{PAGE_LABELS[activePage].full}</span>
            </span>
          </div>
        </div>
      )}

      <main className="flex-1">
        {activePage === 'home' && (
          <>
            <HeroSection onNavigate={navigate} />
            <StoryAndHighlights
              onSelectProduct={setSelectedProduct}
              onNavigate={navigate}
            />
            <StoreLocationSection />
          </>
        )}

        {activePage === 'menu' && (
          <>
            <MenuSection onSelectProduct={setSelectedProduct} />
            <OriginalMenuGallery />
          </>
        )}

        {activePage === 'combo' && (
          <ComboBannerSection onSelectProduct={setSelectedProduct} />
        )}

        {activePage === 'cakes' && <BirthdayCakeSection />}

        {activePage === 'stories' && <NewsAndStorySection />}
      </main>

      <Footer onNavigate={navigate} />

      <FloatingActions />
      <ProductDetailModal
        item={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
      <CartDrawer onNavigate={navigate} />
      <ToastNotification />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
