# Hướng dẫn Chạy & Kiểm thử Nhanh (Quickstart Validation)

**Feature**: Website Tiệm Bánh Ngõ by 96 Degrees (`001-tiem-banh-ngo-website`)

## Điều kiện tiên quyết
- Node.js >= 20, `npm.cmd` (trên Windows PowerShell)
- Python 3.x + Pillow (nếu cần chạy lại script tối ưu ảnh tài nguyên)

## Khởi chạy cục bộ
```powershell
npm.cmd install
npm.cmd run dev
```
Truy cập địa chỉ local hiển thị trên terminal (mặc định `http://localhost:5173`).

## Kiểm tra Build Production
```powershell
npm.cmd run build
```
Kỳ vọng: Không có lỗi TypeScript (`tsc`) và Vite sinh thư mục `dist/` thành công.

## Kịch bản Kiểm định Trình duyệt End-to-End
1. **Nhận diện & Trang chủ (US1)**: Kiểm tra logo chính thức của Tiệm Bánh Ngõ, tông đỏ đô `#801C28` + nền kem `#FDF9EE`, khu vực Donut ủ chậm kiểu Đài Loan và Món mới & Combo tiết kiệm.
2. **Thực đơn & Tìm kiếm (US2)**: Chuyển qua đủ 6 tab danh mục, thử tìm kiếm không dấu `"tra ba tuoc"` và `"trung muoi"`, mở modal xem chi tiết món.
3. **Bánh kem đặt trước & Mã QR (US3)**: Lọc qua 3 dòng bánh kem (Tiramisu, BLTM, Flan Gato), mở chi tiết 1 mẫu bánh chọn size khác nhau để xem giá cập nhật, mở `QRModal` xác nhận ảnh mã QR gốc sắc nét cùng nhãn `"Đặt trước 2–3 ngày"` và `"Đặt cọc 100.000đ"`.
4. **Giỏ hàng & Chốt đơn (US4)**: Thêm 2 món vào giỏ, mở `CartDrawer`, thay đổi số lượng, nhập thông tin và kiểm tra tạo nội dung đơn hàng thành công.
5. **Menu gốc & Liên hệ (US5)**: Mở Lightbox xem 4 tờ Menu gốc, kiểm tra liên kết Facebook (`tiembanhngo96degreesPN`), Google Maps và Hotline `0989 219 220`.
6. **Responsive & Không lỗi (Constitution V)**: Kiểm tra trên viewport Desktop (`1440×900`) và Mobile (`375×812`) đảm bảo không tràn ngang (`scrollWidth <= innerWidth`), 100% ảnh tải thành công (`complete && naturalWidth > 0`), 0 lỗi Console.
