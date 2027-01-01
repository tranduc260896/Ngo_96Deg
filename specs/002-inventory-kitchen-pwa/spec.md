# Đặc tả Tính năng: Ứng dụng Web App (PWA) Kiểm Kho, Báo Bếp & Đối Soát Chốt Ca Tiệm Bánh Ngõ

**Feature Branch**: `002-inventory-kitchen-pwa`

**Created**: 2026-12-31 | **Updated**: 2027-01-01 (Chuẩn hóa quy trình 2 vòng theo `ChotCa_TiemBanh_ChuanHoa.xlsx`)

**Status**: Approved

**Input**: Xây dựng web app chạy tốt trên iOS và Android để kiểm tra tồn kho bánh theo 2 tủ (Tủ trưng bày/tủ mát & Tủ cấp đông), báo bếp làm mẻ mới hoặc rã đông fill tủ mát theo đúng định mức từng dòng bánh của Tiệm Bánh Ngõ; áp dụng mô hình **2 vòng kiểm soát** (Vòng 1: trừ bán thực tại trong ca trên tab Tủ kho để Báo bếp luôn đúng; Vòng 2: cuối ngày nhập 1 cột tổng bán **KiotViet** duy nhất — đã bao gồm Grab/ShopeeFood — tại tab **Đối soát** để đối chiếu tồn thực tế vs tồn lý thuyết mà **không trừ tồn 2 lần**, bắt buộc giải trình mọi món lệch kho ≠ 0 theo chuẩn `ChotCa_TiemBanh_ChuanHoa.xlsx`), kèm báo cáo hằng ngày & hằng tháng đầy đủ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Theo dõi tồn kho 2 tủ (Tủ trưng bày & Tủ cấp đông) và nhận Lệnh Báo Bếp tự động (Priority: P1)

Nhân viên Quầy hoặc Bếp mở ứng dụng trên điện thoại (iOS/Android) để xem ngay số lượng tồn thực tế trong **Tủ trưng bày (tủ mát)** và **Tủ cấp đông** đối chiếu với định mức chuẩn của Tiệm Bánh Ngõ. Ứng dụng tự động phân tích món nào đang thiếu, cần **Rã đông & fill từ tủ cấp đông ra tủ mát** hay cần **Bếp làm mẻ mới**, và tổng hợp thành danh sách lệnh bếp rõ ràng để gửi ngay vào nhóm Zalo Bếp.

**Why this priority**: Đây là mục tiêu cốt lõi nhất của ứng dụng — giải quyết bài toán kiểm tồn trực quan và không bao giờ bỏ sót bánh cần fill hay cần sản xuất thêm.

**Independent Test**: Mở ứng dụng trên điện thoại, xem cả 2 tủ với đầy đủ định mức quy định, bấm trừ bán thực tại một số món xuống dưới ngưỡng và xác nhận bảng Lệnh Báo Bếp tự tính đúng số lượng cần rã đông fill tủ mát và số lượng cần bếp làm mới cho từng quy tắc đặc thù.

**Acceptance Scenarios**:

