# Kế hoạch Triển khai Kỹ thuật: Ứng dụng Web App (PWA) Kiểm Kho & Báo Bếp Tiệm Bánh Ngõ

**Branch**: `002-inventory-kitchen-pwa` | **Date**: 2026-12-31 | **Spec**: [spec.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/spec.md)

**Input**: Đặc tả tính năng từ [spec.md](file:///c:/AIProject/01_TiemBanhNgo/specs/002-inventory-kitchen-pwa/spec.md)

## Summary

Xây dựng ứng dụng Web App chuẩn PWA (`Kho Bánh Ngõ`) hoạt động mượt trên iOS & Android dưới đường dẫn nội bộ `/kho` trong cùng kho mã nguồn **Tiệm Bánh Ngõ by 96 Degrees**. Ứng dụng quản lý tồn kho 2 tầng (**Tủ trưng bày / Tủ mát** và **Tủ cấp đông**), tự động tính **Lệnh Báo Bếp & Rã đông Fill** theo toàn bộ quy tắc định mức đặc thù của tiệm, hỗ trợ nhập nhanh số lượng bán từ **KiotViet & App giao hàng** kết hợp **Nút trừ nhanh (-1)** kèm **Hoàn tác (Undo)**, đồng thời cung cấp hệ thống **Báo cáo Hằng ngày & Hằng tháng** đầy đủ (KPI, biểu đồ SVG, xếp hạng bán chạy, sao chép Zalo, xuất CSV chuẩn UTF-8 BOM mở trực tiếp trên Excel).

## Technical Context

**Language/Version**: TypeScript `~5.8.3` (strict mode) + React `19.1.0`

**Primary Dependencies**: Vite `6.3.5`, Tailwind CSS `v4.1.7`, Lucide React `0.511.0`, Vitest (devDependency cho unit test tự động)

**Storage**: `localStorage` (offline-first, key có đánh phiên bản `tiem_banh_ngo_inventory_v1`) kèm Export/Import JSON sao lưu và Service Worker cache (`public/sw-kho.js`)

**Testing**: Vitest (kiểm thử đơn vị 100% logic định mức, rã đông fill, ưu tiên BLTM, ngưỡng Su kem, bội số mẻ Bánh bơ chanh vàng, báo cáo ngày/tháng, bảo vệ âm tồn) + TypeScript (`tsc -b`) + Vite build + kiểm thử trực quan trình duyệt thật ở 375px và 1440px

**Target Platform**: Mobile PWA (iOS Safari 15+, Android Chrome 100+) và Desktop Web (Chrome/Edge/Safari) triển khai trên Vercel

**Project Type**: Multi-page Web Application / Standalone PWA sub-app (`/kho`) tích hợp không xâm lấn trong repo website Tiệm Bánh Ngõ

**Performance Goals**: Phản hồi thao tác trừ nhanh / tính toán lệnh bếp < 16ms (tức thời trên client), hoạt động ngoại tuyến hoàn toàn sau lần mở đầu tiên, không nhảy bố cục (`CLS < 0.1`)

**Constraints**: Không phụ thuộc API KiotViet (hướng 2 + trừ nhanh), không cần backend/đăng nhập phức tạp để dùng ngay, vùng chạm ≥ 44×44px trên di động, tương phản WCAG AA/AAA, 100% icon Lucide SVG (không dùng emoji làm icon điều hướng/nút), giữ nguyên website khách hàng ở `/`

**Scale/Scope**: 16 dòng/vị bánh mặc định (mở rộng không giới hạn), 5 màn hình chính (Tủ kho, Báo bếp, Nhập bán, Báo cáo Ngày/Tháng, Cài đặt), lưu trữ ổn định nhiều nghìn giao dịch/năm trên trình duyệt

## Constitution Check

*GATE: Kiểm định tuân thủ Hiến pháp Dự án Tiệm Bánh Ngõ (`constitution.md` v1.0.0).*

| Nguyên tắc | Đánh giá trước thiết kế | Kế hoạch tuân thủ |
|---|---|---|
| **I. Bản sắc Đỏ Đô & Kem Ấm** | PASS | Giữ nguyên palette `#801C28` (Đỏ Ngõ), `#5A1019` (Đỏ Đô sâu), `#FDF9EE` (Kem ấm), `#F6EEDC` (Kem dịu), `#E5B53A` (Vàng bơ), `#2E1416` (Chữ chính), logo chính thức của tiệm |
| **II. UI/UX Pro Max & A11y** | PASS | 100% Lucide SVG icons, không dùng emoji làm icon nút/nav, vùng chạm ≥ 44×44px, `cursor-pointer`, chuyển trạng thái 150–300ms, modal hỗ trợ `Escape` và focus management, tôn trọng `prefers-reduced-motion`, WCAG AA |
| **III. Không ảnh hưởng trải nghiệm đặt bánh khách hàng** | PASS | Tách biệt hoàn toàn entry `kho.html` (`/kho`) và thư mục `src/inventory/`, không thay đổi luồng mua hàng hay mã QR trên trang chủ `/` |
| **IV. Hiệu năng & Tài nguyên** | PASS | Sử dụng lại logo WebP/PNG sẵn có, đồ thị SVG thuần không tải thêm thư viện biểu đồ nặng, Service Worker cache tĩnh |
| **V. Xác minh Thực tế (Verification-First)** | PASS | Bắt buộc vượt qua: Vitest unit tests PASS + `npm.cmd run build` PASS + kiểm thử giao diện trực tiếp trên trình duyệt ở Mobile (375px) & Desktop (1440px) không lỗi console, không tràn ngang |

## Project Structure

### Documentation (this feature)

```text
specs/002-inventory-kitchen-pwa/
├── plan.md                                 # Tài liệu kế hoạch kỹ thuật này
├── research.md                             # Phân tích quyết định kiến trúc & kỹ thuật
├── data-model.md                           # Mô hình thực thể, ràng buộc & quy tắc nghiệp vụ
├── quickstart.md                           # Kịch bản kiểm định & hướng dẫn cài PWA
├── contracts/
│   └── inventory-ui-contracts.md           # Hợp đồng trạng thái, thao tác & giao diện
├── checklists/
│   └── requirements.md                     # Checklist chất lượng đặc tả (100% PASS)
└── tasks.md                                # Danh sách tác vụ triển khai (/speckit-tasks)
```

### Source Code (repository root)

```text
kho.html                                    # Entry HTML riêng cho PWA Kho & Bếp (/kho)
public/
├── manifest-kho.json                       # Web App Manifest cài đặt iOS & Android
└── sw-kho.js                               # Service Worker hỗ trợ chạy offline-first
vite.config.ts                              # Cấu hình multi-page (index.html + kho.html) & dev route /kho
vercel.json                                 # Rewrite /kho → /kho.html trước fallback website chính

src/
├── inventory/
│   ├── main.tsx                            # Khởi chạy ứng dụng Kho & đăng ký Service Worker
│   ├── InventoryApp.tsx                    # Shell ứng dụng PWA (Header, Bottom Nav, Tabs, Modals, Toast)
│   ├── types.ts                            # Định nghĩa kiểu dữ liệu chặt chẽ (Entities & Reports)
│   ├── data/
│   │   └── defaultCatalog.ts               # 16 món mặc định đúng định mức Tiệm Bánh Ngõ + dữ liệu mẫu
│   ├── engine/
│   │   ├── dateUtils.ts                    # Xử lý ngày nghiệp vụ YYYY-MM-DD (giờ địa phương), tháng, định dạng VN
│   │   ├── replenishment.ts                # Thuật toán tính Rã đông Fill & Lệnh Báo Bếp cho cả 5 quy tắc
│   │   └── reports.ts                      # Tổng hợp Báo cáo Ngày & Tháng, định dạng tin Zalo, xuất CSV UTF-8 BOM
│   ├── storage/
│   │   └── inventoryStore.ts               # Lưu trữ localStorage, reducer nguyên tử, Undo, sao lưu/khôi phục JSON
│   ├── context/
│   │   └── InventoryContext.tsx            # React Context & hooks quản lý state kho + toast hoàn tác
│   └── components/
│       ├── StockView.tsx                   # Màn hình Tủ kho (Tất cả / Tủ trưng bày / Tủ cấp đông + nút Trừ nhanh -1)
│       ├── KitchenOrderView.tsx            # Màn hình Lệnh Báo Bếp (Rã đông Fill + Làm mẻ mới + Copy Zalo)
│       ├── SalesEntryView.tsx              # Màn hình Nhập bán KiotViet & App giao hàng hàng loạt theo ca
│       ├── ReportsView.tsx                 # Màn hình Báo cáo Ngày & Báo cáo Tháng (KPI, SVG Chart, Top món, CSV)
│       ├── SettingsView.tsx                # Màn hình Cài đặt danh mục/định mức, hướng dẫn PWA, Sao lưu JSON
│       ├── StockActionModal.tsx            # Modal thao tác Rã đông Fill / Nhập bếp / Ghi hủy / Kiểm kê chỉnh tồn
│       └── ItemFormModal.tsx               # Modal thêm/sửa món & định mức
└── components/
    └── Footer.tsx                          # Thêm liên kết nhỏ ở dòng bản quyền dẫn tới /kho (nội bộ)

tests/
└── inventory/
    ├── replenishment.test.ts               # Unit test toàn bộ 7 nhóm bánh & tình huống biên
    ├── store.test.ts                       # Unit test nhập bán KiotViet/App, trừ nhanh, rã đông, âm tồn, Undo
    └── reports.test.ts                     # Unit test Báo cáo Ngày, Báo cáo Tháng, tái tạo tồn đầu/cuối, CSV & Zalo
```

**Structure Decision**: Triển khai ứng dụng PWA Kho & Bếp như một phân hệ độc lập hoàn toàn (`kho.html` + `src/inventory/`) ngay trong dự án **Tiệm Bánh Ngõ**. Cách tổ chức này tận dụng tối đa hệ thống thiết kế Tailwind v4, logo thương hiệu và hạ tầng deploy Vercel sẵn có, đồng thời đảm bảo cài đặt thành app riêng biệt trên iOS/Android tại `/kho` mà không gây xung đột với trang bán hàng khách hàng.

## Complexity Tracking

Không có vi phạm Hiến pháp dự án nào. Toàn bộ kiến trúc giữ ở mức gọn nhất, zero backend dependency, dễ bảo trì và có kiểm thử đơn vị phủ 100% nghiệp vụ cốt lõi.
