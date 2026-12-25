# Design System Master File — Tiệm Bánh Ngõ by 96 Degrees

> **LOGIC:** Nguồn chuẩn thiết kế toàn cục kết hợp **UI/UX Pro Max** với bảng màu đo trực tiếp từ ấn phẩm thực đơn chính thức của **Tiệm Bánh Ngõ by 96 Degrees**.

---

**Project:** Tiệm Bánh Ngõ by 96 Degrees
**Updated:** 2026-12-25
**Category:** Artisan Bakery / Patisserie & Cafe
**Design Dials:** Variance 5/10 (Balanced Editorial) | Motion 5/10 (Standard Smooth) | Density 4/10 (Spacious Warm)

---

## Global Rules

### Brand Color Palette (Đỏ Đô Chủ Đạo & Kem Ấm)

| Role | Hex | CSS Variable | Tương phản / Ghi chú |
|------|-----|--------------|----------------------|
| Primary (Đỏ Ngõ) | `#801C28` | `--color-primary` | Màu đỏ đô thương hiệu từ Menu chính thức (9.8:1 trên nền kem) |
| Primary Hover | `#9A2332` | `--color-primary-hover` | Trạng thái hover mượt |
| Primary Deep | `#5A1019` | `--color-primary-deep` | Chân trang, vùng nhấn sâu |
| On Primary | `#FDF9EE` | `--color-on-primary` | Kem sáng trên nền đỏ (9.8:1 AAA) |
| Secondary (Đỏ Rượu) | `#811F20` | `--color-secondary` | Nhãn tiêu đề menu & badge giá |
| Accent (Vàng Bơ) | `#E5B53A` | `--color-accent` | Nhấn Món mới & Combo tiết kiệm |
| On Accent | `#3B0D12` | `--color-on-accent` | Đỏ nâu đậm trên nền vàng bơ (>7.5:1 AAA) |
| Background (Kem Ấm) | `#FDF9EE` | `--color-background` | Nền giấy kem ấm đặc trưng tiệm bánh |
| Surface Soft | `#F6EEDC` | `--color-surface-soft` | Nền khu vực xen kẽ dịu mắt |
| Card | `#FFFFFF` | `--color-card` | Thẻ sản phẩm nổi sạch |
| Foreground (Chữ chính) | `#2E1416` | `--color-foreground` | Nâu rượu đậm (>13:1 trên nền kem) |
| Muted Foreground | `#6B4C4F` | `--color-muted-foreground` | Mô tả phụ (>6.2:1 trên nền trắng/kem) |
| Border | `#E9DCC6` | `--color-border` | Đường viền ấm nhẹ |
| Ring | `#801C28` | `--color-ring` | Vòng focus bàn phím rõ nét |

### Typography (Đồng bộ với trang đặt bánh kem QR · Hỗ trợ tiếng Việt 100%)

- **Heading Font:** `Inter` (`font-bold` / `font-extrabold`, `tracking-tight`)
- **Body Font:** `Inter` (`400` / `500` / `600`) — đồng nhất 100% với trang đặt bánh sinh nhật `https://tiembanhngo96.netlify.app/`.

### Spacing & Shadows

- `--space-xs: 4px`, `--space-sm: 8px`, `--space-md: 16px`, `--space-lg: 24px`, `--space-xl: 32px`, `--space-2xl: 48px`, `--space-3xl: 64px`
- `--shadow-sm: 0 2px 6px rgba(90, 16, 25, 0.06)`
- `--shadow-md: 0 8px 20px rgba(90, 16, 25, 0.08)`
- `--shadow-lg: 0 18px 36px rgba(90, 16, 25, 0.14)`

### Pre-Delivery Checklist (UI/UX Pro Max)

- [x] Không dùng emoji làm icon (100% Lucide SVG icons)
- [x] `cursor-pointer` trên mọi phần tử bấm được, vùng chạm >= 44×44px
- [x] Chuyển trạng thái mượt 150–300ms, không giật bố cục
- [x] Độ tương phản văn bản >= 4.5:1 (WCAG AA/AAA)
- [x] Focus-visible rõ ràng cho điều hướng bàn phím, Modal hỗ trợ Escape & focus management
- [x] Tôn trọng `prefers-reduced-motion`
- [x] Responsive chuẩn 375px, 768px, 1024px, 1440px, không cuộn ngang