1. **Given** tủ trưng bày Mousse Dâu đang có 2/6 hộp và tủ cấp đông có 5/4 hộp, **When** nhân viên xem màn hình Báo bếp, **Then** hệ thống báo cần **Rã đông & fill 4 hộp Mousse Dâu** từ tủ cấp đông ra tủ mát, đồng thời dự báo sau khi rã đông tủ cấp đông chỉ còn 1 hộp (< 4) nên báo **Bếp làm mới tối thiểu 3 hộp Mousse Dâu** để giữ tủ cấp đông đủ 4 hộp.
2. **Given** tủ trưng bày Tiramisu Truyền thống có 1/4 hộp và tủ cấp đông có 12/10 hộp, **When** nhân viên xem Lệnh Báo Bếp, **Then** hệ thống báo **Rã đông & fill 3 hộp** ra tủ mát và báo **Bếp làm mới 1 hộp** để tủ cấp đông không bị tụt dưới 10 hộp sau khi fill.
3. **Given** tủ trưng bày Bánh su kem đang có 6/13 hộp (hoặc đúng 5/13 hộp), **When** nhân viên kiểm tra trạng thái, **Then** hệ thống hiển thị **Ổn định (chưa cần làm mới)**; **When** tồn giảm xuống còn 4 hộp (< 5 hộp), **Then** hệ thống bật cảnh báo **Cần làm mới 9 hộp** để fill đủ định mức 13 hộp.
4. **Given** Bông lan trứng muối có 3 vị (Truyền thống, Sốt phô mai, 3 sốt) với định mức 6 cái/loại, **When** vị Sốt phô mai bán hết xuống 0 cái trước, vị Truyền thống còn 2 cái và 3 sốt còn 5 cái, **Then** danh sách báo bếp ưu tiên xếp vị **Sốt phô mai lên đầu** ("Ưu tiên #1 · Hết trước: bơm +6 cái"), tiếp theo là Truyền thống (+4 cái) và 3 sốt (+1 cái).
5. **Given** Bánh bơ chanh vàng có định mức 5 cái (1 mẻ), **When** tồn tụt xuống dưới 5 cái, **Then** hệ thống báo cần làm theo bội số **1 mẻ (5 cái)**.
6. **Given** Vỏ bánh mì chuột (định mức 40 cái) hoặc Vỏ bánh mì kem phô mai (định mức 10 cái) trong tủ cấp đông bị thiếu, **When** nhân viên mở bảng Báo bếp, **Then** hệ thống hiển thị chính xác số vỏ bánh cần bếp làm bổ sung vào tủ cấp đông.

---

### User Story 2 - Vòng 1: Trừ bán thực tại, Rã đông Fill, Nhập bếp & Hủy bánh trong ca (Priority: P1)

Trong suốt ca làm việc, ngay trên tab **Tủ kho**, nhân viên bấm **Trừ nhanh (-1)** khi bán thực tế cho khách (kể cả đơn tại quầy và đơn Grab/ShopeeFood), bấm **Rã đông & Fill** khi chuyển Mousse/Tiramisu từ tủ cấp đông ra tủ mát, bấm **Nhập bếp** khi bếp giao mẻ mới, hoặc ghi **Hủy / Tặng** và **Kiểm kê** khi phát sinh. Mọi thao tác đều có nút **Hoàn tác (Undo)** tức thì.

**Why this priority**: Cập nhật tồn thực tế ngay tại thời điểm phát sinh giúp bảng **Báo bếp** phản ánh đúng tình trạng tủ bánh theo thời gian thực.

**Independent Test**: Bấm trừ nhanh `-1` trên Mousse Dâu và Vỏ bánh mì chuột; xác nhận tồn tủ mát Mousse Dâu và tồn cấp đông Vỏ bánh mì chuột giảm đúng 1; bấm **Hoàn tác** xác nhận khôi phục nguyên trạng; thực hiện **Rã đông & Fill** và xác nhận cấp đông giảm – tủ mát tăng nguyên tử.

**Acceptance Scenarios**:

1. **Given** Mousse Dâu tủ trưng bày có 6 hộp, **When** nhân viên bấm nút **Bán -1**, **Then** tồn giảm ngay từ 6 xuống 5, hiển thị thông báo kèm nút **Hoàn tác**; khi bấm **Hoàn tác**, tồn trở lại 6.
2. **Given** Vỏ bánh mì chuột trong tủ cấp đông có 40 cái, **When** nhân viên bấm **Trừ vỏ -1**, **Then** tồn tủ cấp đông giảm còn 39 cái và Lệnh Báo Bếp tự cập nhật cần bổ sung 1 vỏ.
3. **Given** nhân viên thực hiện thao tác **Rã đông & Fill** 3 hộp Mousse Dâu từ tủ cấp đông ra tủ trưng bày, **When** xác nhận thao tác, **Then** tủ cấp đông tự giảm 3 hộp và tủ trưng bày tự tăng 3 hộp trong cùng một giao dịch nguyên tử.
4. **Given** bếp vừa làm xong 1 mẻ Bánh bơ chanh vàng (5 cái) hoặc 4 hộp Mousse vào cấp đông, **When** bấm **Nhập bếp**, **Then** tồn tủ tương ứng tăng đúng số lượng nhập và ghi nhận vào sản lượng bếp giao trong ngày.
5. **Given** nhân viên bấm trừ khi tồn máy đang bằng 0, **When** xác nhận, **Then** hệ thống không cho tồn kho bị âm (giữ ở `0`) và ghi nhận cảnh báo vượt tồn (`shortageWarning`) để nhắc đối chiếu cuối ca.

