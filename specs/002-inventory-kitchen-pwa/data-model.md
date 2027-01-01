# Mô hình Dữ liệu: PWA Kiểm Kho, Báo Bếp & Đối Soát Chốt Ca Tiệm Bánh Ngõ

**Feature**: `002-inventory-kitchen-pwa` | **Updated**: 2027-01-01 (`schemaVersion: 2`)

Tài liệu này là nguồn chuẩn duy nhất (canonical source) cho toàn bộ thực thể và ràng buộc trường của phân hệ `src/inventory/`.

---

## 1. Enum & Kiểu Liệt kê

| Kiểu | Giá trị hợp lệ | Ý nghĩa |
|---|---|---|
| `StorageMode` | `'dual' \| 'display_only' \| 'freezer_only'` | 2 tủ (Mousse, Tiramisu), chỉ tủ trưng bày (BLTM, Su kem, Bánh bơ chanh vàng), chỉ tủ cấp đông (Vỏ bánh mì) |
| `ItemGroup` | `'mousse' \| 'tiramisu' \| 'bltm' \| 'sukem' \| 'lemon_butter' \| 'bread_shell' \| 'other'` | Phân nhóm bánh |
| `TransactionType` | `'sale_quick' \| 'kitchen_produce' \| 'thaw_fill' \| 'waste_gift' \| 'audit_adjust'` | Biến động kho thực tại trong ca (Vòng 1) |
| `ShiftType` | `'morning' \| 'evening'` | Ca Sáng / Ca Tối |
| `ZoneType` | `'display' \| 'freezer' \| 'both'` | Tủ chịu tác động |
| `ReplenishmentStatus` | `'urgent' \| 'warning' \| 'ok'` | Mức độ cảnh báo Lệnh Báo Bếp |
| `ReconciliationStatus` | `'not_reconciled' \| 'matched' \| 'discrepancy'` | Trạng thái chốt đối soát KiotViet cuối ngày |

---

## 2. Thực thể Chính

### 2.1 `InventoryItem` (Sản phẩm Kho)
- `id` (string, duy nhất), `name` (1–80 ký tự), `group` (`ItemGroup`), `unit` (1–16 ký tự), `unitPrice` (số nguyên ≥ 0).
- `storageMode`, `displayQty` (≥ 0), `freezerQty` (≥ 0), `displayTarget` (≥ 0), `freezerMin` (≥ 0).
- `reorderThreshold` (`null` hoặc `1..displayTarget`), `batchSize` (`null` hoặc `≥ 1`), `trackFirstEmpty` (boolean), `emptiedAt` (ISO string | `null`), `active` (boolean), `sortOrder` (≥ 0), `note` (0–200 ký tự).

### 2.2 `StockTransaction` (Biến động Kho Thực tại trong Ca — Vòng 1)
- `id`, `timestamp` (ISO-8601), `businessDate` (`YYYY-MM-DD`), `shift`, `itemId`, `itemName`.
- `type` (`sale_quick` | `kitchen_produce` | `thaw_fill` | `waste_gift` | `audit_adjust`), `zone`, `quantity` (> 0).
- `displayDelta`, `freezerDelta` (số nguyên thực tế áp lên tồn tủ), `unitPrice`, `shortageWarning` (≥ 0), `note`, `batchGroupId`.

### 2.3 `DailyReconciliation` & `ReconciliationItemRecord` (Đối soát KiotViet Cuối ngày — Vòng 2)
- `DailyReconciliation`:
  - `date` (`YYYY-MM-DD`, khóa duy nhất theo ngày)
  - `savedAt` (ISO-8601)
  - `shift` (`ShiftType`)
  - `staffMorning` (0–60 ký tự), `staffEvening` (0–60 ký tự), `shiftNote` (0–240 ký tự)
  - `entries`: `Record<itemId, ReconciliationItemRecord>`
- `ReconciliationItemRecord`:
  - `itemId`: tham chiếu `InventoryItem.id`
  - `kiotvietSold`: số nguyên ≥ 0 (tổng bán trên KiotViet, đã bao gồm Grab/ShopeeFood)
  - `actualDisplay`: số nguyên ≥ 0 (tồn đếm thực tế tủ trưng bày)
  - `actualFreezer`: số nguyên ≥ 0 (tồn đếm thực tế tủ cấp đông)
  - `reason`: chuỗi 0–200 ký tự — **BẮT BUỘC khác rỗng khi `variance = (actualDisplay + actualFreezer) - (openingTotal + producedQty - kiotvietSold - wasteQty) !== 0`**

### 2.4 `InventoryState` (`schemaVersion: 2`)
- `{ schemaVersion: 2, updatedAt, activeShift, items, transactions, reconciliations }`
- Lưu trữ trên `localStorage` dưới key `tiem_banh_ngo_inventory_v2` và tự động di trú (migrate) dữ liệu cũ từ `tiem_banh_ngo_inventory_v1` nếu có.

---

## 3. Quy tắc Toán học & Bất biến
1. **Không trừ tồn 2 lần**: Lưu `DailyReconciliation` không bao giờ trừ `kiotvietSold` vào `InventoryItem`. Nếu người dùng bật `syncActualToStock` trong ngày hôm nay và có sửa tay số đếm thực tế, hệ thống chỉ ghi nhận chênh lệch kiểm kê (`audit_adjust`) để khớp số thực đếm.
2. **Công thức đối soát chuẩn `ChotCa_TiemBanh_ChuanHoa.xlsx`**:
   - `openingTotal = openingDisplay + openingFreezer`
   - `theoreticalTotal = openingTotal + producedQty - kiotvietSold - wasteQty`
   - `actualTotal = actualDisplay + actualFreezer`
   - `variance = actualTotal - theoreticalTotal` (`= 0`: Khớp 100%, `> 0`: Thừa, `< 0`: Thiếu)
3. **Tính liên tục khi chốt sớm trong ca**: Nếu phát sinh giao dịch kho sau thời điểm `reconciliation.savedAt` của ngày hôm nay, tồn cuối và màn hình Đối soát tự ưu tiên phản ánh tồn thực tế mới nhất kèm thông báo cập nhật lại đối soát.
