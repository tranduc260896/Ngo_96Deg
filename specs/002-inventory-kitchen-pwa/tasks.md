---

description: "Danh sách tác vụ triển khai có thứ tự phụ thuộc cho PWA Kiểm Kho & Báo Bếp Tiệm Bánh Ngõ"
---

# Tasks: Ứng dụng Web App (PWA) Kiểm Kho & Báo Bếp Tiệm Bánh Ngõ

**Input**: Tài liệu thiết kế tại `specs/002-inventory-kitchen-pwa/`

**Prerequisites**: [plan.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/plan.md), [spec.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/spec.md), [research.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/research.md), [data-model.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/data-model.md), [inventory-ui-contracts.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/contracts/inventory-ui-contracts.md), [quickstart.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/quickstart.md)

**Tests**: Bao gồm đầy đủ bộ unit test Vitest cho thuật toán tồn kho, rã đông fill, nhập bán KiotViet/App, trừ nhanh, Undo và Báo cáo Ngày/Tháng theo yêu cầu "tự build tự kiểm lỗi, kỹ càng".

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Có thể chạy song song (khác file, không phụ thuộc tác vụ chưa xong)
- **[Story]**: Ánh xạ User Story (`[US1]`, `[US2]`, `[US3]`, `[US4]`)

---

## Phase 1: Setup (Cấu hình PWA & Multi-page Vite + Vitest)

**Purpose**: Thiết lập hạ tầng đa trang cho `/kho`, PWA Manifest, Service Worker và môi trường kiểm thử tự động Vitest mà không ảnh hưởng website chính `/`.

- [X] T001 Cài đặt `vitest` vào `devDependencies` và thêm script `"test": "vitest run"` trong `package.json`
- [X] T002 [P] Tạo tệp PWA manifest riêng cho ứng dụng Kho & Bếp trong `public/manifest-kho.json`
- [X] T003 [P] Tạo Service Worker hỗ trợ offline-first trong `public/sw-kho.js`
- [X] T004 [P] Tạo trang HTML entry chuẩn PWA iOS/Android trong `kho.html`
- [X] T005 Cấu hình multi-page build (`index.html` + `kho.html`) và middleware dev route `/kho` trong `vite.config.ts` và bổ sung rewrite `/kho` → `/kho.html` trong `vercel.json`

---

## Phase 2: Foundational (Kiểu dữ liệu, Danh mục Mặc định, Lưu trữ & Context)

**Purpose**: Xây dựng lớp mô hình dữ liệu, xử lý ngày giờ địa phương, kho lưu trữ `localStorage` nguyên tử và React Context làm nền tảng bắt buộc cho mọi User Story.

- [X] T006 Định nghĩa đầy đủ kiểu dữ liệu theo `data-model.md` (`InventoryItem.id`, `InventoryItem.name`, `InventoryItem.group`, `InventoryItem.unit`, `InventoryItem.unitPrice`, `InventoryItem.storageMode`, `InventoryItem.displayQty`, `InventoryItem.freezerQty`, `InventoryItem.displayTarget`, `InventoryItem.freezerMin`, `InventoryItem.reorderThreshold`, `InventoryItem.batchSize`, `InventoryItem.trackFirstEmpty`, `InventoryItem.emptiedAt`, `InventoryItem.active`, `InventoryItem.sortOrder`, `InventoryItem.note`, `StockTransaction.id`, `StockTransaction.timestamp`, `StockTransaction.businessDate`, `StockTransaction.shift`, `StockTransaction.itemId`, `StockTransaction.itemName`, `StockTransaction.type`, `StockTransaction.zone`, `StockTransaction.quantity`, `StockTransaction.displayDelta`, `StockTransaction.freezerDelta`, `StockTransaction.unitPrice`, `StockTransaction.shortageWarning`, `StockTransaction.note`, `StockTransaction.batchGroupId`, `ReplenishmentRecommendation`, `DailyReport`, `MonthlyReport`, `InventoryState`, `BackupPayload`) trong `src/inventory/types.ts`
- [X] T007 [P] Tạo tiện ích ngày nghiệp vụ giờ địa phương (`YYYY-MM-DD`, `YYYY-MM`), định dạng tiền VNĐ và định dạng giờ Việt Nam trong `src/inventory/engine/dateUtils.ts`
- [X] T008 [P] Khởi tạo danh mục 16 sản phẩm mặc định chuẩn định mức Tiệm Bánh Ngõ (5 vị Mousse, 4 vị Tiramisu, 3 vị BLTM, Su kem ngưỡng < 5, Bánh bơ chanh vàng 1 mẻ 5 cái, Vỏ bánh mì chuột 40, Vỏ bánh mì kem phô mai 10) và bộ dữ liệu mẫu demo trong `src/inventory/data/defaultCatalog.ts`
- [X] T009 Xây dựng engine lưu trữ `localStorage` nguyên tử (chặn tồn âm, ghi nhận `StockTransaction.shortageWarning`, cập nhật `InventoryItem.emptiedAt`, rã đông nguyên tử, nhập bếp, hủy/tặng, kiểm kê, hoàn tác theo `StockTransaction.id` hoặc `StockTransaction.batchGroupId`, xác thực sao lưu/khôi phục JSON theo `data-model.md`) trong `src/inventory/storage/inventoryStore.ts`
- [X] T010 Xây dựng `InventoryContext` quản lý trạng thái toàn cục, lịch sử hoàn tác gần nhất và thông báo Toast trong `src/inventory/context/InventoryContext.tsx`