---

### User Story 3 - Vòng 2: Đối soát Chốt ca KiotViet cuối ngày (Không trừ tồn lần 2 & Giải trình lệch kho) (Priority: P1)

Cuối ca hoặc cuối ngày, nhân viên mở tab **Đối soát** (thiết kế theo chuẩn `ChotCa_TiemBanh_ChuanHoa.xlsx`). Nhân viên nhập **1 cột Bán KiotViet duy nhất** (vì đơn Grab/ShopeeFood đã gộp chung trên báo cáo KiotViet) vào ô màu xanh nhạt và đối chiếu **Tồn cuối Thực tế** ở ô màu vàng nhạt. Hệ thống tự động tính `Tồn lý thuyết = Tồn đầu + Bếp giao − Bán KiotViet − Hủy` và `Lệch kho = Thực tế − Lý thuyết`, **tuyệt đối không trừ tồn kho thêm lần 2**. Nếu món nào có `Lệch kho ≠ 0` (`Thừa +` hoặc `Thiếu −`), hệ thống đánh dấu nổi bật và **bắt buộc ghi Lý do giải trình** (có chip chọn nhanh nguyên nhân phổ biến) trước khi lưu chốt ca.

**Why this priority**: Giải quyết triệt để lỗi trừ tồn đúp giữa trừ thực tại trong ca và nhập số bán KiotViet cuối ngày, đồng thời phát hiện ngay thất thoát, quên nhập bếp giao hoặc bấm sót bill.

**Independent Test**: Trong ca bấm trừ thực tại 3 Mousse Dâu (tồn còn mát 3 / đông 4). Cuối ngày mở tab **Đối soát**, nhập KiotViet = 3 → thấy trạng thái **Khớp 100%**, bấm Lưu và xác nhận tủ mát vẫn là 3 (KHÔNG bị trừ lần 2 về 0). Thử đổi KiotViet = 2 (lệch -1) mà để trống lý do → hệ thống chặn lưu và nhắc giải trình; chọn lý do giải trình → lưu thành công.

**Acceptance Scenarios**:

1. **Given** đầu ngày Mousse Dâu có tổng 10 hộp (6 mát + 4 đông), trong ca đã bấm trừ thực tại 3 hộp (còn 3 mát + 4 đông = 7), **When** cuối ngày vào tab **Đối soát** nhập Bán KiotViet = 3, Thực tế = 3 mát / 4 đông và bấm Lưu, **Then** hệ thống báo **Khớp 100%** (Lệch = 0) và tồn Tủ mát vẫn giữ nguyên 3 hộp (không bị trừ lần 2).
2. **Given** cùng kịch bản trên nhưng báo cáo KiotViet chỉ ghi bán 2 hộp (Lý thuyết = 10 − 2 = 8, Thực tế = 7 → Lệch `-1` Thiếu), **When** nhân viên bấm **Lưu Đối soát Chốt ca** mà chưa điền Lý do giải trình, **Then** hệ thống chặn lưu, tô đỏ món bị lệch và thông báo bắt buộc nhập Lý do giải trình.
3. **Given** nhân viên chọn nhanh 1 lý do giải trình (ví dụ `"Hủy / hỏng bánh chưa kịp ghi"`) hoặc tự gõ lý do, **When** bấm **Lưu Đối soát Chốt ca**, **Then** bản đối soát và giải trình được lưu vào lịch sử ngày đó và hiển thị đầy đủ trên Báo cáo Ngày & Tháng.
4. **Given** nhân viên đếm thực tế cuối ca thấy tủ mát chỉ còn 2 hộp thay vì 3 hộp trên app và bật tùy chọn đồng bộ thực đếm, **When** lưu đối soát, **Then** hệ thống chỉ tạo phiếu điều chỉnh kiểm kê (`-1`) để tồn máy khớp đúng số thực đếm `2`, không trừ số bán KiotViet lần 2.
5. **Given** nhân viên muốn nhập nhanh cuối ca, **When** bấm nút **Điền nhanh KiotViet = Số đã bấm trừ trong ca**, **Then** toàn bộ cột Bán KiotViet được điền sẵn theo số trừ trong ca để nhân viên chỉ cần rà và sửa các món chênh lệch.

