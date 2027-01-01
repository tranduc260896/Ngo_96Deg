import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  InventoryState,
  ReplenishmentRecommendation,
  SaveReconciliationPayload,
  ShiftType,
  UpsertItemInput,
} from '../types';
import {
  applyAuditAdjust,
  applyKitchenProduce,
  applyQuickDeduct,
  applySaveReconciliation,
  applySetActiveShift,
  applyThawAndFill,
  applyToggleItemActive,
  applyUndo,
  applyUpsertItem,
  applyWasteOrGift,
  createBackupJson,
  loadInventoryState,
  saveInventoryState,
  validateAndParseBackup,
} from '../storage/inventoryStore';
import {
  fetchStateFromSheets,
  getConfiguredWebAppUrl,
  isValidAppsScriptUrl,
  pushStateToSheets,
  saveConfiguredWebAppUrl,
  type CloudSyncStatus,
} from '../storage/sheetsSync';
import { createInitialInventoryState, createSampleDemoState } from '../data/defaultCatalog';
import { computeReplenishmentList } from '../engine/replenishment';

export interface ToastNotice {
  id: number;
  message: string;
  tone: 'success' | 'warning' | 'error';
  undoToken?: string;
}

interface InventoryContextValue {
  state: InventoryState;
  recommendations: ReplenishmentRecommendation[];
  recommendationById: Map<string, ReplenishmentRecommendation>;
  actionNeededCount: number;
  toast: ToastNotice | null;
  dismissToast: () => void;
  showNotice: (message: string, tone?: ToastNotice['tone'], undoToken?: string) => void;
  setActiveShift: (shift: ShiftType) => void;
  quickDeduct: (itemId: string, qty?: number) => void;
  saveReconciliation: (payload: SaveReconciliationPayload) => { ok: boolean; error?: string };
  thawAndFill: (itemId: string, qty: number, note?: string) => { ok: boolean; error?: string };
  produceKitchen: (
    itemId: string,
    qty: number,
    destination?: 'freezer' | 'display',
    note?: string
  ) => { ok: boolean; error?: string };
  recordWasteOrGift: (
    itemId: string,
    zone: 'display' | 'freezer',
    qty: number,
    note: string
  ) => { ok: boolean; error?: string };
  auditAdjustStock: (
    itemId: string,
    nextDisplay: number,
    nextFreezer: number,
    note: string
  ) => { ok: boolean; error?: string };
  undoAction: (token: string) => void;
  upsertItem: (input: UpsertItemInput) => { ok: boolean; error?: string };
  toggleItemActive: (itemId: string) => void;
  exportBackup: () => string;
  importBackup: (rawJson: string) => { ok: boolean; error?: string };
  loadDemoData: () => void;
  resetDefaultData: () => void;
  // Google Sheets 2-way Sync
  sheetsWebAppUrl: string;
  syncStatus: CloudSyncStatus;
  lastSyncedAt: string | null;
  syncError: string | null;
  configureSheetsUrl: (url: string) => Promise<{ ok: boolean; error?: string }>;
  disconnectSheets: () => void;
  pullFromSheets: (silent?: boolean) => Promise<{ ok: boolean; error?: string }>;
  pushToSheetsNow: (silent?: boolean) => Promise<{ ok: boolean; error?: string }>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<InventoryState>(() => loadInventoryState());
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [sheetsWebAppUrl, setSheetsWebAppUrl] = useState<string>(() =>
    getConfiguredWebAppUrl()
  );
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>(() =>
    getConfiguredWebAppUrl() ? 'synced' : 'local_only'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const skipNextAutoPushRef = useRef(true);
  const pushTimerRef = useRef<number | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveInventoryState(state);
  }, [state]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showNotice = useCallback(
    (message: string, tone: ToastNotice['tone'] = 'success', undoToken?: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone, undoToken });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, undoToken ? 5500 : 3800);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (pushTimerRef.current !== null) window.clearTimeout(pushTimerRef.current);
    };
  }, []);

  // Kéo dữ liệu mới nhất từ Google Sheets
  const pullFromSheets = useCallback(
    async (silent = false) => {
      const url = sheetsWebAppUrl.trim();
      if (!url) {
        return { ok: false, error: 'Chưa cấu hình URL Google Apps Script.' };
      }
      setSyncStatus('syncing');
      setSyncError(null);
      const res = await fetchStateFromSheets(url);
      if (!res.ok || !res.state) {
        setSyncStatus('error');
        setSyncError(res.error ?? 'Không thể tải dữ liệu từ Google Sheets.');
        if (!silent) showNotice(res.error ?? 'Lỗi đồng bộ Google Sheets.', 'error');
        return { ok: false, error: res.error };
      }

      // Chỉ ghi đè local nếu bản trên Sheet có dữ liệu (items > 0) và mới hơn hoặc khi người dùng chủ động kéo
      const remoteHasHistory =
        res.state.transactions.length > 0 ||
        Object.keys(res.state.reconciliations).length > 0;
      const localHasHistory =
        stateRef.current.transactions.length > 0 ||
        Object.keys(stateRef.current.reconciliations).length > 0;

      if (!silent || remoteHasHistory || !localHasHistory) {
        skipNextAutoPushRef.current = true;
        setState(res.state);
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      if (!silent) {
        showNotice('Đã tải dữ liệu mới nhất từ Google Sheets!', 'success');
      }
      return { ok: true };
    },
    [sheetsWebAppUrl, showNotice]
  );

  // Đẩy dữ liệu hiện tại lên Google Sheets
  const pushToSheetsNow = useCallback(
    async (silent = false) => {
      const url = sheetsWebAppUrl.trim();
      if (!url) {
        return { ok: false, error: 'Chưa cấu hình URL Google Apps Script.' };
      }
      setSyncStatus('syncing');
      setSyncError(null);
      const res = await pushStateToSheets(url, stateRef.current);
      if (!res.ok) {
        setSyncStatus('error');
        setSyncError(res.error ?? 'Lỗi ghi dữ liệu lên Google Sheets.');
        if (!silent) showNotice(res.error ?? 'Lỗi gửi dữ liệu lên Google Sheets.', 'error');
        return { ok: false, error: res.error };
      }
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      if (!silent) {
        showNotice('Đã đồng bộ toàn bộ tồn kho & lịch sử lên Google Sheets!', 'success');
      }
      return { ok: true };
    },
    [sheetsWebAppUrl, showNotice]
  );

  // Tự động kéo từ Google Sheets khi mới mở app (nếu đã cấu hình URL)
  useEffect(() => {
    if (!sheetsWebAppUrl) return;
    void pullFromSheets(true);
  }, [sheetsWebAppUrl, pullFromSheets]);

  // Tự động đẩy lên Google Sheets sau mỗi thay đổi (debounce 900ms)
  useEffect(() => {
    if (skipNextAutoPushRef.current) {
      skipNextAutoPushRef.current = false;
      return;
    }
    if (!sheetsWebAppUrl) return;

    if (pushTimerRef.current !== null) {
      window.clearTimeout(pushTimerRef.current);
    }
    setSyncStatus('syncing');
    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      void pushStateToSheets(sheetsWebAppUrl, stateRef.current).then((res) => {
        if (res.ok) {
          setSyncStatus('synced');
          setSyncError(null);
          setLastSyncedAt(new Date().toISOString());
        } else {
          setSyncStatus('error');
          setSyncError(res.error ?? 'Chưa đồng bộ được lên Google Sheets.');
        }
      });
    }, 900);
  }, [state, sheetsWebAppUrl]);

  const configureSheetsUrl = useCallback(
    async (rawUrl: string) => {
      const cleaned = rawUrl.trim();
      if (!isValidAppsScriptUrl(cleaned)) {
        const err =
          'URL chưa đúng định dạng Google Apps Script (phải bắt đầu bằng https://script.google.com/macros/s/.../exec).';
        showNotice(err, 'error');
        return { ok: false, error: err };
      }

      setSyncStatus('syncing');
      setSyncError(null);
      const testRes = await fetchStateFromSheets(cleaned);
      if (!testRes.ok) {
        setSyncStatus('error');
        setSyncError(testRes.error ?? 'Không kết nối được URL này.');
        showNotice(testRes.error ?? 'Không kết nối được Google Sheets.', 'error');
        return { ok: false, error: testRes.error };
      }

      saveConfiguredWebAppUrl(cleaned);
      setSheetsWebAppUrl(cleaned);

      // Nếu Google Sheet đã có lịch sử thì kéo về, ngược lại đẩy dữ liệu hiện có lên Sheet
      const remoteHasHistory =
        (testRes.state?.transactions.length ?? 0) > 0 ||
        Object.keys(testRes.state?.reconciliations ?? {}).length > 0;
      const localHasHistory =
        stateRef.current.transactions.length > 0 ||
        Object.keys(stateRef.current.reconciliations).length > 0;

      if (remoteHasHistory && testRes.state) {
        skipNextAutoPushRef.current = true;
        setState(testRes.state);
      } else if (localHasHistory) {
        await pushStateToSheets(cleaned, stateRef.current);
      }

      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      showNotice('Kết nối Google Sheets thành công! Dữ liệu sẽ tự đồng bộ 2 chiều.', 'success');
      return { ok: true };
    },
    [showNotice]
  );

  const disconnectSheets = useCallback(() => {
    saveConfiguredWebAppUrl('');
    setSheetsWebAppUrl('');
    setSyncStatus('local_only');
    setSyncError(null);
    showNotice('Đã ngắt kết nối Google Sheets (chuyển về lưu cục bộ trên máy).', 'warning');
  }, [showNotice]);

  const recommendations = useMemo(
    () => computeReplenishmentList(state.items),
    [state.items]
  );

  const recommendationById = useMemo(
    () => new Map(recommendations.map((r) => [r.item.id, r])),
    [recommendations]
  );

  const actionNeededCount = useMemo(
    () => recommendations.filter((r) => r.needsAction).length,
    [recommendations]
  );

  const setActiveShift = useCallback((shift: ShiftType) => {
    setState((prev) => applySetActiveShift(prev, shift));
  }, []);

  const quickDeduct = useCallback(
    (itemId: string, qty = 1) => {
      const res = applyQuickDeduct(state, itemId, qty);
      if (res.error) {
        showNotice(res.error, 'error');
        return;
      }
      setState(res.state);
      const item = res.state.items.find((it) => it.id === itemId);
      const warnSuffix =
        res.shortageItems.length > 0 ? ' (Tồn trên máy đã về 0 — kiểm tra lại phiếu fill)' : '';
      showNotice(
        `Đã trừ thực tại -${qty} ${item?.unit ?? ''} ${item?.name ?? ''}${warnSuffix}`,
        res.shortageItems.length > 0 ? 'warning' : 'success',
        res.undoToken ?? undefined
      );
    },
    [state, showNotice]
  );

  const saveReconciliation = useCallback(
    (payload: SaveReconciliationPayload) => {
      const res = applySaveReconciliation(state, payload);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      const syncMsg =
        res.createdTransactions.length > 0
          ? ` · Đã đồng bộ tồn thực đếm ${res.createdTransactions.length} món`
          : ' · Không trừ tồn lần 2';
      showNotice(
        `Đã lưu Đối soát KiotViet chốt ca${syncMsg}`,
        'success',
        res.undoToken ?? undefined
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const thawAndFill = useCallback(
    (itemId: string, qty: number, note = '') => {
      const res = applyThawAndFill(state, itemId, qty, note);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      const item = res.state.items.find((it) => it.id === itemId);
      showNotice(
        `Đã rã đông & fill +${qty} ${item?.unit ?? ''} ${item?.name ?? ''} ra tủ mát`,
        'success',
        res.undoToken ?? undefined
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const produceKitchen = useCallback(
    (itemId: string, qty: number, destination?: 'freezer' | 'display', note = '') => {
      const res = applyKitchenProduce(state, itemId, qty, destination, note);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      const item = res.state.items.find((it) => it.id === itemId);
      const tx = res.createdTransactions[0];
      const destText = tx?.zone === 'freezer' ? 'tủ cấp đông' : 'tủ mát';
      showNotice(
        `Bếp đã nhập +${qty} ${item?.unit ?? ''} ${item?.name ?? ''} vào ${destText}`,
        'success',
        res.undoToken ?? undefined
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const recordWasteOrGift = useCallback(
    (itemId: string, zone: 'display' | 'freezer', qty: number, note: string) => {
      const res = applyWasteOrGift(state, itemId, zone, qty, note);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      const item = res.state.items.find((it) => it.id === itemId);
      showNotice(
        `Đã ghi hủy/tặng ${qty} ${item?.unit ?? ''} ${item?.name ?? ''}`,
        'warning',
        res.undoToken ?? undefined
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const auditAdjustStock = useCallback(
    (itemId: string, nextDisplay: number, nextFreezer: number, note: string) => {
      const res = applyAuditAdjust(state, itemId, nextDisplay, nextFreezer, note);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      const item = res.state.items.find((it) => it.id === itemId);
      showNotice(
        `Đã cập nhật tồn kiểm kê cho ${item?.name ?? ''}`,
        'success',
        res.undoToken ?? undefined
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const undoAction = useCallback(
    (token: string) => {
      const res = applyUndo(state, token);
      if (res.error) {
        showNotice(res.error, 'error');
        return;
      }
      setState(res.state);
      showNotice('Đã hoàn tác thao tác vừa rồi.', 'success');
    },
    [state, showNotice]
  );

  const upsertItem = useCallback(
    (input: UpsertItemInput) => {
      const res = applyUpsertItem(state, input);
      if (res.error) {
        showNotice(res.error, 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      showNotice(
        input.id ? `Đã cập nhật "${input.name.trim()}"` : `Đã thêm món "${input.name.trim()}"`,
        'success'
      );
      return { ok: true };
    },
    [state, showNotice]
  );

  const toggleItemActive = useCallback(
    (itemId: string) => {
      setState((prev) => applyToggleItemActive(prev, itemId));
      showNotice('Đã cập nhật trạng thái hiển thị sản phẩm.', 'success');
    },
    [showNotice]
  );

  const exportBackup = useCallback(() => createBackupJson(state), [state]);

  const importBackup = useCallback(
    (rawJson: string) => {
      const res = validateAndParseBackup(rawJson);
      if (!res.state || res.error) {
        showNotice(res.error ?? 'Lỗi khôi phục dữ liệu.', 'error');
        return { ok: false, error: res.error };
      }
      setState(res.state);
      showNotice('Đã khôi phục toàn bộ dữ liệu kho & lịch sử đối soát!', 'success');
      return { ok: true };
    },
    [showNotice]
  );

  const loadDemoData = useCallback(() => {
    setState(createSampleDemoState());
    showNotice('Đã nạp dữ liệu mẫu (kèm đối soát KiotViet & giải trình lệch kho).', 'success');
  }, [showNotice]);

  const resetDefaultData = useCallback(() => {
    setState(createInitialInventoryState());
    showNotice('Đã đặt lại tồn kho về định mức chuẩn mặc định.', 'warning');
  }, [showNotice]);

  const value = useMemo<InventoryContextValue>(
    () => ({
      state,
      recommendations,
      recommendationById,
      actionNeededCount,
      toast,
      dismissToast,
      showNotice,
      setActiveShift,
      quickDeduct,
      saveReconciliation,
      thawAndFill,
      produceKitchen,
      recordWasteOrGift,
      auditAdjustStock,
      undoAction,
      upsertItem,
      toggleItemActive,
      exportBackup,
      importBackup,
      loadDemoData,
      resetDefaultData,
      sheetsWebAppUrl,
      syncStatus,
      lastSyncedAt,
      syncError,
      configureSheetsUrl,
      disconnectSheets,
      pullFromSheets,
      pushToSheetsNow,
    }),
    [
      state,
      recommendations,
      recommendationById,
      actionNeededCount,
      toast,
      dismissToast,
      showNotice,
      setActiveShift,
      quickDeduct,
      saveReconciliation,
      thawAndFill,
      produceKitchen,
      recordWasteOrGift,
      auditAdjustStock,
      undoAction,
      upsertItem,
      toggleItemActive,
      exportBackup,
      importBackup,
      loadDemoData,
      resetDefaultData,
      sheetsWebAppUrl,
      syncStatus,
      lastSyncedAt,
      syncError,
      configureSheetsUrl,
      disconnectSheets,
      pullFromSheets,
      pushToSheetsNow,
    ]
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory phải dùng bên trong InventoryProvider');
  return ctx;
}
