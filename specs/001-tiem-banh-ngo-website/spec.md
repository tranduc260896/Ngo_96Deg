# Đặc tả Tính năng: Website Giới thiệu & Đặt bánh Tiệm Bánh Ngõ by 96 Degrees

**Feature Branch**: `001-tiem-banh-ngo-website`

**Created**: 2026-12-25

**Status**: Approved

**Input**: Yêu cầu từ chủ tiệm: Xây dựng website quảng bá và chào bán toàn bộ sản phẩm của Tiệm Bánh Ngõ by 96 Degrees (220/19 Nguyễn Trọng Tuyển, Phú Nhuận), lấy màu đỏ chủ đạo, tích hợp logo chính thức của tiệm, tích hợp mã QR đặt bánh kem sinh nhật, tham khảo trải nghiệm từ các thương hiệu lớn (Cái Lò Nướng, Givral Bakery, Sugar Town), tuân thủ chuẩn SpecKit và UI/UX Pro Max, tự động kiểm thử và sửa lỗi.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Khám phá Thương hiệu & Sản phẩm Nổi bật ngay trang đầu (Priority: P1)

Khách hàng truy cập website lần đầu muốn cảm nhận ngay phong cách ấm áp, chỉn chu mang sắc đỏ đặc trưng của **Tiệm Bánh Ngõ by 96 Degrees**, hiểu điểm khác biệt cốt lõi (Donut vỏ bánh ủ chậm kiểu Đài Loan mềm như bông, Tiramisu kem mascarpone Ý, cà phê đối tác Con Soc Coffee), thấy ngay các ưu đãi Combo tiết kiệm & Món mới, và biết địa chỉ tại Phú Nhuận.

**Why this priority**: Ấn tượng 5 giây đầu tiên quyết định tỷ lệ khách ở lại xem thực đơn và đặt hàng; đồng thời thể hiện trọn vẹn màu đỏ thương hiệu và logo tiệm theo yêu cầu.

**Independent Test**: Mở trang chủ trên desktop (1440px) và mobile (375px), xác nhận hiển thị rõ logo chính thức, banner đỏ ấm chủ đạo, khu vực câu chuyện vỏ bánh ủ chậm, các món bán chạy/món mới & combo tiết kiệm, và các nút kêu gọi hành động (CTA) dẫn tới thực đơn & đặt bánh kem QR.

**Acceptance Scenarios**:

1. **Given** khách hàng mở trang chủ trên màn hình bất kỳ, **When** trang tải xong, **Then** thanh điều hướng cố định hiển thị logo Tiệm Bánh Ngõ, các mục chuyển nhanh (Trang chủ, Thực đơn, Bánh kem đặt trước, Combo, Về Ngõ, Liên hệ), nút mở mã QR đặt bánh kem và biểu tượng giỏ hàng.
2. **Given** khách hàng cuộn xuống phần Giới thiệu & Combo nổi bật, **When** xem khu vực "Món mới & Combo tiết kiệm", **Then** thấy rõ Bánh mì kem phô mai (25K), Bánh mì chuột nhân gà xé (15K), Combo 1 (39K - tiết kiệm đến 6K), Combo 2 (59K - tiết kiệm 6K) cùng nút thêm nhanh vào giỏ.

---

### User Story 2 - Duyệt Thực đơn Hàng ngày & Lọc/Tìm kiếm Sản phẩm (Priority: P1)

Khách hàng muốn xem đầy đủ thực đơn bánh và nước bán mỗi ngày của tiệm (12 vị Donut nhân kem 35K, 4 vị Donut không nhân 25K, Tiramisu 65K, Mousse 40K, Cakes & Desserts 35K–65K, Đồ uống Con Soc Coffee / Trà trái cây / Matcha MK4 / Cacao 25K–50K), lọc theo danh mục hoặc tìm theo tên vị, và xem chi tiết mô tả nhân/phủ trước khi chọn mua.