---

### User Story 4 - Báo cáo Hằng ngày & Hằng tháng đầy đủ chuẩn Chốt ca (Priority: P2)

Chủ quán và nhân viên mở mục **Báo cáo** để xem tổng hợp theo **Ngày** (Trạng thái chốt ca Khớp 100% / Có lệch / Chưa chốt, 4 KPI doanh thu – bán – giá trị hủy – số món lệch, hộp danh sách món lệch & giải trình, bảng đối soát từng món chuẩn `MAU_CHOT_CA`, nhật ký thao tác có Hoàn tác, sao chép tin Zalo và xuất CSV UTF-8 BOM) và theo **Tháng** (4 KPI chuẩn `TONG_HOP` gồm Doanh thu tháng, Tổng bán, Giá trị & Tỷ lệ bánh hủy %, Tổng số lượt lệch kho; biểu đồ cột SVG theo ngày đánh dấu màu đỏ ngày có lệch kho; bảng hiệu quả bán hàng & tỷ lệ hủy theo từng loại bánh; danh sách chốt ca từng ngày bấm nhảy thẳng sang chi tiết ngày; xuất CSV tháng).

**Why this priority**: Giúp chủ quán kiểm soát toàn diện doanh thu, tốc độ tiêu thụ từng vị, thất thoát bánh hủy và sai lệch kho theo từng ngày và cả tháng mà không còn cột App thừa.

**Independent Test**: Nạp dữ liệu mẫu nhiều ngày (gồm các ngày đã chốt khớp, 1 ngày có lệch kho -1 kèm giải trình, và hôm nay đang bán trong ca); kiểm tra Báo cáo Ngày và Báo cáo Tháng khớp 100% số liệu, tải thử CSV và sao chép Zalo.

**Acceptance Scenarios**:

1. **Given** một ngày đã lưu Đối soát KiotViet có 1 món lệch `-1` kèm giải trình, **When** mở **Báo cáo Ngày** của ngày đó, **Then** hiển thị huy hiệu **Đã chốt · Lệch 1 món**, hộp tổng hợp **Danh sách món lệch kho & giải trình**, bảng đối soát chi tiết từng món và nút Copy Zalo / Xuất CSV đều chứa đầy đủ thông tin lệch & giải trình.
2. **Given** hệ thống có dữ liệu nhiều ngày trong tháng, **When** mở **Báo cáo Tháng**, **Then** hiển thị chính xác tổng doanh thu (ưu tiên số KiotViet ở ngày đã chốt, tạm tính ở ngày chưa chốt), tổng bán, giá trị & tỷ lệ bánh hủy (%), số lượt lệch kho, biểu đồ SVG theo ngày và bảng hiệu quả từng loại bánh.
3. **Given** người dùng bấm **Xuất CSV** ở Báo cáo Ngày hoặc Tháng, **When** mở tệp trên Microsoft Excel, **Then** tệp chuẩn UTF-8 BOM không lỗi dấu tiếng Việt và có đầy đủ cột Đối soát, Lệch kho, Giải trình và Giá trị hủy.

---

### User Story 5 - Quản lý Danh mục bánh, Định mức, Danh sách nhân viên & Sao lưu Dữ liệu (Priority: P3)

Chủ quán có thể thêm/sửa/ẩn món bánh và chỉnh định mức tủ mát / tủ cấp đông / ngưỡng kích hoạt / kích thước mẻ, xem hướng dẫn cài PWA trên iOS/Android, nạp dữ liệu mẫu kiểm thử, và sao lưu/khôi phục toàn bộ dữ liệu kho + lịch sử đối soát dưới dạng tệp JSON.

