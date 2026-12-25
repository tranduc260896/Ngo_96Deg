# Mô hình Dữ liệu (Data Model)

**Feature**: Website Tiệm Bánh Ngõ by 96 Degrees (`001-tiem-banh-ngo-website`)
**Date**: 2026-12-25

## 1. `MenuCategory` (Danh mục Thực đơn Hàng ngày)

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `'all' \| 'donut-cream' \| 'donut-classic' \| 'new-combo' \| 'bakery' \| 'drinks'` | Bắt buộc, duy nhất | Mã định danh tab lọc |
| `label` | `string` | 2–30 ký tự | Tên hiển thị tiếng Việt |
| `subtitle` | `string` | 5–120 ký tự | Mô tả ngắn nhóm sản phẩm |

## 2. `MenuItem` (Sản phẩm Bán Hằng ngày — 53 món)

| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `string` | Slug duy nhất, không rỗng | Mã định danh món |
| `code` | `string \| undefined` | Optional (`01`..`12`) | Số thứ tự như trên Menu gốc |
| `name` | `string` | 2–80 ký tự, bắt buộc | Tên món chính xác theo Menu |
| `category` | `'donut-cream' \| 'donut-classic' \| 'new-combo' \| 'bakery' \| 'drinks'` | Enum hợp lệ | Nhóm thực đơn chính |
| `subCategory` | `string` | Bắt buộc | Nhóm phụ (VD: `Tiramisu`, `Mousse`, `Cakes & Desserts`, `Coffee`, `Trà Trái Cây`, `Matcha MK4`, `Cacao`, `Món Mới`, `Combo Tiết Kiệm`) |
| `price` | `number` | Số nguyên dương (`>= 10000`), đơn vị VND | Giá bán niêm yết |
| `savingsLabel` | `string \| undefined` | Optional | Nhãn tiết kiệm cho Combo (VD: `"Tiết kiệm đến 6K"`) |
| `description` | `string` | 5–220 ký tự | Mô tả vỏ bánh, nhân kem, lớp phủ hoặc thành phần |
| `image` | `string` | Đường dẫn bắt đầu bằng `/assets/` | Ảnh WebP/PNG sản phẩm |
| `badge` | `'Bán chạy' \| 'Mới' \| 'Tiết kiệm' \| 'Signature' \| 'Con Soc Coffee' \| undefined` | Enum tùy chọn | Nhãn nổi bật hiển thị trên thẻ |
| `isFeatured` | `boolean` | Mặc định `false` | Gắn cờ hiển thị ở khối bán chạy/nổi bật |

## 3. `CakeSizeOption` & `BirthdayCake` (Bánh Kem Đặt Trước — 26 mẫu)

### `CakeSizeOption`
| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `size` | `string` | Bắt buộc (VD: `Size 12cm`, `Size 14cm`, `Size 16cm`, `Size 18cm`, `Size 20cm`, `Size 10cm (Bento)`, `Set 4 bánh`) | Kích thước bánh |
| `price` | `number` | Số nguyên dương (`>= 100000`), đơn vị VND | Giá theo kích thước |
| `servings` | `string` | Bắt buộc | Gợi ý số người dùng (VD: `2–4 người`, `5–7 người`) |

### `BirthdayCake`
| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | `string` | Slug duy nhất (`cake-01`..`cake-26`) | Mã định danh mẫu bánh |
| `code` | `string` | VD: `TM-01`, `BL-01`, `FG-01` | Mã mẫu giúp khách báo nhanh cho tiệm |
| `name` | `string` | 3–80 ký tự | Tên mẫu bánh mô tả trang trí |
| `line` | `'tiramisu' \| 'bltm' \| 'flan-gato'` | Enum hợp lệ | Dòng bánh kem đặt trước |
| `lineLabel` | `string` | Bắt buộc | Tên dòng bánh (`Tiramisu Truyền Thống`, `Bông Lan Trứng Muối`, `Flan Gato`) |
| `ingredients` | `string[]` | 2–5 mục | Thành phần cốt bánh ghi trên ảnh gốc |
| `image` | `string` | Đường dẫn bắt đầu bằng `/assets/cakes/` | Ảnh thực tế tối ưu WebP |
| `sizes` | `CakeSizeOption[]` | Tối thiểu 1 mức giá | Bảng kích thước & giá chính xác từ ảnh gốc |
| `leadTimeNote` | `string` | Mặc định `"Đặt trước 2–3 ngày · Đặt cọc 100.000đ"` | Chính sách đặt trước |
| `isPopular` | `boolean` | Mặc định `false` | Đánh dấu mẫu được yêu thích |

## 4. `CartItem` & `OrderDraft` (Giỏ hàng & Yêu cầu đặt hàng)

### `CartItem`
| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `key` | `string` | Duy nhất (`id` + `variant`) | Khóa gom nhóm trong giỏ |
| `productId` | `string` | Bắt buộc | Tham chiếu `MenuItem.id` hoặc `BirthdayCake.id` |
| `name` | `string` | Bắt buộc | Tên hiển thị |
| `variant` | `string \| undefined` | Optional | Kích thước bánh kem hoặc tùy chọn vị |
| `price` | `number` | `> 0` | Đơn giá VND |
| `quantity` | `number` | Số nguyên `1..99` | Số lượng đặt |
| `image` | `string` | Bắt buộc | Ảnh thu nhỏ |
| `note` | `string \| undefined` | Tối đa 160 ký tự | Ghi chú khách hàng |

### `OrderDraft`
| Trường | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `customerName` | `string` | Bắt buộc khi gửi đơn, 2–60 ký tự | Tên khách hàng |
| `phone` | `string` | Định dạng SĐT Việt Nam (9–11 chữ số) | Số điện thoại liên hệ |
| `fulfillment` | `'pickup' \| 'delivery'` | Enum | Nhận tại tiệm (`220/19 Nguyễn Trọng Tuyển`) hoặc Giao nội thành |
| `address` | `string` | Bắt buộc khi `fulfillment === 'delivery'` | Địa chỉ giao bánh |
| `note` | `string` | Tối đa 200 ký tự | Giờ nhận / ghi chú thêm |

## 5. `StoreInfo` (Thông tin Tiệm Bánh Ngõ)

- `brandName`: `"Tiệm Bánh Ngõ by 96 Degrees"`
- `tagline`: `"Good Things, Every Day."`
- `partner`: `"Con Soc Coffee"`
- `address`: `"220/19 Nguyễn Trọng Tuyển, P.8, Q. Phú Nhuận, TP. Hồ Chí Minh"`
- `shortAddress`: `"220/19 Nguyễn Trọng Tuyển, Phú Nhuận"`
- `hotline`: `"0989 219 220"` (`tel:0989219220`)
- `hours`: `"07:30 – 21:00 (Thứ 2 – Chủ Nhật)"`
- `facebookUrl`: `"https://www.facebook.com/tiembanhngo96degreesPN"`
- `messengerUrl`: `"https://m.me/tiembanhngo96degreesPN"`
- `mapsUrl`: `"https://maps.app.goo.gl/JYJavk9AKSJKzUUb6"`
- `qrImage`: `"/assets/qr-dat-banh-kem.jpg"`
- `preOrderLeadTime`: `"Đặt trước 2–3 ngày"`
- `depositAmount`: `"Đặt cọc 100.000đ"`
