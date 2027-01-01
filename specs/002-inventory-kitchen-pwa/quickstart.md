# Hướng dẫn Kiểm định End-to-End: PWA Kiểm Kho, Báo Bếp & Đối Soát Tiệm Bánh Ngõ

**Feature**: `002-inventory-kitchen-pwa` | **Updated**: 2027-01-01

## 1. Lệnh Kiểm thử & Chạy ứng dụng

```powershell
npm.cmd test        # Chạy toàn bộ unit test Vitest
npm.cmd run build   # Kiểm tra TypeScript strict & build production (index.html + kho.html)
npm.cmd run dev     # Mở server tại http://localhost:5173/kho
```

## 2. Kịch bản Kiểm định 2 Vòng Kiểm soát (Không trừ tồn 2 lần)

1. **Vòng 1 (Tab Tủ kho & Báo bếp)**:
   - Bấm `Bán -1` trên `Mousse Dâu` 3 lần → tủ mát từ `6` về `3`, tủ cấp đông vẫn `4` (tổng 7).
   - Qua tab **Báo bếp** → xác nhận báo **Rã đông & Fill +3 hộp** và **Bếp làm mới +3 hộp** vào cấp đông.
2. **Vòng 2 (Tab Đối soát — KHÔNG trừ tồn lần 2)**:
   - Chuyển sang tab **Đối soát**, kiểm tra chỉ có **1 cột Bán KiotViet** (không có cột App).
   - Thử nhập `Bán KiotViet = 2` (lệch `-1` vì lý thuyết `10 - 2 = 8`, thực tế `7`), để trống giải trình và bấm **Lưu Đối soát Chốt ca** → xác nhận hệ thống **chặn lưu** và tô đỏ ô giải trình bắt buộc.
   - Bấm 1 chip lý do giải trình (VD: `"Hủy / hỏng bánh chưa kịp ghi"`) rồi bấm **Lưu Đối soát Chốt ca** → lưu thành công.
   - Quay lại tab **Tủ kho** → xác nhận `Mousse Dâu` vẫn còn **đúng 3 hộp tủ mát / 4 hộp cấp đông** (tuyệt đối không bị trừ lần 2!).
3. **Báo cáo Ngày & Tháng**:
   - Vào tab **Báo cáo → Báo cáo Ngày**: thấy huy hiệu **Đã chốt · Lệch 1 món**, hộp **Danh sách món lệch kho & giải trình**, bảng đối soát đủ cột và nút Copy Zalo / Xuất CSV.
   - Vào **Báo cáo Tháng**: xem 4 KPI (`Doanh thu tháng`, `Tổng bánh bán`, `Bánh hủy (%)`, `Số lượt lệch kho`), biểu đồ SVG theo ngày, bảng hiệu quả từng loại bánh và danh sách từng ngày.