**Checkpoint**: Nền tảng dữ liệu, store và PWA đã sẵn sàng cho tất cả User Stories.

---

## Phase 3: User Story 1 - Theo dõi tồn kho 2 tủ & Cảnh báo Báo bếp tự động (Priority: P1) 🎯 MVP

**Goal**: Nhân viên xem trực quan tồn kho Tủ trưng bày & Tủ cấp đông, và hệ thống tự động tính chính xác Lệnh Rã đông Fill + Lệnh Bếp làm mẻ mới cho cả 5 quy tắc đặc thù kèm sao chép Zalo 1 chạm.

**Independent Test**: Mở `/kho` xem 2 tủ đủ 16 món; giảm tồn từng nhóm bánh và xác nhận thuật toán tính đúng số rã đông fill, số bếp cần làm, ưu tiên BLTM hết trước, ngưỡng Su kem < 5 hộp và bội số mẻ Bánh bơ chanh vàng.

- [X] T011 [P] [US1] Cài đặt thuật toán tính `ReplenishmentRecommendation` cho 2 tủ liên kết (Mousse, Tiramisu), ngưỡng Su kem (`InventoryItem.reorderThreshold`), ưu tiên vị hết trước BLTM (`InventoryItem.trackFirstEmpty`, `InventoryItem.emptiedAt`), bội số mẻ Bánh bơ chanh vàng (`InventoryItem.batchSize`) và vỏ bánh mì cấp đông theo `data-model.md` cùng bộ tạo tin nhắn Zalo Lệnh Báo Bếp trong `src/inventory/engine/replenishment.ts`
- [X] T012 [P] [US1] Xây dựng màn hình **Tủ kho** (`StockView`) với bộ lọc Tất cả / Tủ trưng bày / Tủ cấp đông, lọc trạng thái cần chú ý, tìm kiếm, thanh tiến độ định mức và thẻ sản phẩm chuẩn vùng chạm ≥ 44×44px trong `src/inventory/components/StockView.tsx`
- [X] T013 [P] [US1] Xây dựng màn hình **Báo bếp** (`KitchenOrderView`) tách rõ 2 phần Cần Rã đông & Fill tủ mát và Cần Bếp làm mẻ mới, hiển thị thứ tự ưu tiên BLTM, nút xác nhận 1 chạm và nút Copy Zalo Lệnh Báo Bếp trong `src/inventory/components/KitchenOrderView.tsx`

**Checkpoint**: US1 hoạt động độc lập, hiển thị 2 tủ và Lệnh Báo Bếp chính xác.

---

## Phase 4: User Story 2 - Nhập bán KiotViet / App giao hàng & Nút trừ nhanh tức thì (Priority: P1)