**Why this priority**: Đảm bảo vận hành linh hoạt khi tiệm đổi vị theo mùa và bảo toàn dữ liệu an toàn giữa các thiết bị.

**Independent Test**: Thêm 1 vị Mousse mới, chỉnh định mức Tiramisu; xuất sao lưu JSON, đặt lại mặc định rồi khôi phục lại JSON và xác nhận khôi phục đủ 100% tồn kho, nhật ký và lịch sử đối soát.

---

### Edge Cases

- **Chống trừ tồn 2 lần**: Lưu đối soát KiotViet tuyệt đối không tạo giao dịch trừ tồn theo số bán KiotViet.
- **Đối soát sớm trong ngày rồi tiếp tục bán**: Nếu nhân viên lưu đối soát lúc 14h rồi tiếp tục bấm trừ bán lúc 16h, số tồn thực tế hôm nay vẫn phản ánh đúng giao dịch mới nhất, không bị đóng băng theo bản đối soát cũ.
- **Lệch kho ≠ 0 thiếu giải trình**: Chặn lưu, lọc nhanh các món lệch và tô nổi bật ô giải trình bắt buộc.
- **Rã đông vượt tồn tủ cấp đông / Trừ vượt tồn hiện có**: Chặn rã đông quá số cấp đông thực có; trừ vượt tồn giữ tồn tại `0` (không âm) kèm cảnh báo.
- **Bánh Su kem tại ranh giới 5 hộp**: Tồn = 5 → Ổn định (nhắc sát ngưỡng); tồn = 4 → kích hoạt làm mới 9 hộp để đủ 13.
- **Ngày mùng 1 đầu tháng**: Dữ liệu mẫu và chuyển tháng hoạt động chính xác qua ranh giới tháng/năm (VD: 28/12–31/12 và 01/01).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống PHẢI quản lý tồn kho 2 tầng (**Tủ trưng bày / Tủ mát** và **Tủ cấp đông**) với đủ 16 sản phẩm mặc định đúng định mức Tiệm Bánh Ngõ (Mousse 6/4 × 5 vị, Tiramisu 4/10 × 4 vị, BLTM 6 × 3 vị ưu tiên vị hết trước, Su kem 13 ngưỡng < 5, Bánh bơ chanh vàng 5 = 1 mẻ, Vỏ bánh mì chuột 40, Vỏ bánh mì kem phô mai 10).
- **FR-002**: Hệ thống PHẢI tự động tính **Lệnh Báo Bếp & Fill Tủ** theo thời gian thực (tách riêng Rã đông Fill và Bếp làm mới, quy đổi mẻ, xếp hạng ưu tiên BLTM hết trước, hỗ trợ Copy tin nhắn Zalo 1 chạm và xác nhận hoàn thành 1 chạm).
- **FR-003**: Hệ thống PHẢI hỗ trợ đầy đủ thao tác kho thực tại trong ca (Vòng 1): **Trừ bán thực tại (`-1`)**, **Rã đông Fill**, **Nhập bếp**, **Hủy / Tặng**, **Kiểm kê chỉnh tồn** kèm **Hoàn tác (Undo)** tức thì và chặn tồn âm.
- **FR-004**: Hệ thống PHẢI gộp toàn bộ doanh số tại quầy và App giao hàng (Grab/ShopeeFood) vào **1 cột Bán KiotViet duy nhất**, loại bỏ hoàn toàn cột App tách rời.
- **FR-005**: Hệ thống PHẢI cung cấp màn hình **Đối soát Chốt ca KiotViet** (Vòng 2) cho phép nhập số bán KiotViet (ô xanh), tồn đếm thực tế (ô vàng), thông tin nhân viên ca sáng/tối và ghi chú bàn giao; tự tính `Tồn lý thuyết = Tồn đầu + Bếp giao − Bán KiotViet − Hủy` và `Lệch kho = Thực tế − Lý thuyết`; **không trừ tồn kho lần 2**; và **bắt buộc nhập Lý do giải trình** khi `Lệch kho ≠ 0`.
- **FR-006**: Hệ thống PHẢI cung cấp **Báo cáo Hằng ngày** đầy đủ chuẩn `MAU_CHOT_CA` (Trạng thái chốt ca, 4 KPI, danh sách món lệch & giải trình, bảng đối soát từng món, nhật ký thao tác có Hoàn tác, Copy Zalo và Xuất CSV UTF-8 BOM).
- **FR-007**: Hệ thống PHẢI cung cấp **Báo cáo Hằng tháng** đầy đủ chuẩn `TONG_HOP` (4 KPI Doanh thu, Tổng bán, Giá trị & Tỷ lệ hủy %, Tổng lượt lệch kho; biểu đồ cột SVG theo ngày; bảng hiệu quả & tỷ lệ hủy từng loại bánh; danh sách chốt ca từng ngày bấm nhảy sang ngày chi tiết; Xuất CSV tháng).
- **FR-008**: Hệ thống PHẢI cho phép cấu hình danh mục & định mức, sao lưu/khôi phục JSON (tương thích ngược dữ liệu phiên bản cũ), cài đặt dạng PWA trên iOS/Android tại `/kho` mà không ảnh hưởng website bán hàng khách hàng tại `/`.

