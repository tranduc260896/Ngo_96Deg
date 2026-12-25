# Implementation Plan: Website Tiệm Bánh Ngõ by 96 Degrees

**Branch**: `001-tiem-banh-ngo-website` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

**Input**: Đặc tả tính năng từ `/specs/001-tiem-banh-ngo-website/spec.md`

## Summary

Xây dựng website quảng bá và chào bán sản phẩm hoàn chỉnh cho **Tiệm Bánh Ngõ by 96 Degrees** (220/19 Nguyễn Trọng Tuyển, Phú Nhuận) mang sắc đỏ đô chủ đạo (`#801C28`) kết hợp nền kem ấm (`#FDF9EE`) và logo viết tay chính thức của tiệm. Website tham khảo bố cục hiện đại của Cái Lò Nướng, sự chỉn chu bảng giá theo size của Givral Bakery và khối combo/giỏ hàng đặt nhanh của Sugar Town; tích hợp toàn bộ 53 sản phẩm bán hằng ngày, bộ sưu tập 26 mẫu bánh kem đặt trước và **mã QR đặt bánh sinh nhật** do chủ tiệm cung cấp, tuân thủ hệ thống thiết kế UI/UX Pro Max.

## Technical Context

**Language/Version**: TypeScript 5.8 + React 19 + Python 3 (xử lý tài nguyên ảnh tĩnh)

**Primary Dependencies**: Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react` (SVG icons)

**Storage**: `localStorage` cho giỏ hàng cục bộ (`tiembanhngo_cart_v1`); dữ liệu danh mục tĩnh định kiểu chặt trong `src/data/`

**Testing**: Kiểm tra kiểu TypeScript (`tsc --noEmit`), build production (`vite build`), và kiểm thử trình duyệt trực quan end-to-end (Desktop 1440px + Mobile 375px, ảnh, bộ lọc, modal, giỏ hàng, QR, console errors)

**Target Platform**: Trình duyệt web hiện đại (Mobile-first 375px đến Desktop 1440px+)

**Project Type**: Single-page web application (Frontend tĩnh, sẵn sàng triển khai lên Vercel / Firebase Hosting)

**Performance Goals**: Tải nhanh hình ảnh WebP nén chuẩn, `CLS < 0.1`, mượt 60fps khi lọc tìm kiếm với `useDeferredValue`

**Constraints**: Độ tương phản >= 4.5:1 (WCAG AA), 0 emoji làm icon, hỗ trợ `prefers-reduced-motion`, 100% ảnh sản phẩm & QR thật từ thư mục `NTT220_PIC`

**Scale/Scope**: 1 ứng dụng web đa phân khu hoàn chỉnh gồm 53 món thực đơn hàng ngày, 26 mẫu bánh kem đặt trước, 4 tờ menu gốc Lightbox, giỏ hàng trượt và trung tâm đặt bánh QR

## Constitution Check

*GATE: Đánh giá trước thiết kế và tái đánh giá sau Phase 1 — TẤT CẢ ĐẠT (PASS).*

- **Nguyên tắc I (Bản sắc Đỏ Đô & Logo thật)**: PASS — Trích xuất trực tiếp logo từ Menu gốc, dùng đúng mã màu `#801C28` / `#811F20` & `#FDF9EE`.
- **Nguyên tắc II (UI/UX Pro Max & A11y)**: PASS — `Playfair Display` + `Be Vietnam Pro`, Lucide SVG icons, focus ring rõ, modal hỗ trợ `Escape` & quản lý focus, tương phản > 4.5:1, vùng chạm >= 44px.
- **Nguyên tắc III (Đặt bánh đa kênh & Mã QR)**: PASS — Mã QR xuất hiện ở khu vực riêng nổi bật, thanh điều hướng, modal đặt bánh kem từng mẫu, có tải ảnh QR cho di động.
- **Nguyên tắc IV (Hiệu năng & Tài nguyên thật)**: PASS — Script Python tối ưu toàn bộ ảnh `NTT220_PIC` sang WebP trong `public/assets/`.
- **Nguyên tắc V (Verification-First)**: PASS — Kế hoạch gồm bước build + chạy dev server + kiểm thử trực tiếp trên trình duyệt thực tế và sửa lỗi.