**Goal**: Cho phép nhập hàng loạt số bán KiotViet & App giao hàng theo ca/ngày để tự động trừ tồn tủ tương ứng, đồng thời hỗ trợ nút trừ nhanh `-1`, rã đông fill, nhập bếp, ghi hủy và kiểm kê thực tế kèm Hoàn tác (Undo).

**Independent Test**: Nhập bán KiotViet & App cho nhiều món cùng lúc (bao gồm cả bánh lạnh và bánh mì chuột/kem phô mai) → kiểm tra trừ đúng tủ; bấm nút `-1` trực tiếp trên thẻ món → kiểm tra trừ tức thì và bấm Hoàn tác khôi phục nguyên trạng.

- [X] T014 [P] [US2] Xây dựng modal thao tác kho (`StockActionModal`) hỗ trợ 4 chế độ: Rã đông & Fill tủ mát, Bếp nhập mẻ mới (kèm nút chọn nhanh theo mẻ), Ghi Hủy / Tặng (kèm lý do) và Kiểm kê chỉnh tồn thực tế (hỗ trợ phím `Escape` và ràng buộc số nguyên ≥ 0 theo `data-model.md`) trong `src/inventory/components/StockActionModal.tsx`
- [X] T015 [P] [US2] Xây dựng màn hình **Nhập bán KiotViet & App** (`SalesEntryView`) chọn Ngày & Ca làm việc (`StockTransaction.businessDate`, `StockTransaction.shift`), nhập đồng loạt cột KiotViet & App cho từng nhóm món, xem trước tồn sau khi trừ (cảnh báo ngay nếu vượt tồn) và xác nhận trừ tồn 1 lần trong `src/inventory/components/SalesEntryView.tsx`
- [X] T016 [US2] Tích hợp nút Trừ nhanh `-1`, nút mở `StockActionModal` và thanh Toast có nút **Hoàn tác (Undo)** xuyên suốt trong `src/inventory/components/StockView.tsx` và `src/inventory/InventoryApp.tsx`

**Checkpoint**: US1 + US2 hoàn chỉnh toàn bộ luồng vận hành hằng ngày của Quầy và Bếp.

---

## Phase 5: User Story 3 - Báo cáo Hằng ngày & Hằng tháng đầy đủ (Priority: P2)

**Goal**: Cung cấp báo cáo hằng ngày chi tiết từng món + nhật ký giao dịch + Copy Zalo + Xuất CSV, và báo cáo hằng tháng kèm KPI tổng hợp, cơ cấu kênh bán, biểu đồ SVG theo ngày, Top món bán chạy & tốc độ tiêu thụ/ngày + Xuất CSV tháng.

**Independent Test**: Ghi nhận giao dịch rải rác nhiều ngày trong tháng; mở Báo cáo Ngày kiểm tra công thức `Tồn đầu + Nhập/Fill/ĐC - Bán/Hủy = Tồn cuối`, test Copy Zalo & Xuất CSV; mở Báo cáo Tháng kiểm tra tổng KPI, biểu đồ cột SVG, bảng Top bán chạy và Xuất CSV tháng.

- [X] T017 [P] [US3] Xây dựng engine tính toán `DailyReport` (tái tạo chính xác tồn đầu/cuối từ `StockTransaction.displayDelta` và `StockTransaction.freezerDelta` theo `data-model.md`), `MonthlyReport` (chuỗi ngày, tỷ lệ hủy, Top món bán chạy), bộ định dạng tin Zalo chốt ngày và bộ xuất CSV UTF-8 BOM trong `src/inventory/engine/reports.ts`
- [X] T018 [US3] Xây dựng màn hình **Báo cáo** (`ReportsView`) gồm 2 tab con **Theo Ngày** (bộ chọn ngày, 4 KPI, bảng chi tiết từng món, nhật ký thao tác có nút Hoàn tác, Copy Zalo, Xuất CSV) và **Theo Tháng** (bộ chọn tháng, 4 KPI, thanh tỷ lệ kênh bán, biểu đồ cột SVG responsive theo ngày chuyển đổi Số lượng/Doanh thu, Top món bán chạy, bảng từng ngày bấm nhảy sang ngày chi tiết, Xuất CSV tháng) trong `src/inventory/components/ReportsView.tsx`

