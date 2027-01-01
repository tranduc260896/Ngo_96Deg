import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  History,
  ListChecks,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import {
  collectAllHistoryDates,
  DEFAULT_SPREADSHEET_URL,
} from '../storage/sheetsSync';
import {
  buildDailyCsv,
  buildDailyReport,
  buildMonthlyCsv,
  buildMonthlyReport,
  formatDailyZaloReport,
} from '../engine/reports';
import {
  formatCompactVnd,
  formatDateVi,
  formatMonthVi,
  formatTimeVi,
  formatVnd,
  getLocalDateString,
  getLocalMonthString,
  shiftDateString,
  shiftMonthString,
} from '../engine/dateUtils';
import {
  SHIFT_LABELS,
  TRANSACTION_TYPE_LABELS,
  type ReconciliationStatus,
} from '../types';

type ReportMode = 'history' | 'daily' | 'monthly';
type HistoryFilter = 'all' | 'discrepancy' | 'unreconciled' | 'matched';
type ChartMetric = 'sold' | 'revenue';

function getWeekdayVi(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const names = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  return names[dt.getDay()] ?? '';
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function ReconciliationStatusPill({
  status,
  discrepancyCount,
}: {
  status: ReconciliationStatus;
  discrepancyCount: number;
}) {
  if (status === 'matched') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#137333]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Đã chốt KiotViet · Khớp 100%</span>
      </span>
    );
  }
  if (status === 'discrepancy') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FDE8E8] border border-red-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#B91C1C]">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Đã chốt · Lệch {discrepancyCount} món</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-amber-200 px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Chưa đối soát KiotViet (tạm tính)</span>
    </span>
  );
}

interface ReportsViewProps {
  onOpenReconcile?: (dateStr: string) => void;
}

