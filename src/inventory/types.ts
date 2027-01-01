export type StorageMode = 'dual' | 'display_only' | 'freezer_only';

export type ItemGroup =
  | 'mousse'
  | 'tiramisu'
  | 'bltm'
  | 'sukem'
  | 'lemon_butter'
  | 'bread_shell'
  | 'other';

export type TransactionType =
  | 'sale_quick'
  | 'kitchen_produce'
  | 'thaw_fill'
  | 'waste_gift'
  | 'audit_adjust';

export type ShiftType = 'morning' | 'evening';

export type ZoneType = 'display' | 'freezer' | 'both';

export type ReplenishmentStatus = 'urgent' | 'warning' | 'ok';

export type InventoryTab = 'stock' | 'kitchen' | 'reconcile' | 'reports' | 'settings';

export type ReconciliationStatus = 'not_reconciled' | 'matched' | 'discrepancy';

export interface InventoryItem {
  id: string;
  name: string;
  group: ItemGroup;
  unit: string;
  unitPrice: number;
  storageMode: StorageMode;
  displayQty: number;
  freezerQty: number;
  displayTarget: number;
  freezerMin: number;
  reorderThreshold: number | null;
  batchSize: number | null;
  trackFirstEmpty: boolean;
  emptiedAt: string | null;
  active: boolean;
  sortOrder: number;
  note: string;
}

export interface StockTransaction {
  id: string;
  timestamp: string;
  businessDate: string; // YYYY-MM-DD (local time)
  shift: ShiftType;
  itemId: string;
  itemName: string;
  type: TransactionType;
  zone: ZoneType;
  quantity: number;
  displayDelta: number;
  freezerDelta: number;
  unitPrice: number;
  shortageWarning: number;
  note: string;
  batchGroupId: string | null;
}

/**
 * Bản ghi đối soát cuối ngày cho 1 món theo mẫu ChotCa_TiemBanh_ChuanHoa.xlsx.
 * Lưu số bán từ KiotViet (đã gộp chung cả Grab/ShopeeFood), tồn thực đếm cuối ngày,
 * chênh lệch kho (Thực tế - Lý thuyết KiotViet) và lý do giải trình bắt buộc khi lệch ≠ 0.
 * KHÔNG trừ tồn kho thêm lần 2.
 */
export interface ReconciliationItemRecord {
  itemId: string;
  kiotvietSold: number;
  actualDisplay: number;
  actualFreezer: number;
  reason: string;
}

export interface DailyReconciliation {
  date: string; // YYYY-MM-DD
  savedAt: string;
  shift: ShiftType;
  staffMorning: string;
  staffEvening: string;
  shiftNote: string;
  entries: Record<string, ReconciliationItemRecord>;
}

export interface SaveReconciliationPayload {
  date: string;
  shift: ShiftType;
  staffMorning: string;
  staffEvening: string;
  shiftNote: string;
  syncActualToStock: boolean;
  entries: ReconciliationItemRecord[];
}

export interface ReplenishmentRecommendation {
  item: InventoryItem;
  status: ReplenishmentStatus;
  displayDeficit: number;
  thawFillQty: number;
  displayUnmet: number;
  freezerAfterThaw: number;
  kitchenProduceQty: number;
  kitchenProduceBatches: number | null;
  produceDestination: 'freezer' | 'display';
  priorityRank: number | null;
  actionSummary: string;
  needsAction: boolean;
}

export interface DailyItemRow {
  itemId: string;
  itemName: string;
  group: ItemGroup;
  unit: string;
  unitPrice: number;
  storageMode: StorageMode;
  openingDisplay: number;
  openingFreezer: number;
  openingTotal: number;
  producedQty: number;
  thawFillQty: number;
  soldQuick: number;
  kiotvietSold: number | null; // null nếu ngày đó chưa nhập đối soát KiotViet
  effectiveSold: number; // Ưu tiên kiotvietSold nếu đã chốt đối soát, ngược lại dùng soldQuick tạm tính
  wasteQty: number;
  wasteValue: number;
  auditNetDelta: number;
  theoreticalTotal: number; // openingTotal + producedQty - effectiveSold - wasteQty
  closingDisplay: number;
  closingFreezer: number;
  closingTotal: number;
  variance: number | null; // closingTotal - theoreticalTotal (chỉ tính khi đã có đối soát KiotViet)
  quickVsKiotDiff: number | null; // soldQuick - kiotvietSold
  reason: string;
  revenue: number;
  shortageWarning: number;
}

