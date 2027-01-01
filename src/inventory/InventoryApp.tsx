import { useMemo, useState } from 'react';
import {
  BarChart3,
  ChefHat,
  Cloud,
  CloudOff,
  ExternalLink,
  Moon,
  RefreshCw,
  Refrigerator,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import type { InventoryItem, InventoryTab } from './types';
import { StockView } from './components/StockView';
import { KitchenOrderView } from './components/KitchenOrderView';
import { ReconciliationView } from './components/ReconciliationView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { StockActionModal, type StockActionMode } from './components/StockActionModal';
import { formatDateVi, getLocalDateString } from './engine/dateUtils';
import { buildDailyReport } from './engine/reports';

const NAV_TABS: { id: InventoryTab; label: string; icon: typeof Refrigerator }[] = [
  { id: 'stock', label: 'Tủ kho', icon: Refrigerator },
  { id: 'kitchen', label: 'Báo bếp', icon: ChefHat },
  { id: 'reconcile', label: 'Đối soát', icon: Scale },
  { id: 'reports', label: 'Báo cáo', icon: BarChart3 },
  { id: 'settings', label: 'Cài đặt', icon: SlidersHorizontal },
];

function InventoryShell() {
  const {
    state,
    actionNeededCount,
    recommendationById,
    toast,
    dismissToast,
    undoAction,
    setActiveShift,
    sheetsWebAppUrl,
    syncStatus,
    pullFromSheets,
  } = useInventory();

  const [activeTab, setActiveTab] = useState<InventoryTab>('stock');
  const [reconcileDate, setReconcileDate] = useState<string | null>(null);
  const [modalTarget, setModalTarget] = useState<{
    item: InventoryItem;
    mode: StockActionMode;
  } | null>(null);

  const todayStr = getLocalDateString();
  const needsTodayReconcile = useMemo(() => {
    const rep = buildDailyReport(state, todayStr);
    return (rep.totals.soldQuick > 0 && !rep.reconciled) || rep.reconciliationStale;
  }, [state, todayStr]);

  const handleOpenReconcile = (dateStr: string) => {
    setReconcileDate(dateStr);
    setActiveTab('reconcile');
  };

  const liveModalItem = modalTarget
    ? state.items.find((it) => it.id === modalTarget.item.id) ?? null
    : null;

  const todayLabel = formatDateVi(getLocalDateString());

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9EE] text-[#2E1416]">
      {/* Sticky Brand Header */}
      <header className="sticky top-0 z-30 bg-[#801C28] text-[#FDF9EE] border-b-2 border-[#E5B53A] shadow-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/assets/brand/logo-cream.png"
              alt="Logo Tiệm Bánh Ngõ"
              className="h-7 sm:h-9 w-auto object-contain shrink-0"
              width={86}
              height={28}
            />
            <div className="min-w-0 border-l border-[#E5B53A]/40 pl-2">
              <h1 className="text-[13px] sm:text-base font-extrabold leading-tight whitespace-nowrap">
                Kho &amp; Báo Bếp
              </h1>
              <p className="text-[11px] text-[#FDF9EE]/85 whitespace-nowrap">
                {todayLabel}
              </p>
            </div>
          </div>

          {/* Shift Switcher + Cloud Sync Status + Link back to Public Website */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (sheetsWebAppUrl) {
                  void pullFromSheets(false);
                } else {
                  setActiveTab('settings');
                }
              }}
              title={
                sheetsWebAppUrl
                  ? 'Bấm để đồng bộ mới nhất từ Google Sheets'
                  : 'Chưa kết nối Google Sheets — bấm để thiết lập'
              }
              aria-label={
                sheetsWebAppUrl ? 'Đồng bộ Google Sheets' : 'Thiết lập Google Sheets'
              }
              className={`min-h-[36px] min-w-[36px] sm:px-2.5 rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1 border transition-colors ${
                syncStatus === 'synced'
                  ? 'bg-emerald-600/25 border-emerald-300/40 text-emerald-100 hover:bg-emerald-600/40'
                  : syncStatus === 'syncing'
                    ? 'bg-[#E5B53A]/25 border-[#E5B53A]/50 text-[#FDF9EE]'
                    : syncStatus === 'error'
                      ? 'bg-red-500/30 border-red-300/50 text-red-100'
                      : 'bg-white/10 border-white/15 text-[#FDF9EE]/80 hover:bg-white/20'
              }`}
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
              ) : sheetsWebAppUrl ? (
                <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {syncStatus === 'syncing'
                  ? 'Đang đồng bộ'
                  : sheetsWebAppUrl
                    ? 'Google Sheets'
                    : 'Gắn Sheet'}
              </span>
            </button>

            <div
              className="inline-flex rounded-xl bg-[#5A1019] p-0.5 sm:p-1 border border-white/10"
              role="group"
              aria-label="Chọn ca làm việc"
            >
              <button
                type="button"
                onClick={() => setActiveShift('morning')}
                className={`min-h-[34px] sm:min-h-[36px] px-2 sm:px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                  state.activeShift === 'morning'
                    ? 'bg-[#E5B53A] text-[#3B0D12]'
                    : 'text-[#FDF9EE]/80 hover:text-white'
                }`}
              >
                <Sun className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span>Sáng</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveShift('evening')}
                className={`min-h-[34px] sm:min-h-[36px] px-2 sm:px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                  state.activeShift === 'evening'
                    ? 'bg-[#E5B53A] text-[#3B0D12]'
                    : 'text-[#FDF9EE]/80 hover:text-white'
                }`}
              >
                <Moon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                <span>Tối</span>
              </button>
            </div>

            <a
              href="/"
              title="Mở trang web khách hàng Tiệm Bánh Ngõ"
              aria-label="Mở trang web khách hàng Tiệm Bánh Ngõ"
              className="hidden sm:inline-flex min-h-[40px] min-w-[40px] rounded-xl bg-white/10 text-[#FDF9EE] items-center justify-center hover:bg-white/20 transition-colors"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Desktop Top Navigation Bar */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:block bg-[#5A1019] border-t border-white/10"
        >
          <div className="max-w-5xl mx-auto px-6 flex items-center gap-1">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative min-h-[46px] px-4 text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                    active
                      ? 'text-[#E5B53A] border-b-2 border-[#E5B53A]'
                      : 'text-[#FDF9EE]/80 hover:text-[#FDF9EE]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {tab.id === 'kitchen' && actionNeededCount > 0 && (
                    <span className="rounded-full bg-[#E5B53A] text-[#3B0D12] px-1.5 py-0.5 text-[10px] font-extrabold leading-none">
                      {actionNeededCount}
                    </span>
                  )}
                  {tab.id === 'reconcile' && needsTodayReconcile && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#E5B53A]"
                      title="Hôm nay có phát sinh chưa chốt đối soát KiotViet"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 pt-4 pb-24 md:pb-10">
        {activeTab === 'stock' && (
          <StockView
            onOpenAction={(item, mode) => setModalTarget({ item, mode })}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'kitchen' && <KitchenOrderView />}
        {activeTab === 'reconcile' && (
          <ReconciliationView initialDate={reconcileDate} />
        )}
        {activeTab === 'reports' && (
          <ReportsView onOpenReconcile={handleOpenReconcile} />
        )}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Thanh điều hướng di động"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E6D7BE] shadow-[0_-4px_16px_rgba(90,16,25,0.08)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="grid grid-cols-5">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-h-[60px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  active ? 'text-[#801C28]' : 'text-[#6B4C4F]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-3 right-3 h-0.5 rounded-b bg-[#801C28]" />
                )}
                <span className="relative">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                  {tab.id === 'kitchen' && actionNeededCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#801C28] text-[#FDF9EE] text-[10px] font-extrabold flex items-center justify-center leading-none ring-2 ring-white">
                      {actionNeededCount}
                    </span>
                  )}
                  {tab.id === 'reconcile' && needsTodayReconcile && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-[#E5B53A] ring-2 ring-white"
                      aria-label="Cần chốt đối soát hôm nay"
                    />
                  )}
                </span>
                <span className="text-[10px] font-bold leading-tight truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Action Modal (Thaw / Produce / Waste / Audit) */}
      <StockActionModal
        item={liveModalItem}
        initialMode={modalTarget?.mode ?? 'produce'}
        recommendation={
          liveModalItem ? recommendationById.get(liveModalItem.id) : undefined
        }
        onClose={() => setModalTarget(null)}
      />

      {/* Toast Notification with Instant Undo */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[72px] md:top-[122px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-md"
        >
          <div
            className={`rounded-2xl px-4 py-3 shadow-xl border flex items-center justify-between gap-2.5 text-xs font-semibold ${
              toast.tone === 'error'
                ? 'bg-red-800 text-white border-red-900'
                : toast.tone === 'warning'
                  ? 'bg-[#5A1019] text-[#FDF9EE] border-[#E5B53A]'
                  : 'bg-[#2E1416] text-[#FDF9EE] border-[#E5B53A]/40'
            }`}
          >
            <p className="leading-snug flex-1">{toast.message}</p>
            <div className="flex items-center gap-1 shrink-0">
              {toast.undoToken && (
                <button
                  type="button"
                  onClick={() => undoAction(toast.undoToken!)}
                  className="min-h-[36px] px-2.5 rounded-lg bg-[#E5B53A] text-[#3B0D12] font-extrabold inline-flex items-center gap-1 hover:bg-[#ECC454]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hoàn tác</span>
                </button>
              )}
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Đóng thông báo"
                className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-white/80 hover:bg-white/10"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function InventoryApp() {
  return (
    <InventoryProvider>
      <InventoryShell />
    </InventoryProvider>
  );
}