**Why this priority**: Đây là mục đích kinh doanh trực tiếp để chào bán toàn bộ sản phẩm trong thư mục thực đơn mà chủ tiệm cung cấp.

**Independent Test**: Chọn lần lượt từng tab danh mục, nhập từ khóa tìm kiếm (ví dụ "matcha", "trứng muối", "cà phê"), mở hộp thoại xem chi tiết một chiếc Donut nhân kem và xác nhận hình ảnh, mô tả, giá bán hiển thị chính xác 100% theo thực đơn gốc.

**Acceptance Scenarios**:

1. **Given** khách hàng ở khu vực Thực đơn, **When** bấm chọn từng danh mục (Tất cả, Donut Nhân Kem, Donut Không Nhân, Bánh Lạnh & Bánh Nướng, Món Mới & Combo, Đồ Uống), **Then** danh sách lọc ngay lập tức và hiển thị số lượng món khớp.
2. **Given** khách hàng nhập "trà bá tước" hoặc "dâu" vào ô tìm kiếm, **When** gõ xong, **Then** chỉ các sản phẩm liên quan hiển thị mượt mà; nếu không có món phù hợp, hiển thị trạng thái trống kèm nút xóa bộ lọc.
3. **Given** khách hàng bấm vào thẻ sản phẩm, **When** hộp thoại chi tiết mở ra, **Then** hiển thị ảnh rõ nét, mô tả thành phần (vỏ bánh/nhân/lớp phủ), giá bán, chọn số lượng, ghi chú tùy chọn và nút "Thêm vào giỏ hàng".

---

### User Story 3 - Khám phá Bộ sưu tập Bánh Kem Đặt Trước & Đặt bánh qua Mã QR (Priority: P1)

Khách hàng cần đặt bánh sinh nhật/bánh kỷ niệm muốn duyệt toàn bộ 26 mẫu bánh thực tế của tiệm (chia theo dòng: Tiramisu Truyền Thống, Bông Lan Trứng Muối, Flan Gato), so sánh kích thước (10cm–20cm) và bảng giá chi tiết, hiểu rõ chính sách (**Đặt trước 2–3 ngày, Đặt cọc 100.000đ**), rồi quét **mã QR đặt bánh sinh nhật** của tiệm (hoặc bấm trực tiếp/tải mã QR trên điện thoại) để chọn mẫu và chốt đơn.

**Why this priority**: Chủ tiệm đặc biệt nhấn mạnh việc đưa mã QR đặt bánh kem đã làm sẵn vào website cùng bộ sưu tập ảnh bánh kem đặt trước.

**Independent Test**: Mở khu vực Bánh kem đặt trước, lọc qua 3 dòng bánh (Tiramisu, Bông Lan Trứng Muối, Flan Gato), bấm chọn size bánh trên thẻ/modal để xem giá cập nhật theo size, bấm "Đặt bánh qua mã QR" và kiểm tra hộp thoại QR hiển thị rõ ảnh mã QR gốc, địa chỉ `220/19 Nguyễn Trọng Tuyển, Phú Nhuận`, nhãn "Đặt trước 2–3 ngày" & "Đặt cọc 100.000đ", kèm nút tải mã QR và sao chép thông tin mẫu đã chọn.

**Acceptance Scenarios**:

1. **Given** khách hàng xem khu vực Bánh kem đặt trước, **When** chuyển đổi giữa các dòng "Tất cả (26)", "Tiramisu", "Bông Lan Trứng Muối", "Flan Gato", **Then** bộ sưu tập hiển thị đúng các mẫu bánh thực tế kèm bảng giá theo từng size (ví dụ Size 12cm / 14cm / 16cm / 18cm / 20cm / Bento 10cm / Set 4 bánh).
2. **Given** khách hàng bấm vào một mẫu bánh kem, **When** hộp thoại đặt bánh kem mở ra, **Then** khách có thể chọn kích thước mong muốn, nhập nội dung ghi lên bánh, ngày nhận dự kiến (tự gợi ý tối thiểu +2 ngày), xem ngay ảnh mã QR đặt bánh sinh nhật của tiệm, sao chép nhanh thông tin đặt bánh hoặc mở Messenger/Zalo/tải ảnh QR.
3. **Given** khách hàng ở bất kỳ vị trí nào trên website, **When** bấm nút "Đặt bánh kem QR" trên thanh điều hướng hoặc nút nổi, **Then** modal mã QR đặt bánh sinh nhật hiển thị tức thì và có thể đóng bằng phím `Escape` hoặc nút đóng.