**Checkpoint**: US3 hoàn thiện đầy đủ chức năng báo cáo hằng ngày & hằng tháng.

---

## Phase 6: User Story 4 - Quản lý Danh mục, Định mức & Sao lưu Dữ liệu (Priority: P3)

**Goal**: Chủ quán dễ dàng thêm vị mới, chỉnh sửa đơn giá & định mức tủ mát/cấp đông/ngưỡng/mẻ, ẩn món ngừng bán, xem hướng dẫn cài PWA trên iOS/Android và sao lưu/khôi phục dữ liệu JSON.

**Independent Test**: Thêm 1 vị Mousse mới và chỉnh định mức Tiramisu trong Cài đặt → kiểm tra phản ánh ngay trên Tủ kho & Báo bếp; xuất file JSON, reset rồi nhập lại JSON và kiểm tra khôi phục đủ 100% tồn kho & lịch sử.

- [X] T019 [P] [US4] Xây dựng modal thêm/sửa sản phẩm (`ItemFormModal`) có kiểm định đầy đủ ràng buộc `InventoryItem.name`, `InventoryItem.unit`, `InventoryItem.unitPrice`, `InventoryItem.storageMode`, `InventoryItem.displayTarget`, `InventoryItem.freezerMin`, `InventoryItem.reorderThreshold`, `InventoryItem.batchSize`, `InventoryItem.trackFirstEmpty`, `InventoryItem.note` theo `data-model.md` trong `src/inventory/components/ItemFormModal.tsx`
- [X] T020 [US4] Xây dựng màn hình **Cài đặt** (`SettingsView`) quản lý danh sách sản phẩm/định mức, hướng dẫn cài PWA cho iOS & Android, xuất/nhập sao lưu JSON, nạp dữ liệu mẫu kiểm thử (nhiều ngày trong tháng) và nút đặt lại mặc định an toàn trong `src/inventory/components/SettingsView.tsx`

---

## Phase 7: App Shell, Tích hợp & Kiểm thử Tự động (Vitest)

**Purpose**: Ghép hoàn chỉnh vỏ ứng dụng PWA, đăng ký Service Worker, gắn liên kết nội bộ gọn gàng và chạy bộ kiểm thử tự động bao phủ toàn bộ nghiệp vụ cốt lõi.

- [X] T021 Xây dựng shell ứng dụng PWA (`InventoryApp.tsx`) với Header thương hiệu Đỏ Ngõ (bộ chuyển Ca Sáng / Ca Tối, badge cảnh báo), Bottom Navigation Bar 5 tab cho di động & Top Tabs cho Desktop, Modal quản trị và Toast Hoàn tác trong `src/inventory/InventoryApp.tsx`
- [X] T022 Tạo điểm khởi chạy `src/inventory/main.tsx` (mount app & đăng ký `/sw-kho.js`) và bổ sung liên kết nội bộ kín đáo tới `/kho` ở phần chân trang `src/components/Footer.tsx`
- [X] T023 [P] Viết bộ unit test kiểm tra 100% quy tắc định mức (Mousse 6/4, Tiramisu 4/10, BLTM ưu tiên hết trước 6, Su kem ngưỡng < 5 làm đủ 13, Bánh bơ chanh vàng 1 mẻ 5, Vỏ bánh mì 40 & 10, tin Zalo báo bếp) trong `tests/inventory/replenishment.test.ts`
- [X] T024 [P] Viết bộ unit test kiểm tra giao dịch kho (nhập bán KiotViet/App, trừ nhanh, chặn tồn âm + `shortageWarning`, rã đông nguyên tử, nhập bếp, hủy, kiểm kê, Undo theo giao dịch & theo phiên, backup/restore JSON) trong `tests/inventory/store.test.ts`
- [X] T025 [P] Viết bộ unit test kiểm tra Báo cáo Ngày (bất biến `opening + delta = closing` qua nhiều ngày), Báo cáo Tháng (tổng hợp kênh, tỷ lệ hủy, xếp hạng Top món) và CSV UTF-8 BOM trong `tests/inventory/reports.test.ts`

---

## Phase 8: Verification & Polish (Kiểm định Thực tế & Bàn giao)

