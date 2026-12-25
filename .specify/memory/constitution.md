<!--
Sync Impact Report:
- Version change: (new) -> 1.0.0 (Initial ratification)
- Modified principles: Khởi tạo 5 nguyên tắc cốt lõi cho website Tiệm Bánh Ngõ by 96 Degrees
- Added sections: Core Principles (I-V), Tiêu chuẩn Kỹ thuật & UI/UX Pro Max, Quy trình Phát triển & Kiểm định, Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Hiến pháp Dự án Tiệm Bánh Ngõ by 96 Degrees

## Core Principles

### I. Bản sắc Thương hiệu Đỏ Đô & Kem Ấm (Brand-First Identity)
Mọi giao diện PHẢI giữ đúng tinh thần thương hiệu **Tiệm Bánh Ngõ by 96 Degrees** với tông màu đỏ đô/đỏ rượu vang chủ đạo (`#801C28` / `#811F20`), nền kem ấm (`#FDF9EE`), điểm nhấn vàng bơ (`#E8B931`) và logo viết tay chính thức của tiệm kèm tagline *"Good Things, Every Day."* và đối tác *Con Soc Coffee*. Tuyệt đối không thay thế bằng bảng màu đại trà hoặc dùng ảnh stock giả khi tiệm đã cung cấp ảnh thực tế.

### II. Chuẩn mực UI/UX Pro Max & Khả năng Tiếp cận (NON-NEGOTIABLE)
Mọi trang và thành phần giao diện PHẢI tuân thủ hệ thống thiết kế đã thiết lập tại `design-system/tiem-banh-ngo/MASTER.md` kết hợp tinh chỉnh màu đỏ thương hiệu:
- Độ tương phản chữ đạt tối thiểu WCAG AA (`4.5:1` cho văn bản thường, `3:1` cho chữ lớn).
- Toàn bộ biểu tượng PHẢI dùng SVG đồng bộ (Lucide), TUYỆT ĐỐI không dùng emoji làm icon điều hướng hay nút hành động.
- Kích thước vùng chạm tối thiểu `44×44px` trên di động, có `cursor-pointer`, hiệu ứng chuyển trạng thái mượt `150–300ms`, vòng focus rõ ràng cho bàn phím và tôn trọng `prefers-reduced-motion`.
- Mọi hộp thoại (modal/drawer) PHẢI hỗ trợ phím `Escape`, bẫy focus và trả focus khi đóng.

### III. Đặt Bánh Đa Kênh & Trải Nghiệm Mã QR Không Ma Sát
Website PHẢI tối ưu chuyển đổi cho cả hai nhu cầu cốt lõi học hỏi từ các thương hiệu lớn (*Cái Lò Nướng, Givral Bakery, Sugar Town*):
- **Đặt bánh hàng ngày (Donut ủ chậm kiểu Đài Loan, Bánh lạnh Tiramisu/Mousse, Bánh nướng, Món mới, Combo, Đồ uống Con Soc Coffee)**: chọn nhanh, xem chi tiết, thêm giỏ hàng, tính tổng và gửi đơn nhanh qua Messenger/Zalo/Hotline hoặc sao chép đơn hàng.
- **Đặt bánh kem sinh nhật (đặt trước 2–3 ngày, cọc 100.000đ)**: tích hợp nổi bật **mã QR đặt bánh sinh nhật** do chủ tiệm cung cấp ở cả khu vực riêng, thanh điều hướng, modal đặt bánh kem và từng mẫu bánh trong bộ sưu tập 26 mẫu thực tế; hỗ trợ quét trực tiếp trên desktop và tải mã QR / mở liên kết trực tiếp trên điện thoại.

### IV. Hiệu năng & Tối ưu Tài nguyên Hình ảnh
Toàn bộ ảnh gốc độ phân giải cao từ thư mục `NTT220_PIC` PHẢI được tối ưu hóa (nén WebP kích thước hợp lý, tách nền logo sắc nét, giữ nguyên màu sắc chân thực của bánh). Hình ảnh phải có thuộc tính `alt` mô tả tiếng Việt, kích thước cố định (`aspect-ratio`) để tránh nhảy bố cục (`CLS < 0.1`), và áp dụng `loading="lazy"` cho ảnh ngoài vùng nhìn thấy đầu tiên.

### V. Xác minh Thực tế Trước Khi Hoàn Thành (Verification-First)
Không được tuyên bố hoàn thành nếu chưa vượt qua đầy đủ các cổng kiểm định:
- Biên dịch TypeScript & Vite production build không lỗi (`npm.cmd run build`).
- Kiểm thử giao diện thực tế trên trình duyệt ở cả kích thước Desktop (`1440px`) và Mobile (`375px`): kiểm tra không tràn ngang, ảnh tải đủ 100% không vỡ ảnh, không lỗi Console, bộ lọc/tìm kiếm/modal/giỏ hàng/QR hoạt động chính xác.

## Tiêu chuẩn Kỹ thuật & Kiến trúc

- **Ngăn xếp công nghệ**: React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons.
- **Dữ liệu sản phẩm**: Lưu trữ có cấu trúc, định kiểu chặt chẽ (`src/data/`), phản ánh 100% thực đơn, giá bán và chính sách thực tế từ 4 ảnh Menu và 26 ảnh bánh kem đặt trước của tiệm.
- **Typography hỗ trợ tiếng Việt hoàn chỉnh**: `Playfair Display` (tiêu đề mang hơi hướng tiệm bánh thủ công châu Âu - editorial) kết hợp `Be Vietnam Pro` (nội dung cực kỳ rõ nét cho dấu tiếng Việt).
- **Thông tin liên hệ minh bạch**: Địa chỉ `220/19 Nguyễn Trọng Tuyển, P.8, Q. Phú Nhuận, TP. HCM`, Hotline `0989 219 220`, Fanpage Facebook `tiembanhngo96degreesPN`, Google Maps chỉ đường trực tiếp.

## Quy trình Phát triển & Cổng Chất lượng

1. Mọi tính năng mới đi theo luồng SpecKit: `spec.md` → `plan.md` (+ `research.md`, `data-model.md`, `contracts/`, `quickstart.md`) → `tasks.md` → triển khai theo từng giai đoạn.
2. Cập nhật đánh dấu `[X]` trong `tasks.md` sau khi hoàn thành từng hạng mục.
3. Chạy kiểm thử build và kiểm tra trực quan bằng trình duyệt trước khi bàn giao; mọi lỗi phát hiện được phải sửa triệt để và kiểm tra lại.

## Governance

Hiến pháp này có hiệu lực cao nhất đối với mọi quyết định thiết kế, mã nguồn và kiểm thử trong dự án **Tiệm Bánh Ngõ by 96 Degrees**. Mọi sửa đổi Hiến pháp cần tuân theo quy tắc Semantic Versioning (`MAJOR.MINOR.PATCH`) và ghi nhận lý do thay đổi trong Sync Impact Report.

**Version**: 1.0.0 | **Ratified**: 2026-12-25 | **Last Amended**: 2026-12-25