---

### User Story 4 - Giỏ hàng & Gửi Yêu cầu Đặt hàng Nhanh (Priority: P2)

Khách hàng chọn nhiều loại bánh Donut, bánh lạnh, combo và đồ uống muốn quản lý số lượng trong ngăn kéo giỏ hàng (Cart Drawer), tự động cộng tổng tiền, ghi chú thời gian lấy/giao hàng, rồi gửi đơn nhanh qua Facebook Messenger của tiệm (`tiembanhngo96degreesPN`), gọi Hotline (`0989 219 220`) hoặc sao chép tóm tắt đơn hàng gửi qua Zalo chỉ với 1 chạm.

**Why this priority**: Giúp website thực sự phục vụ mục tiêu chào bán hàng ngày (tương tự trải nghiệm đặt nhanh của Cái Lò Nướng và Sugar Town) mà không cần hệ thống thanh toán phức tạp phía backend.

**Independent Test**: Thêm 3 sản phẩm khác nhau vào giỏ, tăng/giảm số lượng, xóa 1 món, tải lại trang để kiểm tra giỏ hàng vẫn lưu trữ cục bộ, nhập thông tin người nhận và bấm "Sao chép đơn gửi Zalo" hoặc "Gửi đơn qua Messenger".

**Acceptance Scenarios**:

1. **Given** khách hàng bấm "Thêm vào giỏ" trên một sản phẩm, **When** thao tác hoàn tất, **Then** số lượng badge trên biểu tượng giỏ hàng tăng lên, hiển thị thông báo ngắn (toast) xác nhận và lưu vào bộ nhớ trình duyệt.
2. **Given** khách hàng mở ngăn kéo giỏ hàng, **When** thay đổi số lượng hoặc xóa sản phẩm, **Then** tạm tính và tổng đơn cập nhật chính xác ngay lập tức.
3. **Given** khách hàng điền tên, số điện thoại, hình thức nhận (Lấy tại tiệm / Giao nội thành TP.HCM) và bấm gửi đơn, **Then** hệ thống tạo nội dung đơn hàng định dạng đẹp, sao chép vào clipboard và cung cấp nút mở thẳng Fanpage Messenger hoặc gọi Hotline.

---

### User Story 5 - Xem Bảng Menu Gốc, Câu chuyện Thương hiệu & Chỉ đường Cửa hàng (Priority: P3)

Khách hàng muốn xem toàn cảnh 4 tờ Menu gốc của tiệm ở chế độ phóng to (Lightbox), tìm hiểu đối tác Con Soc Coffee, và xem bản đồ / chỉ đường tới `220/19 Nguyễn Trọng Tuyển, P.8, Q. Phú Nhuận` thông qua liên kết Google Maps và Facebook chính thức của tiệm.

**Why this priority**: Tăng độ tin cậy (như mục Cửa hàng & Tin tức của Givral / Cái Lò Nướng) và hỗ trợ khách ghé mua trực tiếp tại hẻm 220 Nguyễn Trọng Tuyển.

**Independent Test**: Mở mục Xem Menu Gốc (4 tờ menu có thể phóng to & chuyển qua lại), bấm liên kết Google Maps và Facebook Fanpage xác nhận mở tab mới đúng URL chính thức.

**Acceptance Scenarios**:

1. **Given** khách hàng muốn xem nhanh bảng giá dạng tờ rơi menu, **When** bấm vào bộ xem Menu gốc, **Then** có thể chuyển giữa 4 tờ (Donut Menu, Món Mới & Combo, Bakery Menu, Drinks Menu) và xem rõ nét toàn màn hình.
2. **Given** khách hàng ở khu vực Cửa hàng & Liên hệ, **When** xem thông tin tiệm, **Then** hiển thị địa chỉ `220/19 Nguyễn Trọng Tuyển, P.8, Q. Phú Nhuận`, Hotline `0989 219 220`, nút "Chỉ đường Google Maps" (`https://maps.app.goo.gl/JYJavk9AKSJKzUUb6`) và nút "Nhắn tin Facebook" (`https://www.facebook.com/tiembanhngo96degreesPN`).

### Edge Cases

- Khách hàng truy cập trên điện thoại nhỏ (`375px`): thanh lọc danh mục cuộn ngang mượt mà không gây tràn trang ngang; nút bấm đạt vùng chạm tối thiểu `44×44px`; mã QR có thêm nút "Lưu mã QR về máy" và nút nhắn trực tiếp để khách trên di động không bị kẹt khi không tự quét màn hình của mình được.
- Khách tìm kiếm không ra kết quả hoặc nhập tiếng Việt không dấu (ví dụ `"bong lan trung muoi"` hoặc `"tra ba tuoc"`): hệ thống chuẩn hóa tìm kiếm không dấu để vẫn trả về đúng sản phẩm!
- Khách xóa hết sản phẩm trong giỏ hàng: hiển thị trạng thái giỏ hàng trống thân thiện kèm nút quay lại Thực đơn.
- Khách bật chế độ giảm chuyển động (`prefers-reduced-motion: reduce`): vô hiệu hóa animation mượt mà, giữ toàn bộ nội dung hiển thị ngay lập tức.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Website PHẢI thể hiện rõ nhận diện thương hiệu **Tiệm Bánh Ngõ by 96 Degrees** với bảng màu đỏ đô chủ đạo (`#801C28` / `#811F20`), nền kem ấm (`#FDF9EE`), logo chính thức trích xuất từ tài nguyên tiệm và khẩu hiệu *"Good Things, Every Day."*.
- **FR-002**: Website PHẢI trưng bày đầy đủ 100% sản phẩm từ 4 ảnh Menu trong thư mục `NTT220_PIC/Menu`: 12 Donut nhân kem (35K), 4 Donut không nhân (25K), 2 Món mới (15K–25K), 2 Combo tiết kiệm (39K & 59K), 4 Tiramisu (65K), 4 Mousse (40K), 8 Cakes & Desserts (35K–65K), 17 Đồ uống (Coffee Con Soc, Trà trái cây, Matcha MK4, Cacao, 25K–50K).
- **FR-003**: Website PHẢI sử dụng toàn bộ 10 ảnh chụp studio thực tế từ `NTT220_PIC/Thuc te/` ghép đúng tên vị cho 10 chiếc Donut nhân kem tương ứng, đồng thời trích xuất hình ảnh sắc nét từ ảnh Menu cho các món còn lại.
- **FR-004**: Website PHẢI trưng bày bộ sưu tập 26 mẫu bánh kem đặt trước từ `NTT220_PIC/Hinh Banh Kem - Dat truoc/` phân nhóm rõ ràng (Tiramisu Truyền Thống, Bông Lan Trứng Muối, Flan Gato) kèm đúng bảng kích thước, thành phần cốt bánh và giá bán trên từng ảnh gốc.
- **FR-005**: Website PHẢI tích hợp trực quan **mã QR đặt bánh sinh nhật** do khách hàng tải lên, kèm thông tin `220/19 Nguyễn Trọng Tuyển, Phú Nhuận`, chính sách **Đặt trước 2–3 ngày** và **Đặt cọc 100.000đ**, hỗ trợ phóng to, tải ảnh QR, và đi kèm form tóm tắt mẫu bánh kem để khách copy gửi nhanh qua Zalo/Messenger.
- **FR-006**: Website PHẢI hỗ trợ lọc theo danh mục, tìm kiếm tiếng Việt có dấu & không dấu, xem chi tiết sản phẩm trong modal, và quản lý giỏ hàng lưu trữ cục bộ (`localStorage`).
- **FR-007**: Website PHẢI tích hợp liên kết trực tiếp tới Fanpage Facebook (`https://www.facebook.com/tiembanhngo96degreesPN`), Google Maps (`https://maps.app.goo.gl/JYJavk9AKSJKzUUb6`) và Hotline `0989 219 220`.
- **FR-008**: Website PHẢI cung cấp bộ xem 4 tờ Menu gốc (Lightbox) cho khách thích đọc bảng giá truyền thống.