## Project Structure

### Documentation (this feature)

```text
specs/001-tiem-banh-ngo-website/
├── plan.md              # Kế hoạch triển khai này
├── research.md          # Phân tích đối thủ (Cái Lò Nướng, Givral, Sugar Town) & quyết định kỹ thuật
├── data-model.md        # Định nghĩa thực thể MenuItem, BirthdayCake, CartItem, StoreInfo
├── quickstart.md        # Kịch bản chạy và kiểm định end-to-end
├── checklists/
│   └── requirements.md  # Checklist kiểm định chất lượng đặc tả (16/16 đạt)
├── contracts/
│   └── ui-contracts.md  # Hợp đồng giao diện, modal, giỏ hàng và bộ lọc
└── tasks.md             # Danh sách công việc theo từng User Story
```

### Source Code (repository root)

```text
design-system/tiem-banh-ngo/
├── MASTER.md            # Hệ thống thiết kế UI/UX Pro Max đã tinh chỉnh màu đỏ Ngõ
├── tokens.css           # Design tokens CSS variables
└── tokens.json          # W3C DTCG tokens

scripts/
└── prepare_assets.py    # Script trích xuất logo trong suốt, cắt ảnh menu & nén WebP ảnh bánh

public/
└── assets/
    ├── brand/           # logo-red.png, logo-cream.png, qr-dat-banh-kem.jpg
    ├── donuts/          # 16 ảnh Donut (10 studio + 6 cắt từ Menu 1)
    ├── menu/            # 4 tờ Menu gốc nén WebP + ảnh cắt Món mới, Combo, Tiramisu, Mousse, Drinks
    └── cakes/           # 26 ảnh Bánh Kem Đặt Trước nén WebP

src/
├── main.tsx
├── App.tsx
├── index.css            # Tailwind v4 + Design tokens + typography + reduced-motion
├── types/
│   └── index.ts         # Kiểu dữ liệu theo data-model.md
├── data/
│   ├── store.ts         # Thông tin cửa hàng, Facebook, Maps, Hotline, QR
│   ├── menu.ts          # 53 sản phẩm hàng ngày (Donut, Món mới & Combo, Bakery, Drinks)
│   └── cakes.ts         # 26 mẫu bánh kem đặt trước (Tiramisu, BLTM, Flan Gato)
├── utils/
│   └── format.ts        # Định dạng VND, chuẩn hóa tìm kiếm tiếng Việt không dấu, tạo text đơn hàng
├── context/
│   └── CartContext.tsx  # Quản lý giỏ hàng + localStorage + toast thông báo
└── components/
    ├── Navbar.tsx
    ├── HeroSection.tsx
    ├── StoryAndHighlights.tsx
    ├── ComboBannerSection.tsx
    ├── MenuSection.tsx
    ├── BirthdayCakeSection.tsx
    ├── OriginalMenuGallery.tsx
    ├── StoreLocationSection.tsx
    ├── Footer.tsx
    ├── ProductDetailModal.tsx
    ├── CakeDetailModal.tsx
    ├── QRModal.tsx
    ├── CartDrawer.tsx
    ├── FloatingActions.tsx
    └── ToastNotification.tsx
```

**Structure Decision**: Chọn cấu trúc Single Frontend Project đặt trực tiếp tại thư mục gốc workspace (giữ nguyên vẹn thư mục ảnh gốc `NTT220_PIC/` của chủ tiệm làm nguồn đọc chỉ xem, xuất toàn bộ tài nguyên đã tối ưu vào `public/assets/`).

## Complexity Tracking

Không có vi phạm Hiến pháp dự án cần ngoại lệ.
