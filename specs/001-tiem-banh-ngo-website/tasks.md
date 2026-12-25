---
description: "Danh sách nhiệm vụ triển khai Website Tiệm Bánh Ngõ by 96 Degrees theo chuẩn SpecKit"
---

# Tasks: Website Tiệm Bánh Ngõ by 96 Degrees

**Input**: Tài liệu thiết kế từ `/specs/001-tiem-banh-ngo-website/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ui-contracts.md`, `design-system/tiem-banh-ngo/MASTER.md`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Có thể thực hiện song song (các file độc lập)
- **[Story]**: Mã User Story tương ứng (`[US1]`..`[US5]`)

---

## Phase 1: Setup (Chuẩn bị tài nguyên & Khởi tạo dự án)

**Purpose**: Cập nhật Design System màu đỏ thương hiệu, xử lý hình ảnh/logo/QR thật và khởi tạo dự án Vite + React + TypeScript + Tailwind CSS v4.

- [X] T001 Cập nhật design tokens màu đỏ đô `#801C28`, nền kem `#FDF9EE` và font tiếng Việt (`Playfair Display` + `Be Vietnam Pro`) trong `design-system/tiem-banh-ngo/MASTER.md` và `design-system/tiem-banh-ngo/tokens.css`
- [X] T002 Tạo và chạy script tối ưu tài nguyên `scripts/prepare_assets.py` trích xuất logo chính thức trong suốt (`logo-red.png`, `logo-cream.png`), sao chép ảnh mã QR gốc (`qr-dat-banh-kem.jpg`), nén WebP 10 ảnh Donut thực tế, cắt ảnh món từ 4 tờ Menu gốc và nén WebP 26 mẫu bánh kem vào `public/assets/`
- [X] T003 Khởi tạo cấu hình dự án `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `.gitignore` và cài đặt dependencies (`react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`)

---

## Phase 2: Foundational (Kiểu dữ liệu, Dữ liệu Thực đơn & Trạng thái dùng chung)

**Purpose**: Nền tảng dữ liệu 100% chính xác theo `data-model.md` và cấu hình giao diện toàn cục trước khi xây dựng các User Stories.

- [X] T004 [P] Định nghĩa các kiểu dữ liệu (`MenuCategory`, `MenuItem`, `CakeSizeOption`, `BirthdayCake`, `CartItem`, `OrderDraft`, `StoreInfo`) theo `data-model.md` trong `src/types/index.ts`
- [X] T005 [P] Thiết lập CSS tokens, typography, focus-visible, scroll-margin và `prefers-reduced-motion` trong `src/index.css`
- [X] T006 [P] Tạo dữ liệu cửa hàng (`StoreInfo` gồm địa chỉ, hotline, Facebook, Google Maps, QR) trong `src/data/store.ts`
- [X] T007 [P] Tạo dữ liệu đầy đủ 53 món thực đơn hằng ngày (`MenuItem.id`, `MenuItem.category`, `MenuItem.price`, `MenuItem.description`, `MenuItem.image` theo `data-model.md`) trong `src/data/menu.ts`
- [X] T008 [P] Tạo dữ liệu đầy đủ 26 mẫu bánh kem đặt trước (`BirthdayCake.id`, `BirthdayCake.code`, `BirthdayCake.line`, `BirthdayCake.sizes` theo `data-model.md`) trong `src/data/cakes.ts`
- [X] T009 [P] Tạo các hàm tiện ích định dạng tiền VND, chuẩn hóa tìm kiếm tiếng Việt không dấu và xuất nội dung đơn hàng trong `src/utils/format.ts`
- [X] T010 Xây dựng `CartContext` quản lý giỏ hàng (`CartItem.key`, `CartItem.quantity` theo `data-model.md`), lưu `localStorage` và hệ thống Toast trong `src/context/CartContext.tsx` và `src/components/ToastNotification.tsx`

**Checkpoint**: Nền tảng dữ liệu & trạng thái hoàn tất — sẵn sàng xây dựng từng User Story.

---

## Phase 3: User Story 1 - Khám phá Thương hiệu & Sản phẩm Nổi bật (Priority: P1) 🎯 MVP

**Goal**: Mang đến ấn tượng thương hiệu Tiệm Bánh Ngõ đỏ đô – kem ấm sang trọng ngay từ màn hình đầu tiên, tôn vinh logo tiệm, câu chuyện vỏ bánh Donut ủ chậm kiểu Đài Loan và khối Món mới & Combo tiết kiệm.

**Independent Test**: Mở trang chủ thấy rõ logo, Hero đỏ đô ấm áp, 3 giá trị cốt lõi (Donut ủ chậm Đài Loan, Tiramisu Mascarpone Ý, Đối tác Con Soc Coffee), Món mới & Combo tiết kiệm kèm nút thêm giỏ và CTA mở QR.

- [X] T011 [P] [US1] Xây dựng thanh điều hướng cố định `src/components/Navbar.tsx` (logo chính thức, menu desktop/mobile drawer, nút mở QR, nút giỏ hàng với `aria-live`)
- [X] T012 [P] [US1] Xây dựng khu vực Hero đỏ đô nổi bật `src/components/HeroSection.tsx` (logo & tagline *"Good Things, Every Day."*, ảnh studio Donut thật, thống kê ngắn, 2 CTA chính)
- [X] T013 [P] [US1] Xây dựng phân khu câu chuyện vỏ bánh ủ chậm & điểm khác biệt của Ngõ `src/components/StoryAndHighlights.tsx`
- [X] T014 [P] [US1] Xây dựng phân khu Món Mới & Combo Tiết Kiệm (`Bánh mì kem phô mai 25K`, `Bánh mì chuột gà xé 15K`, `Combo 1: 39K`, `Combo 2: 59K`) trong `src/components/ComboBannerSection.tsx`

---

## Phase 4: User Story 2 - Duyệt Thực đơn Hàng ngày & Lọc/Tìm kiếm (Priority: P1)

**Goal**: Giúp khách hàng dễ dàng duyệt toàn bộ 53 món hằng ngày, lọc theo 6 danh mục, tìm kiếm tiếng Việt không dấu mượt mà (`useDeferredValue`) và xem chi tiết món trước khi thêm vào giỏ.

**Independent Test**: Lọc từng tab, tìm kiếm `"tra ba tuoc"`, `"matcha"`, mở `ProductDetailModal`, chọn số lượng & ghi chú và thêm vào giỏ.

- [X] T015 [P] [US2] Xây dựng phân khu Thực đơn Hằng ngày có lọc danh mục, nhóm phụ trực quan và tìm kiếm không dấu trong `src/components/MenuSection.tsx`
- [X] T016 [P] [US2] Xây dựng hộp thoại chi tiết sản phẩm hỗ trợ `Escape` & focus management trong `src/components/ProductDetailModal.tsx`

---

## Phase 5: User Story 3 - Bộ sưu tập Bánh Kem Đặt Trước & Đặt bánh qua Mã QR (Priority: P1)

**Goal**: Trưng bày 26 mẫu bánh kem thực tế phân dòng rõ ràng, bảng giá theo size (10cm–20cm) và tích hợp **mã QR đặt bánh sinh nhật** cực kỳ trực quan, dễ quét lẫn dễ đặt trên di động.

**Independent Test**: Lọc 3 dòng bánh kem, mở 1 mẫu chọn size khác nhau xem giá đổi ngay, hiển thị rõ mã QR + địa chỉ + nhãn "Đặt trước 2–3 ngày" & "Đặt cọc 100.000đ", bấm nút "Tải mã QR" và "Sao chép mẫu bánh".

- [X] T017 [P] [US3] Xây dựng phân khu Bánh Kem Đặt Trước (quy trình 3 bước, thẻ mã QR nổi bật trên trang, bộ lọc 3 dòng bánh và lưới 26 mẫu) trong `src/components/BirthdayCakeSection.tsx`
- [X] T018 [P] [US3] Xây dựng hộp thoại chi tiết & tùy biến Bánh Kem kèm mã QR đặt bánh sinh nhật trực tiếp trong `src/components/CakeDetailModal.tsx`
- [X] T019 [P] [US3] Xây dựng hộp thoại Mã QR Đặt Bánh Sinh Nhật nhanh (`QRModal`) mở từ mọi nơi với tính năng phóng to & tải mã QR trong `src/components/QRModal.tsx`

---

## Phase 6: User Story 4 - Giỏ hàng & Gửi Yêu cầu Đặt hàng Nhanh (Priority: P2)

**Goal**: Cho phép gom đơn nhiều loại bánh/nước/combo, kiểm tra hợp lệ `OrderDraft` theo `data-model.md`, sao chép tóm tắt đơn gửi Zalo hoặc mở thẳng Messenger của tiệm.

**Independent Test**: Thêm 3 món, chỉnh số lượng, kiểm tra validate form khi bỏ trống SĐT, điền đủ thông tin và sao chép đơn hàng thành công.

- [X] T020 [US4] Xây dựng ngăn kéo Giỏ hàng trượt & form chốt đơn đa kênh (`OrderDraft.customerName`, `OrderDraft.phone`, `OrderDraft.fulfillment`, `OrderDraft.address` theo `data-model.md`) trong `src/components/CartDrawer.tsx`

---

## Phase 7: User Story 5 - Menu Gốc Lightbox, Cửa hàng & Liên hệ (Priority: P3)

**Goal**: Cung cấp bộ xem 4 tờ Menu gốc sắc nét, bản đồ chỉ đường Phú Nhuận, kết nối Facebook/Google Maps/Hotline và thanh nút nổi truy cập nhanh.

**Independent Test**: Mở 4 tờ Menu gốc trong Lightbox chuyển trái/phải, bấm các liên kết Facebook/Maps/Hotline xác nhận chính xác.

- [X] T021 [P] [US5] Xây dựng thư viện 4 tờ Menu gốc có Lightbox phóng to & phím mũi tên điều hướng trong `src/components/OriginalMenuGallery.tsx`
- [X] T022 [P] [US5] Xây dựng phân khu Cửa hàng Phú Nhuận, Đối tác Con Soc Coffee & Bản đồ chỉ đường trong `src/components/StoreLocationSection.tsx`
- [X] T023 [P] [US5] Xây dựng chân trang thương hiệu nền đỏ đô & cụm nút nổi (QR đặt bánh kem, Messenger, gọi Hotline) trong `src/components/Footer.tsx` và `src/components/FloatingActions.tsx`

---

## Phase 8: Assembly, Verification & Polish (Tích hợp, Tự kiểm thử & Sửa lỗi)

**Purpose**: Kết nối toàn bộ thành phần vào `App.tsx`, chạy kiểm tra TypeScript/Vite build và tự động kiểm thử trực quan trên trình duyệt Desktop & Mobile, khắc phục toàn bộ lỗi nếu có.

- [X] T024 Lắp ráp toàn bộ ứng dụng, quản lý trạng thái modal và điểm vào trong `src/App.tsx` và `src/main.tsx`
- [X] T025 Chạy kiểm tra TypeScript (`npx.cmd tsc --noEmit`) và Production Build (`npm.cmd run build`), sửa mọi lỗi biên dịch nếu phát sinh
- [X] T026 Khởi chạy dev server và tự động kiểm thử trình duyệt (Desktop 1440px & Mobile 375px): kiểm tra 100% ảnh tải thành công, không tràn ngang, 0 lỗi Console, test thực tế lọc thực đơn, tìm kiếm không dấu, modal bánh kem + mã QR, giỏ hàng và Lightbox menu gốc; sửa triệt để mọi lỗi phát hiện được và xác minh lại.

---

## Phase 9: Refinement Pass (Đồng bộ Link QR đặt bánh kem, Drive thực tế, Zalo & Font Inter)

- [X] T027 Tách nền tròn gọn 26 ảnh bánh kem đặt trước đồng bộ `https://tiembanhngo96.netlify.app/` và tối ưu 8 ảnh không gian thực tế từ Google Drive vào `public/assets/store/`
- [X] T028 Đổi hệ thống font chữ toàn trang sang `Inter` (`index.html`, `src/index.css`, `design-system/tiem-banh-ngo/`) và gắn liên hệ Zalo `0989 219 220` (`https://zalo.me/0989219220`) tại Navbar, Hero, CartDrawer, BirthdayCakeSection, StoreLocationSection, Footer và FloatingActions
- [X] T029 Để trống hình ảnh (`image: undefined`) cho các món chưa có hình riêng (Menu nước, cà phê, Tiramisu, Mousse, Cakes & Desserts) với giao diện thẻ thực đơn tinh tế trong `src/data/menu.ts`, `src/components/MenuSection.tsx`, `src/components/ProductDetailModal.tsx`
- [X] T030 Loại bỏ luồng đặt bánh kem trùng lặp, tích hợp trọn vẹn quy trình 3 bước đặt bánh sinh nhật + VietQR cọc 100K + gửi Zalo từ `https://tiembanhngo96.netlify.app/` trong `src/components/BirthdayCakeSection.tsx` (kèm lối tắt mã QR rời) và giữ Donut/Bánh lạnh làm chủ đạo
- [X] T031 Xây dựng mục Tin tức & Không gian thực tế `src/components/NewsAndStorySection.tsx` sử dụng ảnh thực tế từ Google Drive `Ngõ`
- [X] T032 Biên dịch bản mới (`npm.cmd run build`) và kiểm thử lại toàn diện trên trình duyệt Desktop & Mobile

