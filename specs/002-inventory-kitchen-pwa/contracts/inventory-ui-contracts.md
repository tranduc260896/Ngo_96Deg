# Hợp đồng Giao diện & Thao tác: PWA Kiểm Kho, Báo Bếp & Đối Soát Tiệm Bánh Ngõ

**Feature**: `002-inventory-kitchen-pwa` | **Updated**: 2027-01-01

## 1. Hợp đồng 5 Tab Điều hướng Chính

| Tab ID | Nhãn | Icon Lucide | Chức năng |
|---|---|---|---|
| `stock` | Tủ kho | `Refrigerator` | Vòng 1: Xem tồn 2 tủ, bấm `Bán -1` / `Trừ vỏ -1`, Rã đông Fill, Nhập bếp, Kiểm kê / Hủy |
| `kitchen` | Báo bếp | `ChefHat` | Lệnh tự động: Rã đông & Fill tủ mát + Bếp làm mẻ mới + Copy Zalo 1 chạm |
| `reconcile` | Đối soát | `Scale` | Vòng 2: Nhập **Bán KiotViet** (1 cột duy nhất, ô xanh) + **Tồn thực tế** (ô vàng) → xem **Lệch kho** & **bắt buộc Giải trình** khi lệch ≠ 0 (KHÔNG trừ tồn lần 2) |
| `reports` | Báo cáo | `BarChart3` | Báo cáo Ngày (`MAU_CHOT_CA`) & Báo cáo Tháng (`TONG_HOP`), Copy Zalo, Xuất CSV UTF-8 BOM |
| `settings` | Cài đặt | `SlidersHorizontal` | Quản lý danh mục/định mức, hướng dẫn PWA iOS/Android, Sao lưu/Khôi phục JSON, Dữ liệu mẫu |

## 2. Quy ước Màu sắc Đối soát (Chuẩn `ChotCa_TiemBanh_ChuanHoa.xlsx`)
- **Ô Xanh nhạt (`#E8F4FD` / chữ `#0B3D91`)**: Nhập số **Bán KiotViet** (đã gộp POS + Grab/ShopeeFood).
- **Ô Vàng nhạt (`#FFF8E1` / chữ `#7A4F08`)**: Số **Tồn đếm thực tế** cuối ca (Tủ mát / Cấp đông).
- **Xanh lá (`#E6F4EA` / `#137333`)**: Khớp 100% (`Lệch kho = 0`).
- **Vàng đậm (`#FEF3C7` / `#92400E`)**: Thừa bánh (`Lệch kho > 0`) — bắt buộc giải trình.
- **Đỏ (`#FDE8E8` / `#B91C1C`)**: Thiếu bánh (`Lệch kho < 0`) — bắt buộc giải trình.