export function ReportsView({ onOpenReconcile }: ReportsViewProps) {
  const { state, recommendations, undoAction, showNotice } = useInventory();
  const [mode, setMode] = useState<ReportMode>('history');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateString());
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getLocalMonthString());
  const [chartMetric, setChartMetric] = useState<ChartMetric>('revenue');
  const [copiedDaily, setCopiedDaily] = useState(false);

  const dailyReport = useMemo(
    () => buildDailyReport(state, selectedDate),
    [state, selectedDate]
  );

  const monthlyReport = useMemo(
    () => buildMonthlyReport(state, selectedMonth),
    [state, selectedMonth]
  );

  const prevMonthStr = useMemo(
    () => shiftMonthString(selectedMonth, -1),
    [selectedMonth]
  );
  const prevMonthActiveDays = useMemo(
    () => buildMonthlyReport(state, prevMonthStr).activeDays,
    [state, prevMonthStr]
  );

  const handleCopyDailyZalo = async () => {
    const msg = formatDailyZaloReport(dailyReport, recommendations);
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedDaily(true);
      showNotice('Đã sao chép Báo cáo Chốt ca chuẩn Zalo!', 'success');
      window.setTimeout(() => setCopiedDaily(false), 2500);
    } catch {
      showNotice('Trình duyệt không cho sao chép tự động.', 'warning');
    }
  };

  const handleExportDailyCsv = () => {
    const csv = buildDailyCsv(dailyReport);
    downloadTextFile(
      `bao-cao-chot-ca-${selectedDate}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
    showNotice(`Đã tải xuống báo cáo ngày ${formatDateVi(selectedDate)} (CSV Excel).`, 'success');
  };

  const handleExportMonthlyCsv = () => {
    const csv = buildMonthlyCsv(monthlyReport);
    downloadTextFile(
      `bao-cao-thang-${selectedMonth}.csv`,
      csv,
      'text/csv;charset=utf-8;'
    );
    showNotice(`Đã tải xuống báo cáo ${formatMonthVi(selectedMonth)} (CSV Excel).`, 'success');
  };

  const jumpToDay = (dateStr: string) => {
    setSelectedDate(dateStr);
    setMode('daily');
  };

  const maxChartVal = useMemo(() => {
    const vals = monthlyReport.dailySeries.map((d) =>
      chartMetric === 'revenue' ? d.totalRevenue : d.totalSold
    );
    return Math.max(1, ...vals);
  }, [monthlyReport, chartMetric]);

  const discrepancyRows = useMemo(
    () => dailyReport.rows.filter((r) => r.variance !== null && r.variance !== 0),
    [dailyReport]
  );

  // Danh sách toàn bộ lịch sử từng ngày (từ mới nhất đến cũ nhất)
  const historyList = useMemo(() => {
    const dates = collectAllHistoryDates(state);
    return dates.map((dateStr) => {
      const rep = buildDailyReport(state, dateStr);
      const reasons = rep.rows
        .filter((r) => r.variance !== null && r.variance !== 0 && r.reason)
        .map((r) => `${r.itemName}: ${r.reason}`);
      return {
        date: dateStr,
        weekday: getWeekdayVi(dateStr),
        report: rep,
        reasons,
      };
    });
  }, [state]);

  const filteredHistory = useMemo(() => {
    return historyList.filter((item) => {
      if (historyFilter === 'all') return true;
      if (historyFilter === 'discrepancy') {
        return item.report.reconciliationStatus === 'discrepancy';
      }
      if (historyFilter === 'unreconciled') {
        return item.report.reconciliationStatus === 'not_reconciled';
      }
      return item.report.reconciliationStatus === 'matched';
    });
  }, [historyList, historyFilter]);

  return (
    <div className="space-y-4">
      {/* Mode Switcher: History | Daily | Monthly */}
      <div className="rounded-2xl bg-[#F6EEDC] border border-[#E6D7BE] p-1.5 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setMode('history')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'history'
              ? 'bg-[#801C28] text-[#FDF9EE] shadow-xs'
              : 'text-[#6B4C4F] hover:text-[#2E1416]'
          }`}
        >
          <ListChecks className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Lịch sử ({historyList.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('daily')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'daily'
              ? 'bg-[#801C28] text-[#FDF9EE] shadow-xs'
              : 'text-[#6B4C4F] hover:text-[#2E1416]'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Theo Ngày</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('monthly')}
          className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'monthly'
              ? 'bg-[#801C28] text-[#FDF9EE] shadow-xs'
              : 'text-[#6B4C4F] hover:text-[#2E1416]'
          }`}
        >
          <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Theo Tháng</span>
        </button>
      </div>

      {/* ========================= ALL DAILY HISTORY ========================= */}
      {mode === 'history' && (
        <div className="space-y-3.5">
          <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#2E1416]">
                  Lịch sử chốt ca từng ngày
                </h2>
                <p className="text-xs text-[#6B4C4F] mt-0.5">
                  Chạm vào ngày bất kỳ để mở chi tiết tồn đầu, bán KiotViet, lệch kho và giải trình.
                </p>
              </div>
              <a
                href={DEFAULT_SPREADSHEET_URL}
                target="_blank"
                rel="noreferrer"
                className="min-h-[40px] px-3 rounded-xl bg-[#E6F4EA] border border-emerald-200 text-[#137333] text-xs font-extrabold inline-flex items-center gap-1.5 hover:bg-emerald-100 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Mở Google Sheet</span>
              </a>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Tất cả (${historyList.length})` },
                  {
                    id: 'discrepancy',
                    label: `Có lệch kho (${historyList.filter((h) => h.report.reconciliationStatus === 'discrepancy').length})`,
                  },
                  {
                    id: 'unreconciled',
                    label: `Chưa chốt (${historyList.filter((h) => h.report.reconciliationStatus === 'not_reconciled').length})`,
                  },
                  {
                    id: 'matched',
                    label: `Khớp 100% (${historyList.filter((h) => h.report.reconciliationStatus === 'matched').length})`,
                  },
                ] as const
              ).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setHistoryFilter(chip.id)}
                  className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold transition-colors ${
                    historyFilter === chip.id
                      ? 'bg-[#801C28] text-[#FDF9EE] border-[#801C28]'
                      : 'bg-[#FDF9EE] text-[#6B4C4F] border-[#E6D7BE] hover:text-[#2E1416]'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-8 text-center space-y-2">
              <Calendar className="w-10 h-10 text-[#801C28]/50 mx-auto" aria-hidden="true" />
              <p className="text-sm font-bold text-[#2E1416]">
                {historyList.length === 0
                  ? 'Chưa có lịch sử ngày nào được ghi nhận'
                  : 'Không có ngày nào khớp bộ lọc hiện tại'}
              </p>
              <p className="text-xs text-[#6B4C4F]">
                Khi phát sinh thao tác kho hoặc lưu đối soát cuối ngày, lịch sử từng ngày sẽ tự động xuất hiện tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredHistory.map(({ date, weekday, report, reasons }) => (
                <div
                  key={date}
                  className={`rounded-2xl bg-white border p-4 shadow-xs space-y-2.5 ${
                    report.reconciliationStatus === 'discrepancy'
                      ? 'border-red-300'
                      : 'border-[#E6D7BE]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-[#2E1416]">
                          {weekday}, {formatDateVi(date)}
                        </h3>
                        <ReconciliationStatusPill
                          status={report.reconciliationStatus}
                          discrepancyCount={report.totals.discrepancyItemCount}
                        />
                      </div>
                      <p className="text-xs text-[#6B4C4F] mt-1">
                        Bán: <strong className="text-[#2E1416]">{report.totals.totalSold}</strong> bánh · Bếp giao:{' '}
                        <strong className="text-emerald-700">+{report.totals.totalProduced}</strong> · Hủy:{' '}
                        <strong className="text-red-700">{report.totals.totalWaste}</strong>
                        {report.reconciliation?.staffEvening
                          ? ` · Chốt ca: ${report.reconciliation.staffEvening}`
                          : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-extrabold text-[#801C28] tabular-nums">
                        {formatVnd(report.totals.totalRevenue)}
                      </p>
                      <p className="text-[11px] text-[#6B4C4F]">
                        {report.transactions.length} thao tác kho
                      </p>
                    </div>
                  </div>

                  {reasons.length > 0 && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900 space-y-0.5">
                      {reasons.map((r, i) => (
                        <p key={i} className="font-medium">
                          • {r}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => jumpToDay(date)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold hover:bg-[#9A2332] transition-colors"
                    >
                      Xem chi tiết ngày →
                    </button>
                    {onOpenReconcile && (
                      <button
                        type="button"
                        onClick={() => onOpenReconcile(date)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-xs font-bold text-[#2E1416] hover:bg-[#EDE1C7] transition-colors"
                      >
                        {report.reconciled ? 'Sửa đối soát' : 'Đối soát KiotViet'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================= DAILY REPORT ========================= */}
      {mode === 'daily' && (
        <div className="space-y-4">
          {/* Date Selector & Export Actions */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Ngày trước"
                  onClick={() => setSelectedDate((d) => shiftDateString(d, -1))}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] flex items-center justify-center text-[#801C28] hover:bg-[#F6EEDC]"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  aria-label="Chọn ngày xem báo cáo"
                  className="min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-sm font-bold text-[#2E1416]"
                />
                <button
                  type="button"
                  aria-label="Ngày sau"
                  onClick={() => setSelectedDate((d) => shiftDateString(d, 1))}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] flex items-center justify-center text-[#801C28] hover:bg-[#F6EEDC]"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(getLocalDateString())}
                  className="min-h-[44px] px-3 rounded-xl bg-[#F6EEDC] text-xs font-bold text-[#801C28] hover:bg-[#EDE1C7]"
                >
                  Hôm nay
                </button>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCopyDailyZalo}
                  className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-[#801C28] text-[#FDF9EE] text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:bg-[#9A2332]"
                >
                  {copiedDaily ? (
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{copiedDaily ? 'Đã chép Zalo' : 'Copy Zalo'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportDailyCsv}
                  className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-[#E5B53A] text-[#3B0D12] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#ECC454]"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Xuất CSV</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE4D0]">
              <div className="flex flex-wrap items-center gap-2">
                <ReconciliationStatusPill
                  status={dailyReport.reconciliationStatus}
                  discrepancyCount={dailyReport.totals.discrepancyItemCount}
                />
                {(!dailyReport.reconciled || dailyReport.reconciliationStale) &&
                  onOpenReconcile && (
                    <button
                      type="button"
                      onClick={() => onOpenReconcile(selectedDate)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#801C28]/10 text-[#801C28] text-[11px] font-extrabold hover:bg-[#801C28]/20 transition-colors"
                    >
                      {dailyReport.reconciliationStale
                        ? 'Cập nhật đối soát →'
                        : 'Đối soát KiotViet ngay →'}
                    </button>
                  )}
              </div>
              {dailyReport.reconciliation && (
                <p className="text-[11px] text-[#6B4C4F]">
                  {dailyReport.reconciliation.staffMorning &&
                    `Sáng: ${dailyReport.reconciliation.staffMorning}`}
                  {dailyReport.reconciliation.staffMorning &&
                    dailyReport.reconciliation.staffEvening &&
                    ' · '}
                  {dailyReport.reconciliation.staffEvening &&
                    `Tối: ${dailyReport.reconciliation.staffEvening}`}
                </p>
              )}
            </div>
          </div>

          {/* 4 KPI Cards (Chuẩn ChotCa_TiemBanh_ChuanHoa.xlsx) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                {dailyReport.reconciled ? 'Bán KiotViet' : 'Trừ trong ca'}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#2E1416] tabular-nums">
                {dailyReport.totals.totalSold}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                {dailyReport.reconciled
                  ? `Bấm nhanh trong ca: ${dailyReport.totals.soldQuick}`
                  : 'Đã gồm tại quầy + App'}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Doanh thu niêm yết
              </p>
              <p className="mt-1 text-base sm:text-2xl font-extrabold text-[#801C28] tabular-nums tracking-tight leading-snug">
                {formatVnd(dailyReport.totals.totalRevenue)}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                Ngày {formatDateVi(selectedDate)}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Bánh hủy / Tặng
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-800 tabular-nums">
                {dailyReport.totals.totalWaste}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5 truncate">
                Giá trị: {formatVnd(dailyReport.totals.totalWasteValue)}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Lệch kho cuối ngày
              </p>
              <p
                className={`mt-1 text-2xl font-extrabold tabular-nums ${
                  dailyReport.totals.discrepancyItemCount > 0
                    ? 'text-red-700'
                    : 'text-emerald-700'
                }`}
              >
                {dailyReport.reconciled
                  ? `${dailyReport.totals.discrepancyItemCount} món`
                  : '—'}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                {dailyReport.reconciled
                  ? dailyReport.totals.discrepancyItemCount === 0
                    ? 'Khớp 100% với KiotViet'
                    : `Tổng chênh: ${dailyReport.totals.netVariance > 0 ? `+${dailyReport.totals.netVariance}` : dailyReport.totals.netVariance}`
                  : 'Vào tab Đối soát để chốt'}
              </p>
            </div>
          </div>

          {/* Discrepancy & Explanation Summary Box */}
          {discrepancyRows.length > 0 && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-red-800 inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>Danh sách món lệch kho &amp; giải trình ({discrepancyRows.length})</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-red-950">
                {discrepancyRows.map((r) => (
                  <li
                    key={r.itemId}
                    className="rounded-xl bg-white/80 border border-red-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold">{r.itemName}: </span>
                      <span
                        className={`font-extrabold ${
                          (r.variance ?? 0) > 0 ? 'text-amber-800' : 'text-red-700'
                        }`}
                      >
                        {(r.variance ?? 0) > 0
                          ? `Thừa +${r.variance}`
                          : `Thiếu ${r.variance}`}{' '}
                        {r.unit}
                      </span>
                    </div>
                    <span className="text-[#6B4C4F] italic">
                      Giải trình: {r.reason || '(Chưa ghi)'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Daily Itemized Reconciliation Table (MAU_CHOT_CA layout) */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#F6EEDC] border-b border-[#E6D7BE] flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#801C28]">
                Bảng đối soát kho &amp; bán hàng ngày {formatDateVi(selectedDate)}
              </h3>
              <span className="text-[11px] font-semibold text-[#6B4C4F]">
                Vuốt ngang để xem đủ cột
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="bg-[#FDF9EE] border-b border-[#E6D7BE] text-[11px] font-bold text-[#6B4C4F] uppercase">
                    <th className="py-2.5 px-3 sticky left-0 bg-[#FDF9EE] z-10">Món bánh</th>
                    <th className="py-2.5 px-2 text-center">Tồn đầu (M/Đ)</th>
                    <th className="py-2.5 px-2 text-center">Bếp giao</th>
                    <th className="py-2.5 px-2 text-center">Bấm nhanh</th>
                    <th className="py-2.5 px-2 text-center bg-[#E8F4FD] text-[#0B3D91]">
                      Bán KiotViet
                    </th>
                    <th className="py-2.5 px-2 text-center">Hủy</th>
                    <th className="py-2.5 px-2 text-center">Lý thuyết</th>
                    <th className="py-2.5 px-2 text-center bg-[#FFF8E1] text-[#7A4F08]">
                      Thực tế (M/Đ)
                    </th>
                    <th className="py-2.5 px-2 text-center">Lệch kho</th>
                    <th className="py-2.5 px-3 text-right">Doanh thu</th>
                    <th className="py-2.5 px-3">Giải trình</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE4D0]">
                  {dailyReport.rows.map((r) => {
                    const fmtPair = (d: number, f: number) =>
                      r.storageMode === 'dual'
                        ? `${d} / ${f}`
                        : r.storageMode === 'freezer_only'
                          ? `— / ${f}`
                          : `${d} / —`;

                    return (
                      <tr key={r.itemId} className="hover:bg-[#FFFDF6]">
                        <td className="py-2.5 px-3 font-bold text-[#2E1416] sticky left-0 bg-white">
                          {r.itemName}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums text-[#6B4C4F]">
                          {fmtPair(r.openingDisplay, r.openingFreezer)}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-semibold text-emerald-700">
                          {r.producedQty > 0 ? `+${r.producedQty}` : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums text-[#6B4C4F]">
                          {r.soldQuick > 0 ? r.soldQuick : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-extrabold text-[#0B3D91] bg-[#E8F4FD]/45">
                          {r.kiotvietSold !== null ? r.kiotvietSold : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums text-red-700">
                          {r.wasteQty > 0 ? r.wasteQty : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-semibold text-[#2E1416]">
                          {r.theoreticalTotal}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-extrabold text-[#7A4F08] bg-[#FFF8E1]/50">
                          {fmtPair(r.closingDisplay, r.closingFreezer)}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-extrabold">
                          {r.variance === null ? (
                            <span className="text-[#6B4C4F]">—</span>
                          ) : r.variance === 0 ? (
                            <span className="text-[#137333]">0</span>
                          ) : r.variance > 0 ? (
                            <span className="rounded bg-[#FEF3C7] text-[#92400E] px-1.5 py-0.5">
                              +{r.variance}
                            </span>
                          ) : (
                            <span className="rounded bg-[#FDE8E8] text-[#B91C1C] px-1.5 py-0.5">
                              {r.variance}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#801C28]">
                          {r.revenue > 0 ? formatVnd(r.revenue) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-[#6B4C4F] max-w-[200px] truncate">
                          {r.reason || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-[#F6EEDC] border-t-2 border-[#801C28]/25 font-extrabold text-[#2E1416]">
                    <td className="py-2.5 px-3 sticky left-0 bg-[#F6EEDC]">TỔNG CỘNG</td>
                    <td className="py-2.5 px-2 text-center">—</td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-emerald-800">
                      +{dailyReport.totals.totalProduced}
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums">
                      {dailyReport.totals.soldQuick}
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-[#0B3D91]">
                      {dailyReport.reconciled ? dailyReport.totals.soldKiotViet : '—'}
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-red-800">
                      {dailyReport.totals.totalWaste}
                    </td>
                    <td className="py-2.5 px-2 text-center">—</td>
                    <td className="py-2.5 px-2 text-center">—</td>
                    <td className="py-2.5 px-2 text-center tabular-nums">
                      {dailyReport.reconciled
                        ? dailyReport.totals.netVariance > 0
                          ? `+${dailyReport.totals.netVariance}`
                          : dailyReport.totals.netVariance
                        : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[#801C28]">
                      {formatVnd(dailyReport.totals.totalRevenue)}
                    </td>
                    <td className="py-2.5 px-3 text-[11px]">
                      Hủy: {formatVnd(dailyReport.totals.totalWasteValue)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Transaction History Log */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#F6EEDC] border-b border-[#E6D7BE] flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#801C28] inline-flex items-center gap-1.5">
                <History className="w-4 h-4" aria-hidden="true" />
                <span>Nhật ký thao tác kho trong ngày ({dailyReport.transactions.length})</span>
              </h3>
            </div>

            {dailyReport.transactions.length === 0 ? (
              <p className="p-5 text-center text-xs text-[#6B4C4F]">
                Chưa có giao dịch kho nào trong ngày {formatDateVi(selectedDate)}.
              </p>
            ) : (
              <ul className="divide-y divide-[#EFE4D0]">
                {dailyReport.transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[#2E1416]">{tx.itemName}</span>
                        <span className="rounded-md bg-[#F6EEDC] px-2 py-0.5 text-[10px] font-bold text-[#801C28]">
                          {TRANSACTION_TYPE_LABELS[tx.type]} · {tx.quantity}
                        </span>
                        <span className="text-[11px] text-[#6B4C4F]">
                          {formatTimeVi(tx.timestamp)} · {SHIFT_LABELS[tx.shift]}
                        </span>
                      </div>
                      {tx.note && (
                        <p className="text-[11px] text-[#6B4C4F] mt-0.5 truncate">{tx.note}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => undoAction(tx.id)}
                      aria-label={`Hoàn tác giao dịch ${tx.itemName}`}
                      title="Hoàn tác dòng này"
                      className="min-h-[40px] px-2.5 rounded-lg border border-[#E6D7BE] text-[11px] font-bold text-[#6B4C4F] hover:text-[#801C28] hover:border-[#801C28]/40 inline-flex items-center gap-1 shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hủy dòng</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* ========================= MONTHLY REPORT (TONG_HOP layout) ========================= */}
      {mode === 'monthly' && (
        <div className="space-y-4">
          {/* Month Selector & Export */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Tháng trước"
                onClick={() => setSelectedMonth((m) => shiftMonthString(m, -1))}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] flex items-center justify-center text-[#801C28] hover:bg-[#F6EEDC]"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Chọn tháng xem báo cáo"
                className="min-h-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] px-3 text-sm font-bold text-[#2E1416]"
              />
              <button
                type="button"
                aria-label="Tháng sau"
                onClick={() => setSelectedMonth((m) => shiftMonthString(m, 1))}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FDF9EE] border border-[#E6D7BE] flex items-center justify-center text-[#801C28] hover:bg-[#F6EEDC]"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {prevMonthActiveDays > 0 && monthlyReport.activeDays <= 2 && (
                <button
                  type="button"
                  onClick={() => setSelectedMonth(prevMonthStr)}
                  className="flex-1 sm:flex-none min-h-[44px] px-3 rounded-xl bg-[#F6EEDC] border border-[#E6D7BE] text-[#801C28] text-xs font-bold hover:bg-[#EDE1C7]"
                >
                  Xem {formatMonthVi(prevMonthStr)} ({prevMonthActiveDays} ngày)
                </button>
              )}
              <button
                type="button"
                onClick={handleExportMonthlyCsv}
                className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#E5B53A] text-[#3B0D12] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#ECC454]"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Xuất CSV {formatMonthVi(selectedMonth)}</span>
              </button>
            </div>
          </div>

          {/* 4 Monthly KPI Cards (TONG_HOP dashboard style) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Doanh thu tháng
              </p>
              <p className="mt-1 text-base sm:text-2xl font-extrabold text-[#801C28] tabular-nums tracking-tight leading-snug">
                {formatVnd(monthlyReport.totals.totalRevenue)}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5 truncate">
                TB:{' '}
                {monthlyReport.activeDays > 0
                  ? formatVnd(
                      monthlyReport.totals.totalRevenue / monthlyReport.activeDays
                    )
                  : '0đ'}
                /ngày
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Tổng bánh bán
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#2E1416] tabular-nums">
                {monthlyReport.totals.totalSold}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                {monthlyReport.totals.reconciledDays}/{monthlyReport.activeDays} ngày đã chốt KiotViet
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Bánh hủy ({monthlyReport.totals.wasteRatePct}%)
              </p>
              <p className="mt-1 text-base sm:text-2xl font-extrabold text-amber-800 tabular-nums tracking-tight leading-snug">
                {formatVnd(monthlyReport.totals.totalWasteValue)}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                Tổng hủy: {monthlyReport.totals.totalWaste} bánh
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#E6D7BE] p-3.5 shadow-xs">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B4C4F]">
                Số lượt lệch kho
              </p>
              <p
                className={`mt-1 text-2xl font-extrabold tabular-nums ${
                  monthlyReport.totals.totalDiscrepancyItems > 0
                    ? 'text-red-700'
                    : 'text-emerald-700'
                }`}
              >
                {monthlyReport.totals.totalDiscrepancyItems}
              </p>
              <p className="text-[11px] text-[#6B4C4F] mt-0.5">
                Bếp giao: +{monthlyReport.totals.totalProduced} bánh
              </p>
            </div>
          </div>

          {/* Interactive SVG Daily Trend Chart */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#801C28] inline-flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
                <span>Biểu đồ theo ngày — {formatMonthVi(selectedMonth)}</span>
              </h3>
              <div className="inline-flex rounded-xl bg-[#F6EEDC] p-1 border border-[#E6D7BE]">
                <button
                  type="button"
                  onClick={() => setChartMetric('revenue')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold ${
                    chartMetric === 'revenue'
                      ? 'bg-[#801C28] text-[#FDF9EE]'
                      : 'text-[#6B4C4F]'
                  }`}
                >
                  Doanh thu
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric('sold')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold ${
                    chartMetric === 'sold'
                      ? 'bg-[#801C28] text-[#FDF9EE]'
                      : 'text-[#6B4C4F]'
                  }`}
                >
                  Số lượng
                </button>
              </div>
            </div>

            {monthlyReport.activeDays === 0 ? (
              <p className="py-10 text-center text-xs text-[#6B4C4F]">
                Chưa có dữ liệu giao dịch trong {formatMonthVi(selectedMonth)}.
              </p>
            ) : (
              <div className="overflow-x-auto pb-1">
                <svg
                  viewBox={`0 0 ${Math.max(680, monthlyReport.daysInMonth * 28 + 20)} 194`}
                  className="w-full min-w-[680px] h-48"
                  role="img"
                  aria-label={`Biểu đồ ${chartMetric === 'revenue' ? 'doanh thu' : 'số lượng bánh bán'} theo ngày trong ${formatMonthVi(selectedMonth)}`}
                >
                  <line
                    x1={10}
                    y1={155}
                    x2={Math.max(670, monthlyReport.daysInMonth * 28 + 10)}
                    y2={155}
                    stroke="#E6D7BE"
                    strokeWidth={1.5}
                  />
                  {monthlyReport.dailySeries.map((day, idx) => {
                    const value =
                      chartMetric === 'revenue' ? day.totalRevenue : day.totalSold;
                    const barHeight =
                      value > 0 ? Math.max(6, (value / maxChartVal) * 116) : 2;
                    const x = 14 + idx * 28;
                    const y = 155 - barHeight;
                    const fill =
                      day.discrepancyItemCount > 0
                        ? '#B91C1C'
                        : value > 0
                          ? '#801C28'
                          : '#EFE4D0';

                    return (
                      <g
                        key={day.date}
                        className="cursor-pointer"
                        onClick={() => jumpToDay(day.date)}
                      >
                        <title>
                          {`Ngày ${formatDateVi(day.date)}: ${day.totalSold} bánh · ${formatVnd(day.totalRevenue)}${
                            day.discrepancyItemCount > 0
                              ? ` · Lệch ${day.discrepancyItemCount} món`
                              : ''
                          }`}
                        </title>
                        <rect
                          x={x}
                          y={y}
                          width={16}
                          height={barHeight}
                          rx={4}
                          fill={fill}
                        />
                        {value > 0 && (
                          <text
                            x={x + 8}
                            y={y - 6}
                            textAnchor="middle"
                            fontSize={8}
                            fontWeight={700}
                            fill="#5A1019"
                          >
                            {chartMetric === 'revenue'
                              ? formatCompactVnd(value)
                              : value}
                          </text>
                        )}
                        <text
                          x={x + 8}
                          y={174}
                          textAnchor="middle"
                          fontSize={9}
                          fill="#6B4C4F"
                        >
                          {day.dayOfMonth}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                <p className="text-[11px] text-[#6B4C4F] mt-1">
                  Mẹo: Chạm vào cột ngày bất kỳ để mở chi tiết Đối soát &amp; Giải trình ngày đó.
                </p>
              </div>
            )}
          </div>

          {/* Product Performance & Waste Table (TONG_HOP Section 2) */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#F6EEDC] border-b border-[#E6D7BE]">
              <h3 className="text-sm font-extrabold text-[#801C28] inline-flex items-center gap-1.5">
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>Hiệu quả bán hàng &amp; Tỷ lệ hủy theo từng loại bánh</span>
              </h3>
            </div>

            {monthlyReport.itemRankings.length === 0 ? (
              <p className="p-5 text-center text-xs text-[#6B4C4F]">
                Chưa có số liệu bán hàng trong tháng này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse min-w-[660px]">
                  <thead>
                    <tr className="bg-[#FDF9EE] border-b border-[#E6D7BE] text-[11px] font-bold text-[#6B4C4F] uppercase">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-2">Tên bánh</th>
                      <th className="py-2.5 px-2 text-center">Bếp giao</th>
                      <th className="py-2.5 px-2 text-center">Tổng bán</th>
                      <th className="py-2.5 px-2 text-center">TB/ngày</th>
                      <th className="py-2.5 px-2 text-center">Hủy (%)</th>
                      <th className="py-2.5 px-2 text-right">Giá trị hủy</th>
                      <th className="py-2.5 px-3 text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE4D0]">
                    {monthlyReport.itemRankings.map((item, idx) => (
                      <tr key={item.itemId} className="hover:bg-[#FFFDF6]">
                        <td className="py-2.5 px-3 font-extrabold text-[#801C28]">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-2 font-bold text-[#2E1416]">
                          {item.itemName}
                          {item.discrepancyDays > 0 && (
                            <span className="ml-1.5 rounded bg-red-100 text-red-700 px-1.5 py-0.5 text-[10px] font-bold">
                              Lệch {item.discrepancyDays} ngày
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums text-emerald-700 font-semibold">
                          +{item.totalProduced}
                        </td>
                        <td className="py-2.5 px-2 text-center font-extrabold tabular-nums text-[#2E1416]">
                          {item.totalSold} {item.unit}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums font-semibold text-[#6B4C4F]">
                          {item.avgPerActiveDay}
                        </td>
                        <td className="py-2.5 px-2 text-center tabular-nums text-red-700 font-semibold">
                          {item.totalWaste > 0
                            ? `${item.totalWaste} (${item.wasteRatePct}%)`
                            : '—'}
                        </td>
                        <td className="py-2.5 px-2 text-right tabular-nums text-amber-800">
                          {item.totalWasteValue > 0
                            ? formatVnd(item.totalWasteValue)
                            : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#801C28]">
                          {formatVnd(item.totalRevenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Daily Breakdown List (TONG_HOP Section 1) */}
          <div className="rounded-2xl bg-white border border-[#E6D7BE] overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-[#F6EEDC] border-b border-[#E6D7BE]">
              <h3 className="text-sm font-extrabold text-[#801C28]">
                Theo dõi chốt ca từng ngày trong {formatMonthVi(selectedMonth)}
              </h3>
            </div>
            {monthlyReport.activeDays === 0 ? (
              <p className="p-5 text-center text-xs text-[#6B4C4F]">
                Chưa có ngày nào phát sinh giao dịch trong tháng này.
              </p>
            ) : (
              <div className="divide-y divide-[#EFE4D0]">
                {monthlyReport.dailySeries
                  .filter(
                    (d) =>
                      d.totalSold > 0 ||
                      d.totalProduced > 0 ||
                      d.totalWaste > 0 ||
                      d.reconciled
                  )
                  .reverse()
                  .map((day) => (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => jumpToDay(day.date)}
                      className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFFDF6] transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#2E1416]">
                            Ngày {formatDateVi(day.date)}
                          </span>
                          <ReconciliationStatusPill
                            status={day.reconciliationStatus}
                            discrepancyCount={day.discrepancyItemCount}
                          />
                        </div>
                        <p className="text-xs text-[#6B4C4F]">
                          Bán: <strong>{day.totalSold}</strong> · Bếp giao: +{day.totalProduced}
                          {day.totalWaste > 0
                            ? ` · Hủy: ${day.totalWaste} (${formatVnd(day.totalWasteValue)})`
                            : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-[#801C28] tabular-nums">
                          {formatVnd(day.totalRevenue)}
                        </p>
                        <span className="text-[11px] font-semibold text-[#6B4C4F]">
                          Xem chi tiết →
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
