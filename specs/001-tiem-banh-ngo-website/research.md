# Nghiên cứu & Quyết định Kỹ thuật (Phase 0 Research)

**Feature**: Website Tiệm Bánh Ngõ by 96 Degrees (`001-tiem-banh-ngo-website`)
**Date**: 2026-12-25

## 1. Phân tích Tham khảo Thương hiệu Bánh Ngọt Việt Nam

| Thương hiệu | Điểm mạnh học hỏi áp dụng cho Tiệm Bánh Ngõ |
|---|---|
| **Cái Lò Nướng** (`cailonuong.com`) | Phong cách hiện đại, chụp cận kết cấu bánh trên nền sạch, làm nổi bật triết lý cốt bánh (Ngõ: vỏ Donut ủ chậm kiểu Đài Loan mềm như bông, Tiramisu mascarpone Ý), thanh điều hướng gọn ghẽ có giỏ hàng trượt và lọc danh mục mượt. |
| **Givral Bakery** (`givralbakery.com.vn`) | Sự sang trọng cổ điển, hệ thống bảng giá rõ ràng theo từng kích thước bánh kem (10cm–20cm), banner chính sách đặt trước minh bạch ("Đặt trước 2–3 ngày, cọc 100.000đ"), chân trang thông tin cửa hàng đáng tin cậy. |
| **Sugar Town** (`sugartown.vn`) | Khối khuyến mãi Combo tiết kiệm nổi bật (Combo 1: 39K, Combo 2: 59K), gọi món kết hợp bánh + trà/cà phê (Con Soc Coffee), giỏ hàng trượt bên phải chốt đơn nhanh trên điện thoại. |

## 2. Quyết định Ngăn xếp Công nghệ (Tech Stack)

- **Decision**: Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Lucide React.
- **Rationale**: Tốc độ khởi tạo & build siêu nhanh, bundle nhỏ gọn, dễ deploy tĩnh (Vercel / Firebase Hosting / Netlify), hỗ trợ TypeScript kiểm lỗi dữ liệu thực đơn nghiêm ngặt, tích hợp mượt với chuẩn `ui-ux-pro-max` (`react` + `html-tailwind`).
- **Alternatives considered**:
  - Next.js App Router: Nặng hơn mức cần thiết cho một website giới thiệu + đặt bánh tĩnh không cần SSR database.
  - HTML/CSS/JS thuần: Khó bảo trì trạng thái giỏ hàng, lọc/tìm kiếm không dấu, quản lý focus trong modal và 79 sản phẩm thực tế.

## 3. Quyết định Hệ thống Thiết kế (UI/UX Pro Max + Brand Identity)

- **Decision**: Hợp nhất khung cấu trúc từ `design-system/tiem-banh-ngo/MASTER.md` với bảng màu đo trực tiếp từ 4 ảnh Menu chính thức của tiệm:
  - Đỏ đô chủ đạo (Crimson / Burgundy): `#801C28` (nhấn sâu `#5C111A`, sáng hover `#9A2332`) — tương phản trên nền kem `#FDF9EE` đạt **~9.8:1** (vượt xa WCAG AAA).
  - Nền kem ấm (Warm Cream): `#FDF9EE`, bề mặt thẻ trắng ngà `#FFFFFF`, bề mặt phụ `#F7EFE0`.
  - Điểm nhấn Vàng Bơ (Butter Gold): `#E5B53A` (dùng làm nhãn nổi bật/combo trên nền đỏ đậm `#801C28`, chữ tối `#4A1016` đạt tương phản >7:1).
  - Màu chữ chính: `#2E1416` (độ tương phản >13:1 trên nền kem).
- **Typography**: `Playfair Display` (tiêu đề serif sang trọng, hỗ trợ tiếng Việt 100%) + `Be Vietnam Pro` (nội dung & UI tiếng Việt rõ nét, cân đối dấu thanh).
- **Rationale**: Phản ánh trung thực màu đỏ thương hiệu mà chủ tiệm yêu cầu trong khi vẫn đạt tuyệt đối các quy tắc tương phản và khả năng đọc của UI/UX Pro Max.

## 4. Chiến lược Xử lý Tài nguyên Thực tế & Mã QR

- **Decision**: Viết script Python (`Pillow`) tự động xử lý toàn bộ tài nguyên từ `NTT220_PIC/` và ảnh mã QR người dùng tải lên vào thư mục `public/assets/`:
  1. Tách nền trong suốt cho logo chính thức `"Tiệm bánh Ngõ by 96 Degrees"` từ `Menu` (tạo 2 phiên bản: đỏ đô cho nền sáng `logo-red.png` và kem sáng cho nền đỏ `logo-cream.png`).
  2. Tối ưu 10 ảnh studio Donut (`b1.png`–`b10.png`) thành WebP `800×800` sắc nét, ghép đúng 10 vị trên Donut Menu.
  3. Cắt chính xác 6 vị Donut còn lại (Táo quế, Trà bá tước, 4 Donut không nhân) và ảnh Món mới / Combo / Tiramisu / Mousse / Đồ uống từ ảnh Menu gốc, chuyển sang WebP.
  4. Tối ưu 26 ảnh Bánh Kem Đặt Trước sang WebP `800×800` giữ trọn chất lượng, đồng thời nén 4 tờ Menu gốc sang WebP chất lượng cao cho Lightbox.
  5. Lưu nguyên bản ảnh **Mã QR Đặt Bánh Sinh Nhật** (`public/assets/qr-dat-banh-kem.jpg`) không nén mất chi tiết để Camera & Zalo quét chuẩn 100%, đồng thời cung cấp nút tải ảnh QR cho người dùng điện thoại.
- **Alternatives considered**: Dùng trực tiếp ảnh gốc chưa tối ưu (>40MB tổng) sẽ làm trang tải chậm và dễ gây CLS.