### Key Entities

- **Sản phẩm Kho (`InventoryItem`)**: Thông tin bánh, chế độ lưu trữ (`dual`, `display_only`, `freezer_only`), tồn hiện tại 2 tủ, định mức chuẩn, ngưỡng Su kem, kích thước mẻ, mốc hết hàng `emptiedAt`.
- **Giao dịch Kho (`StockTransaction`)**: Các biến động thực tại trong ca (`sale_quick`, `kitchen_produce`, `thaw_fill`, `waste_gift`, `audit_adjust`) kèm `displayDelta`, `freezerDelta`, ngày nghiệp vụ và ca làm việc.
- **Bản Đối soát Chốt ca Ngày (`DailyReconciliation`)**: Hồ sơ đối soát KiotViet theo từng ngày gồm tên NV ca sáng/tối, ghi chú bàn giao và danh sách `ReconciliationItemRecord` (`kiotvietSold`, `actualDisplay`, `actualFreezer`, `reason`).
- **Báo cáo Ngày & Tháng (`DailyReport`, `MonthlyReport`)**: Tổng hợp trạng thái chốt ca, doanh thu, sản lượng, giá trị & tỷ lệ hủy, chênh lệch kho và giải trình.

## Success Criteria *(mandatory)*

- **SC-001**: Không bao giờ xảy ra tình trạng trừ tồn kho 2 lần giữa thao tác bán thực tại trong ca và thao tác đối soát KiotViet cuối ngày.
- **SC-002**: 100% món có `Lệch kho ≠ 0` trong phiên đối soát đều bị chặn lưu nếu thiếu Lý do giải trình và hiển thị đầy đủ trên Báo cáo Ngày, tin Zalo và file CSV.
- **SC-003**: 100% quy tắc định mức của 7 nhóm bánh (Mousse, Tiramisu, BLTM hết trước, Su kem < 5, Bánh bơ chanh vàng 1 mẻ 5 cái, Vỏ bánh mì 40 & 10) tính toán chính xác tuyệt đối.
- **SC-004**: Ứng dụng hiển thị sắc nét, không lỗi Console, không tràn ngang ở cả Mobile (`375px`) và Desktop (`1440px`), giữ toàn vẹn dữ liệu khi tải lại trang hoặc mất mạng.

## Assumptions

- Mọi đơn bán tại quầy, GrabFood và ShopeeFood đều đã ghi nhận chung vào báo cáo bán hàng KiotViet nên chỉ cần đối soát 1 cột KiotViet duy nhất.
- Quy trình kiểm soát chênh lệch kho và giải trình tham chiếu trực tiếp cấu trúc chuẩn hóa của file `ChotCa_TiemBanh_ChuanHoa.xlsx` đang dùng tại Tiệm Bánh Ngõ.
