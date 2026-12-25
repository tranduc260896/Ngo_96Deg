# Hợp đồng Giao diện & Tương tác (UI Contracts)

**Feature**: Website Tiệm Bánh Ngõ by 96 Degrees (`001-tiem-banh-ngo-website`)
**Date**: 2026-12-25

## 1. Hợp đồng Thanh Điều hướng (`Navbar`)
- Luôn cố định trên cùng (`sticky top-0 z-40`), nền kem trong mờ có đường viền tinh tế, không che khuất nội dung neo (`scroll-mt-24` trên mọi section).
- Chứa: Logo chính thức Tiệm Bánh Ngõ (liên kết về đầu trang), 5 mục điều hướng chính (`Trang chủ`, `Thực đơn`, `Bánh kem QR`, `Combo mới`, `Cửa hàng`), nút CTA nổi bật `Đặt bánh kem QR` (mở `QRModal`), và nút Giỏ hàng có badge số lượng sống (`aria-live="polite"`).
- Mobile (`< 1024px`): có nút menu 44×44px mở drawer điều hướng đầy đủ, giữ nút QR & Giỏ hàng truy cập tức thì.

## 2. Hợp đồng Bộ lọc & Tìm kiếm Thực đơn (`MenuSection`)
- Input tìm kiếm sử dụng `useDeferredValue` để giữ mượt khung hình khi gõ nhanh; chuẩn hóa bỏ dấu tiếng Việt (`normalizeVietnamese`) trước khi khớp `name`, `description`, `subCategory`.
- Tab danh mục hiển thị số lượng món từng nhóm, hỗ trợ `role="tablist"`, `aria-selected`.
- Mỗi `ProductCard` hiển thị ảnh `aspect-square`, giá định dạng `35.000đ`, nhãn nổi bật, nút `Xem chi tiết` và nút `+ Thêm` có phản hồi toast.

## 3. Hợp đồng Khu vực & Hộp thoại Đặt Bánh Kem QR (`BirthdayCakeSection` + `CakeDetailModal` + `QRModal`)
- `BirthdayCakeSection`:
  - Trưng bày **Banner Quy trình 3 bước đặt bánh sinh nhật** kèm thẻ **Mã QR Đặt Bánh Sinh Nhật** hiển thị trực tiếp ngay trên trang (ảnh gốc rõ nét, badge `Đặt trước 2–3 ngày` & `Đặt cọc 100.000đ`, nút `Phóng to QR`, nút `Tải mã QR về máy`).
  - Lọc 26 mẫu bánh theo 4 tab: `Tất cả (26)`, `Tiramisu (15)`, `Bông Lan Trứng Muối (6)`, `Flan Gato (5)`.
  - Mỗi thẻ hiển thị mã mẫu (`TM-01`..`FG-05`), ảnh thực tế, giá khởi điểm (`Từ 150.000đ`), số lượng size và nút `Chọn size & Đặt QR`.
- `CakeDetailModal`:
  - Chọn size bánh (cập nhật giá tức thì), nhập lời chúc viết lên bánh, chọn ngày nhận bánh (mặc định +2 ngày từ hôm nay), hiển thị **mã QR đặt bánh sinh nhật** ngay bên cạnh để quét trực tiếp hoặc bấm `Sao chép mẫu đã chọn` / `Thêm vào giỏ` / `Nhắn Fanpage đặt bánh`.
- Mọi Modal (`ProductModal`, `CakeDetailModal`, `QRModal`, `MenuLightbox`, `CartDrawer`) PHẢI:
  - Đóng khi bấm phím `Escape` hoặc nhấp nền mờ.
  - Khóa cuộn nền khi mở, tự động đưa focus vào dialog và trả focus về nút kích hoạt khi đóng.

## 4. Hợp đồng Giỏ hàng & Chốt đơn (`CartDrawer`)
- Lưu trữ tự động trong `localStorage` dưới khóa `tiembanhngo_cart_v1`.
- Cho phép tăng/giảm/xóa từng món, hiển thị tổng tiền định dạng `VND`.
- Form thông tin khách (`OrderDraft`): kiểm tra hợp lệ gần từng ô nhập (tên không trống, SĐT hợp lệ, địa chỉ bắt buộc nếu chọn giao tận nơi).
- Hai hành động chốt đơn:
  1. `Sao chép đơn hàng (gửi Zalo / Quét QR)`: sao chép văn bản định dạng đầy đủ danh sách món + tổng tiền + thông tin nhận hàng và hiển thị thông báo đã sao chép.
  2. `Gửi đơn qua Facebook Messenger`: sao chép đơn hàng đồng thời mở `https://m.me/tiembanhngo96degreesPN` trong tab mới.