---

## Phase 10: Multi-Page Architecture, QR Cleanup & Circular Zalo Button

- [X] T033 Chuyển ứng dụng sang cấu trúc đa trang gọn gàng (`Trang chủ` chỉ giữ Tổng quan, lối tắt chuyên mục, 4 Donut nổi bật và Cửa hàng + Bản đồ; tách riêng `Thực đơn`, `Món mới & Combo`, `Đặt bánh kem`, `Chuyện Ngõ`) trong `src/App.tsx`, `src/components/Navbar.tsx`, `src/components/StoryAndHighlights.tsx`, `src/components/Footer.tsx`
- [X] T034 Gỡ bỏ hoàn toàn tùy chọn/nút/modal quét mã QR đặt bánh (`QRModal.tsx` và mọi nút QR ở Navbar, Hero, FloatingActions, Footer, BirthdayCakeSection), giữ nguyên VietQR cọc 100K ở Bước 3
- [X] T035 Tối ưu cụm nút nổi góc phải thành 3 nút hình tròn 48×48px đồng bộ gồm nút Zalo xanh biểu tượng Zalo, Messenger và Gọi điện trong `src/components/FloatingActions.tsx` và kiểm thử lại PASS 100% trên Desktop & Mobile

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** → **Phase 2 (Foundational)** → **Phases 3–7 (User Stories có thể phát triển song song theo nhóm file độc lập)** → **Phase 8 (Assembly & Verification)**.
- **MVP Scope**: Hoàn thiện Phase 1 + 2 + US1 + US2 + US3, sau đó bổ sung đầy đủ US4 + US5 và kiểm định toàn diện ở Phase 8.