**Purpose**: Tự kiểm lỗi nghiêm ngặt theo Hiến pháp Nguyên tắc V trước khi hoàn tất.

- [X] T026 Chạy toàn bộ unit test (`npm.cmd test`), kiểm tra biên dịch TypeScript & Vite production build (`npm.cmd run build`), sửa triệt để mọi lỗi (nếu có)
- [X] T027 Chạy dev server và kiểm thử thực tế giao diện `/kho` và `/` trên trình duyệt thật ở cả Mobile (`375px`) và Desktop (`1440px`): xác minh không lỗi console, không tràn ngang, kiểm tra tương tác trừ nhanh `-1`, nhập bán KiotViet/App, Lệnh Báo Bếp, Rã đông Fill, Báo cáo Ngày & Tháng, Cài đặt

---

## Phase 9: Chuẩn hóa Quy trình 2 Vòng & Đối soát KiotViet (Theo `ChotCa_TiemBanh_ChuanHoa.xlsx`)

**Purpose**: Bỏ cột App thừa (vì Grab/ShopeeFood đã gộp chung trên KiotViet), tách hẳn Vòng 1 (Trừ thực tại trên Tủ kho) và Vòng 2 (Đối soát KiotViet cuối ngày — KHÔNG trừ tồn lần 2, bắt buộc giải trình khi lệch ≠ 0), và nâng cấp Báo cáo Ngày/Tháng chuẩn `MAU_CHOT_CA` & `TONG_HOP`.

- [X] T028 Cập nhật `types.ts` (`schemaVersion: 2`, `DailyReconciliation`, `ReconciliationItemRecord`, bỏ `sale_kiotviet`/`sale_app` trừ đúp) và đồng bộ Spec Kit (`spec.md`, `data-model.md`, `contracts/inventory-ui-contracts.md`, `quickstart.md`)
- [X] T029 Cập nhật `inventoryStore.ts` (`applySaveReconciliation` không trừ tồn lần 2, bắt buộc lý do giải trình khi lệch ≠ 0, hỗ trợ `syncActualToStock` + Undo, tự di trú dữ liệu v1 → v2) và `defaultCatalog.ts` (dữ liệu mẫu hoạt động cả ngày mùng 1 đầu tháng)
- [X] T030 Thay thế `SalesEntryView.tsx` bằng màn hình `ReconciliationView.tsx` (1 cột Bán KiotViet ô xanh, Tồn thực tế ô vàng, Lệch kho, chip lý do giải trình 1 chạm, nút KiotViet = Trừ trong ca, Thực tế = Tồn máy, Copy chốt ca Zalo, gợi ý tên nhân viên)
- [X] T031 Nâng cấp `reports.ts` & `ReportsView.tsx` chuẩn `MAU_CHOT_CA` & `TONG_HOP` (Trạng thái chốt ca, hộp danh sách món lệch & giải trình, Giá trị & Tỷ lệ bánh hủy %, cảnh báo chốt sớm `reconciliationStale`, nút chuyển nhanh tháng trước khi đầu tháng, nút nhảy sang Đối soát)
- [X] T032 Mở rộng bộ Unit Test Vitest lên 19 test bao phủ đối soát không trừ đúp, đồng bộ thực đếm, chốt sớm `reconciliationStale`, ngày mùng 1 và di trú v1 → v2
- [X] T033 Kiểm thử E2E trực tiếp trên trình duyệt thật (Mobile `375px` & Desktop `1440px`) cho toàn bộ luồng Đối soát KiotViet mới, Báo cáo Ngày/Tháng và đảm bảo không lỗi Console, không tràn ngang

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → mở khóa toàn bộ US1–US4.
- **US1 (P1)** & **US2 (P1)** tạo thành lõi MVP vận hành kho hằng ngày.
- **US3 (P2)** (Báo cáo Ngày & Tháng) và **US4 (P3)** (Cài đặt & Sao lưu) có thể xây dựng song song ngay sau Phase 2.
- **Phase 7** tích hợp toàn bộ vào `InventoryApp` và viết bộ kiểm thử tự động Vitest.
- **Phase 8** xác minh build, unit test và kiểm thử trình duyệt thật ở Mobile + Desktop.