### Key Entities *(include if feature involves data)*

- **MenuItem (Sản phẩm bán hằng ngày)**: Định danh, tên món, danh mục, nhóm phụ, giá bán (VND), giá gốc/tiết kiệm (cho Combo), mô tả ngắn/thành phần, đường dẫn ảnh, nhãn nổi bật (Bán chạy / Mới / Tiết kiệm / Kèm đối tác Con Soc Coffee).
- **BirthdayCake (Mẫu bánh kem đặt trước)**: Định danh, mã mẫu, tên mẫu, dòng bánh (`tiramisu` | `bltm` | `flan-gato`), đường dẫn ảnh thực tế, thành phần cốt bánh, danh sách kích thước & giá (`size`, `price`, `servingsNote`), ghi chú đặt trước (2–3 ngày, cọc 100.000đ).
- **CartItem (Mục giỏ hàng)**: Sản phẩm hoặc mẫu bánh kem (kèm size đã chọn), số lượng, ghi chú tùy chỉnh (ít đá/ít ngọt/chữ ghi trên bánh), đơn giá.
- **StoreInfo (Thông tin cửa hàng)**: Tên thương hiệu, tagline, địa chỉ, hotline, liên kết Facebook, liên kết Google Maps, ảnh mã QR đặt bánh kem, chính sách đặt trước.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Khách hàng có thể tìm thấy món bánh mong muốn và thêm vào giỏ hoặc mở mã QR đặt bánh kem trong vòng dưới 20 giây (tối đa 2–3 lần bấm).
- **SC-002**: 100% sản phẩm trong 4 ảnh Menu (53 món bán hằng ngày) và 100% ảnh bánh kem đặt trước (26 mẫu) đều hiển thị đầy đủ, chính xác giá tiền và không có ảnh lỗi (`naturalWidth > 0`).
- **SC-003**: Giao diện đạt độ tương phản chữ tối thiểu `4.5:1`, không có thanh cuộn ngang ở mọi độ rộng chuẩn (`375px`, `768px`, `1024px`, `1440px`), và không phát sinh lỗi Console hay lỗi build.
- **SC-004**: Mã QR đặt bánh sinh nhật hiển thị sắc nét, dễ quét bằng Camera/Zalo ở cả khu vực chính trang và hộp thoại nhanh, kèm phương án dự phòng tải mã QR cho người dùng điện thoại.

## Assumptions

- Tiệm Bánh Ngõ by 96 Degrees hiện vận hành bán tại chỗ/mang đi và nhận đơn qua Zalo/Messenger/Hotline tại Phú Nhuận, nên website tập trung vào trải nghiệm giới thiệu thương hiệu cao cấp + đặt hàng đa kênh (giỏ hàng tạo đơn gửi Messenger/Zalo + mã QR đặt bánh kem) mà không cần cổng thanh toán trực tuyến hay backend lưu cơ sở dữ liệu.
- Giờ mở cửa tham khảo hiển thị rõ khung giờ bán bánh phổ biến (07:30 – 21:00 hằng ngày) kèm ghi chú xác nhận nhanh qua Hotline `0989 219 220` hoặc Fanpage.
- Dữ liệu mã QR sử dụng nguyên bản hình ảnh mã QR chất lượng cao mà chủ tiệm cung cấp (được giữ nguyên vẹn phần mã QR để đảm bảo quét chính xác 100%).
