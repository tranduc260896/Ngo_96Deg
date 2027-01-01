import { useRef, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Sparkles,
  Upload,
} from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_CODE } from '../data/googleAppsScript';
import { useInventory } from '../context/InventoryContext';
import { ITEM_GROUP_LABELS, type InventoryItem } from '../types';
import { formatTimeVi, formatVnd, getLocalDateString } from '../engine/dateUtils';
import { DEFAULT_SPREADSHEET_URL } from '../storage/sheetsSync';
import { ItemFormModal } from './ItemFormModal';

export function SettingsView() {
  const {
    state,
    toggleItemActive,
    exportBackup,
    importBackup,
    loadDemoData,
    resetDefaultData,
    showNotice,
    sheetsWebAppUrl,
    syncStatus,
    lastSyncedAt,
    syncError,
    configureSheetsUrl,
    disconnectSheets,
    pullFromSheets,
    pushToSheetsNow,
  } = useInventory();

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [urlInput, setUrlInput] = useState(sheetsWebAppUrl);
  const [connecting, setConnecting] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedItems = [...state.items].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormOpen(true);
  };

  const handleConnectSheets = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnecting(true);
    await configureSheetsUrl(urlInput);
    setConnecting(false);
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE);
      setCopiedScript(true);
      showNotice('Đã sao chép toàn bộ mã Code.gs — dán vào Apps Script của Google Sheet!', 'success');
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      showNotice('Không thể tự sao chép — bạn có thể lấy mã trong file scripts/google-apps-script/Code.gs.', 'warning');
    }
  };

  const handleExportJson = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sao-luu-kho-banh-ngo-${getLocalDateString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotice('Đã tải xuống tệp sao lưu JSON an toàn!', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      importBackup(content);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Google Sheets Cloud Sync Card */}
      <section className="rounded-2xl bg-white border-2 border-emerald-200 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              {sheetsWebAppUrl ? (
                <Cloud className="w-5 h-5" aria-hidden="true" />
              ) : (
                <CloudOff className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#2E1416]">
                Đồng bộ Google Sheets (Miễn phí · Xem lịch sử mọi máy)
              </h2>
              <p className="text-xs text-[#6B4C4F] mt-0.5 leading-relaxed">
                Mọi biến động tồn kho, đối soát KiotViet và tổng hợp lịch sử từng ngày được tự động lưu lên file Google Sheet của Tiệm Bánh Ngõ — Quầy, Bếp và Chủ quán đều xem chung dữ liệu realtime.
              </p>
            </div>
          </div>

          <a
            href={DEFAULT_SPREADSHEET_URL}
            target="_blank"
            rel="noreferrer"
            className="min-h-[40px] px-3.5 rounded-xl bg-[#E6F4EA] border border-emerald-300 text-[#137333] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-emerald-100 shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Mở Google Sheet</span>
          </a>
        </div>

        {/* Status Indicator */}
        {sheetsWebAppUrl ? (
          <div className="rounded-xl bg-[#E6F4EA] border border-emerald-200 px-3.5 py-2.5 text-xs text-[#137333] flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-extrabold">
                {syncStatus === 'syncing'
                  ? 'Đang đồng bộ với Google Sheets...'
                  : syncStatus === 'error'
                    ? 'Tạm mất đồng bộ — dữ liệu vẫn lưu an toàn trên máy'
                    : 'Đã kết nối Google Sheets (Tự đồng bộ 2 chiều)'}
              </p>
              {lastSyncedAt && (
                <p className="text-[11px] opacity-85 mt-0.5">
                  Đồng bộ gần nhất lúc {formatTimeVi(lastSyncedAt)}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => void pullFromSheets(false)}
                className="min-h-[38px] px-3 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-bold inline-flex items-center gap-1 hover:bg-emerald-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tải từ Sheet</span>
              </button>
              <button
                type="button"
                onClick={() => void pushToSheetsNow(false)}
                className="min-h-[38px] px-3 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1 hover:bg-emerald-800"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đẩy lên Sheet</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] p-3.5 space-y-2 text-xs text-[#2E1416]">
            <p className="font-extrabold text-[#801C28]">
              Kích hoạt đồng bộ Google Sheets (chỉ làm 1 lần — 30 giây):
            </p>
            <ol className="list-decimal list-inside space-y-1 text-[#6B4C4F] leading-relaxed">
              <li>
                Bấm <strong>Mở Google Sheet</strong> ở góc trên → vào menu{' '}
                <strong>Tiện ích mở rộng (Extensions) → Apps Script</strong>.
              </li>
              <li>
                Bấm nút <strong>Copy mã Apps Script</strong> bên dưới rồi dán đè vào file{' '}
                <code>Code.gs</code> → bấm Lưu (Ctrl+S).
              </li>
              <li>
                Bấm <strong>Triển khai (Deploy) → Tùy chọn triển khai mới → Ứng dụng web</strong> (Thực thi: <em>Tôi</em>, Ai có quyền truy cập: <em>Bất kỳ ai</em>) → Copy URL kết thúc bằng <code>/exec</code> dán vào ô bên dưới.
              </li>
            </ol>
            <button
              type="button"
              onClick={handleCopyScript}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#9A2332]"
            >
              {copiedScript ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copiedScript ? 'Đã sao chép Code.gs!' : 'Copy mã Apps Script (Code.gs)'}</span>
            </button>
          </div>
        )}

        <form onSubmit={handleConnectSheets} className="space-y-2">
          <label className="block text-xs font-bold text-[#2E1416]">
            Đường dẫn Web App Google Apps Script (<code>.../exec</code>)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="flex-1 min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-xs sm:text-sm text-[#2E1416]"
            />
            <button
              type="submit"
              disabled={connecting || !urlInput.trim()}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-700 text-white text-xs font-extrabold hover:bg-emerald-800 disabled:opacity-50 whitespace-nowrap"
            >
              {connecting ? 'Đang kiểm tra...' : 'Kiểm tra & Kết nối'}
            </button>
            {sheetsWebAppUrl && (
              <button
                type="button"
                onClick={() => {
                  disconnectSheets();
                  setUrlInput('');
                }}
                className="min-h-[44px] px-3 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50"
              >
                Ngắt kết nối
              </button>
            )}
          </div>
          {syncError && (
            <p className="text-xs font-semibold text-red-700">{syncError}</p>
          )}
        </form>
      </section>

      {/* PWA Install Guide Card */}
      <section className="rounded-2xl bg-[#801C28] text-[#FDF9EE] p-4 sm:p-5 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2 text-[#E5B53A]">
          <Smartphone className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-extrabold">
            Cài App ra màn hình chính iPhone &amp; Android (PWA)
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#FDF9EE]/90">
          <div className="rounded-xl bg-[#5A1019]/75 border border-white/10 p-3 space-y-1">
            <p className="font-extrabold text-[#E5B53A]">Trên iPhone / iPad (Safari)</p>
            <p>
              Mở đường dẫn <strong>/kho</strong> bằng Safari → bấm nút <strong>Chia sẻ</strong> (ô vuông mũi tên lên) → chọn{' '}
              <strong>Thêm vào Màn hình chính</strong> → bấm <strong>Thêm</strong>.
            </p>
          </div>
          <div className="rounded-xl bg-[#5A1019]/75 border border-white/10 p-3 space-y-1">
            <p className="font-extrabold text-[#E5B53A]">Trên Android (Chrome)</p>
            <p>
              Mở đường dẫn <strong>/kho</strong> bằng Chrome → bấm dấu <strong>⋮</strong> góc trên phải → chọn{' '}
              <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào màn hình chính</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Product & Par Level Catalog Management */}
      <section className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs">
        <div className="px-4 py-3.5 bg-[#F6EEDC] border-b border-[#E6D7BE] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[#801C28]">
              Danh mục bánh &amp; Định mức chuẩn ({state.items.length} món)
            </h2>
            <p className="text-xs text-[#6B4C4F]">
              Thêm vị Mousse/Tiramisu/BLTM mới hoặc chỉnh định mức tủ mát, cấp đông và giá bán.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#9A2332]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Thêm món / vị mới</span>
          </button>
        </div>

        <div className="divide-y divide-[#EFE4D0]">
          {sortedItems.map((item) => (
            <div
              key={item.id}
              className={`px-4 py-3 flex items-center justify-between gap-3 ${
                item.active ? '' : 'opacity-55 bg-[#FAF6EC]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-sm font-bold text-[#2E1416] truncate">{item.name}</p>
                  <span className="rounded-md bg-[#F6EEDC] px-2 py-0.5 text-[10px] font-bold text-[#6B4C4F]">
                    {ITEM_GROUP_LABELS[item.group]}
                  </span>
                  {!item.active && (
                    <span className="rounded-md bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                      Đang ẩn
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B4C4F] mt-0.5">
                  {formatVnd(item.unitPrice)}/{item.unit}
                  {item.storageMode !== 'freezer_only' &&
                    ` · Tủ mát: ${item.displayTarget}`}
                  {item.storageMode !== 'display_only' &&
                    ` · Cấp đông: ${item.freezerMin}`}
                  {item.reorderThreshold !== null &&
                    ` · Làm khi < ${item.reorderThreshold}`}
                  {item.batchSize !== null && ` · 1 mẻ = ${item.batchSize}`}
                  {item.trackFirstEmpty && ' · Ưu tiên vị hết trước'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(item)}
                  aria-label={`Chỉnh sửa ${item.name}`}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] text-[#801C28] inline-flex items-center justify-center hover:bg-[#F6EEDC]"
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleItemActive(item.id)}
                  aria-label={item.active ? `Ẩn ${item.name}` : `Hiện ${item.name}`}
                  title={item.active ? 'Tạm ẩn món này' : 'Bật lại món này'}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E6D7BE] text-[#6B4C4F] inline-flex items-center justify-center hover:text-[#2E1416]"
                >
                  {item.active ? (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Backup, Restore & Test Data */}
      <section className="rounded-2xl bg-white border border-[#E6D7BE] p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-[#801C28]">
          <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-extrabold">Sao lưu dự phòng &amp; Dữ liệu mẫu</h2>
        </div>
        <p className="text-xs text-[#6B4C4F] leading-relaxed">
          Ngoài đồng bộ Google Sheets, bạn vẫn có thể xuất tệp JSON bất cứ lúc nào để lưu trữ ngoại tuyến hoặc nạp dữ liệu mẫu kiểm thử nhanh.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[46px] px-4 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#9A2332]"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Xuất sao lưu JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[46px] px-4 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-[#2E1416] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#EDE1C7]"
          >
            <Upload className="w-4 h-4 shrink-0 text-[#801C28]" aria-hidden="true" />
            <span>Khôi phục từ tệp JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        <div className="pt-2 border-t border-[#EFE4D0] flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadDemoData}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#E5B53A]/25 border border-[#E5B53A] text-[#3B0D12] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#E5B53A]/40"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Nạp dữ liệu mẫu nhiều ngày (xem thử báo cáo)</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-red-50"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Đặt lại mặc định</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDefaultData();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] px-3.5 rounded-xl bg-red-700 text-white text-xs font-bold"
              >
                Xác nhận xóa lịch sử &amp; reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-3 rounded-xl bg-[#F6EEDC] text-xs font-bold text-[#2E1416]"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </section>

      <ItemFormModal
        open={formOpen}
        editingItem={editingItem}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
