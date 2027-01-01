# Nghiên cứu & Quyết định Kỹ thuật: PWA Kiểm Kho & Báo Bếp Tiệm Bánh Ngõ

**Feature**: `002-inventory-kitchen-pwa` | **Date**: 2026-12-31

## 1. Chiến lược Triển khai Ứng dụng Di động (iOS & Android)

- **Decision**: Triển khai dạng **Progressive Web App (PWA)** chạy tại đường dẫn `/kho` (`kho.html` riêng biệt với `manifest-kho.json` và `sw-kho.js`), dùng chung nền tảng React 19 + TypeScript + Vite + Tailwind CSS v4 của dự án.
- **Rationale**:
  - Chạy ngay trên cả iOS (Safari → Chia sẻ → Thêm vào Màn hình chính) và Android (Chrome → Cài đặt ứng dụng) mà không tốn phí duyệt App Store / Google Play.
  - Entry `kho.html` riêng giúp tệp `manifest-kho.json` có `start_url: "/kho"` và tên hiển thị `"Kho Bánh Ngõ"`, tách biệt hoàn toàn khỏi trang web khách hàng khi ghim lên màn hình điện thoại nhân viên.
  - Đáp ứng thẻ `apple-mobile-web-app-capable`, `viewport-fit=cover` và `safe-area-inset-bottom` để không bị cấn thanh home indicator trên iPhone.
- **Alternatives considered**:
  - *React Native / Flutter*: Tốn thời gian cài môi trường build native, yêu cầu tài khoản Apple Developer (\$99/năm) để cài lâu dài trên iOS, không cần thiết cho ứng dụng nội bộ 1 cửa hàng.
  - *Chung 1 file `index.html` dùng hash `#kho`*: Khi cài PWA ra màn hình chính iOS/Android, manifest sẽ mở trang chủ bán hàng thay vì mở thẳng vào app Kho. Do đó dùng multi-page Vite (`kho.html`) vượt trội hơn hẳn.

## 2. Lưu trữ Dữ liệu & Đồng bộ Chốt ca (Không API KiotViet)

- **Decision**: Lưu trữ **Local-first** bằng `localStorage` có cấu trúc phiên bản hóa (`schemaVersion: 1`), kèm thao tác **Sao chép tin nhắn Zalo 1 chạm** (cho Lệnh Báo Bếp và Báo cáo Ngày) và **Xuất/Nhập sao lưu JSON**.
- **Rationale**:
  - Mở lên dùng được ngay lập tức, tốc độ phản hồi tức thời, không lo mất mạng trong khu bếp hay hết hạn phiên đăng nhập.
  - Tương thích 100% với quy trình SOP hiện tại của Tiệm Bánh Ngõ (Quầy và Bếp giao tiếp hằng ngày qua nhóm Zalo bếp & quản lý).
  - Lớp `inventoryStore.ts` được tách rời khỏi giao diện, sẵn sàng gắn thêm đồng bộ cloud (Firebase/Supabase) ở phiên bản sau nếu quán mở rộng nhiều chi nhánh.
- **Alternatives considered**:
  - *Yêu cầu cài Firebase/Supabase ngay*: Cần người dùng tạo dự án, cấu hình biến môi trường và luật bảo mật trước khi chạy được app; dễ cản trở việc dùng ngay.

## 3. Thuật toán Tái tạo Tồn đầu ngày & Báo cáo Lịch sử Chính xác

- **Decision**: Mỗi giao dịch (`StockTransaction`) lưu chính xác `displayDelta` và `freezerDelta` thực sự đã áp dụng vào kho, kèm `businessDate` (`YYYY-MM-DD` theo múi giờ địa phương `Asia/Ho_Chi_Minh` / máy người dùng). Báo cáo cho bất kỳ ngày `D` nào tính tồn cuối ngày `D` bằng cách lấy tồn hiện tại trừ đi tổng biến động của các giao dịch sau ngày `D`, và tồn đầu ngày `D` bằng tồn cuối ngày `D` trừ đi tổng biến động trong ngày `D`.
- **Rationale**:
  - Đảm bảo tính bất biến toán học tuyệt đối: `Tồn đầu(D) + Nhập/Fill/Điều chỉnh(D) - Bán/Hủy(D) === Tồn cuối(D)` và `Tồn cuối(D) === Tồn đầu(D + 1)`.
  - Không bao giờ bị mất liên kết tồn kho khi qua 00:00 ngày mới hoặc khi nhân viên nhấn Hoàn tác (Undo) một giao dịch.
- **Alternatives considered**:
  - *Tạo snapshot cuối ngày thủ công*: Nếu nhân viên quên bấm "Chốt ngày" thì tồn đầu hôm sau bị đứt gãy giống lỗi thường gặp trong file Excel.

## 4. Thuật toán Lệnh Báo Bếp cho 5 Nhóm Quy tắc Đặc thù

- **Decision**: Xây dựng module thuần túy (`src/inventory/engine/replenishment.ts`) xử lý riêng biệt 5 quy tắc nghiệp vụ:
  1. **2 tủ liên kết (Mousse, Tiramisu)**: Tính `canThawNow = min(displayDeficit, freezerQty)` để ưu tiên rã đông fill tủ mát trước; đồng thời tính `kitchenProduceQty = max(0, freezerMin - (freezerQty - canThawNow)) + (displayDeficit - canThawNow)` để bếp làm đủ bù cấp đông sau khi rã đông (và bù phần tủ mát chưa đủ hàng rã đông).
  2. **Ngưỡng kích hoạt Su kem (`reorderThreshold = 5`, `displayTarget = 13`)**: Chỉ báo làm mới khi `displayQty < 5`, lúc đó gợi ý làm `13 - displayQty` hộp. Từ `5` đến `13` hộp là trạng thái Ổn định.
  3. **Ưu tiên bơm vị hết trước (Bông lan trứng muối, `displayTarget = 6`/vị)**: Ghi nhận `emptiedAt` ngay khi vị giảm về `0` (xóa khi được nhập/fill > 0). Xếp hạng ưu tiên: vị chạm `0` trước đứng đầu, tiếp đến các vị có tồn thấp nhất.
  4. **Sản xuất theo bội số mẻ (Bánh bơ chanh vàng, `displayTarget = 5`, `batchSize = 5`)**: Khi tồn `< 5`, tính `batches = Math.ceil((5 - displayQty) / 5)` để báo rõ số mẻ cần nướng (mặc định 1 mẻ = 5 cái).
  5. **Chỉ tủ cấp đông (Vỏ bánh mì chuột = 40, Vỏ bánh mì kem phô mai = 10)**: Khi nhập bán Bánh mì chuột / Bánh mì kem phô mai trên KiotViet hoặc App → tự trừ thẳng tồn Vỏ bánh trong tủ cấp đông và báo bếp bổ sung phần thiếu (`freezerMin - freezerQty`).

## 5. Biểu đồ Báo cáo Tháng & Xuất CSV Tiếng Việt

- **Decision**: Vẽ biểu đồ cột xu hướng theo ngày bằng **SVG thuần responsive** (không thêm thư viện chart nặng) và xuất CSV có prefix **UTF-8 BOM (`\uFEFF`)**.
- **Rationale**:
  - Giữ kích thước bundle JS siêu nhẹ cho mạng 4G trên điện thoại; biểu đồ hỗ trợ chạm/hover xem chi tiết từng ngày và chuyển đổi giữa Doanh thu / Số lượng bánh.
  - UTF-8 BOM đảm bảo file `.csv` mở trực tiếp bằng Microsoft Excel trên Windows/macOS hiển thị chuẩn 100% dấu tiếng Việt.