export interface DailyReportTotals {
  totalSold: number;
  soldKiotViet: number;
  soldQuick: number;
  totalRevenue: number;
  totalProduced: number;
  totalThawFill: number;
  totalWaste: number;
  totalWasteValue: number;
  discrepancyItemCount: number;
  netVariance: number;
  shortageCount: number;
}

export interface DailyReport {
  date: string;
  reconciled: boolean;
  reconciliationStale: boolean;
  reconciliationStatus: ReconciliationStatus;
  reconciliation: DailyReconciliation | null;
  rows: DailyItemRow[];
  transactions: StockTransaction[];
  totals: DailyReportTotals;
}

export interface MonthlyDaySummary {
  date: string;
  dayOfMonth: number;
  reconciled: boolean;
  reconciliationStatus: ReconciliationStatus;
  totalSold: number;
  totalRevenue: number;
  totalProduced: number;
  totalWaste: number;
  totalWasteValue: number;
  discrepancyItemCount: number;
  netVariance: number;
}

export interface MonthlyItemRank {
  itemId: string;
  itemName: string;
  group: ItemGroup;
  unit: string;
  unitPrice: number;
  totalSold: number;
  totalRevenue: number;
  totalProduced: number;
  totalWaste: number;
  totalWasteValue: number;
  wasteRatePct: number;
  discrepancyDays: number;
  avgPerActiveDay: number;
}

export interface MonthlyReportTotals {
  totalSold: number;
  totalRevenue: number;
  totalProduced: number;
  totalThawFill: number;
  totalWaste: number;
  totalWasteValue: number;
  wasteRatePct: number;
  reconciledDays: number;
  totalDiscrepancyItems: number;
}

export interface MonthlyReport {
  month: string; // YYYY-MM
  daysInMonth: number;
  activeDays: number;
  totals: MonthlyReportTotals;
  dailySeries: MonthlyDaySummary[];
  itemRankings: MonthlyItemRank[];
}

export interface InventoryState {
  schemaVersion: 2;
  updatedAt: string;
  activeShift: ShiftType;
  items: InventoryItem[];
  transactions: StockTransaction[];
  reconciliations: Record<string, DailyReconciliation>;
}

export interface BackupPayload {
  app: 'tiem-banh-ngo-inventory';
  exportedAt: string;
  state: InventoryState;
}

export interface UpsertItemInput {
  id?: string;
  name: string;
  group: ItemGroup;
  unit: string;
  unitPrice: number;
  storageMode: StorageMode;
  displayTarget: number;
  freezerMin: number;
  reorderThreshold: number | null;
  batchSize: number | null;
  trackFirstEmpty: boolean;
  note: string;
  initialDisplayQty?: number;
  initialFreezerQty?: number;
}

export const ITEM_GROUP_LABELS: Record<ItemGroup, string> = {
  mousse: 'Mousse',
  tiramisu: 'Tiramisu',
  bltm: 'Bông lan trứng muối',
  sukem: 'Bánh su kem',
  lemon_butter: 'Bánh bơ chanh vàng',
  bread_shell: 'Vỏ bánh mì (Cấp đông)',
  other: 'Bánh khác',
};

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  sale_quick: 'Trừ bán thực tại',
  kitchen_produce: 'Bếp nhập mới',
  thaw_fill: 'Rã đông fill tủ mát',
  waste_gift: 'Hủy / Tặng',
  audit_adjust: 'Kiểm kê chỉnh tồn',
};

export const SHIFT_LABELS: Record<ShiftType, string> = {
  morning: 'Ca Sáng',
  evening: 'Ca Tối',
};

export const QUICK_VARIANCE_REASONS: string[] = [
  'Bếp quên nhập phiếu giao bổ sung',
  'Quên bấm bill trên KiotViet',
  'Hủy / hỏng bánh chưa kịp ghi',
  'Tặng khách / thử mẫu chưa ghi',
  'Đếm nhầm tồn bàn giao ca trước',
  'Khách đổi vị tại quầy',
];
