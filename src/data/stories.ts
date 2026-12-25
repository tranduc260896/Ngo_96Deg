import type { NewsArticle, StorePhoto } from '../types';

export const STORE_GALLERY: StorePhoto[] = [
  {
    id: 'photo-front-crowd',
    title: 'Góc hẻm 220 Nguyễn Trọng Tuyển rộn ràng mỗi sáng',
    caption: 'Biển đỏ thương hiệu cùng mái hiên sọc trắng đỏ quen thuộc đón khách ghé mua bánh mang đi tại Phú Nhuận.',
    image: '/assets/store/store-front-crowd.webp',
  },
  {
    id: 'photo-donut-showcase',
    title: 'Tủ kính Donut ủ chậm tươi mới mỗi ngày',
    caption: 'Những chiếc Donut nhân kem phủ matcha, red velvet, việt quất, chà bông và bánh mì kem phô mai luôn sẵn sàng lên kệ.',
    image: '/assets/store/store-donut-showcase.webp',
  },
  {
    id: 'photo-counter-facade',
    title: 'Quầy bánh & tủ bánh lạnh gọn gàng ấm cúng',
    caption: 'Không gian quầy gạch kính lấy sáng tự nhiên, kế bên là tủ bánh lạnh Tiramisu, Mousse, Flan Gato và máy pha cà phê.',
    image: '/assets/store/store-counter-facade.webp',
  },
  {
    id: 'photo-consoc-cabinet',
    title: 'Góc trưng bày hạt cà phê đối tác Con Soc Coffee',
    caption: 'Robusta Honey, Arabica Heirloom, Signature Blend và Coldbrew ủ lạnh được tuyển chọn để kết hợp trọn vị cùng bánh ngọt Ngõ.',
    image: '/assets/store/store-consoc-cabinet.webp',
  },
  {
    id: 'photo-box-hand',
    title: 'Đóng hộp chỉn chu cho từng chiếc bánh mang đi',
    caption: 'Hộp giấy bã mía sạch đẹp giữ nguyên lớp kem mịn và topping giòn khi khách mang về hoặc giao tận nơi.',
    image: '/assets/store/store-box-hand.webp',
  },
  {
    id: 'photo-barista-service',
    title: 'Đội ngũ Ngõ thân thiện chuẩn bị từng đơn bánh',
    caption: 'Mỗi đơn bánh và ly nước đều được kiểm tra tỉ mỉ trước khi trao tận tay khách hàng.',
    image: '/assets/store/store-barista-service.webp',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-donut-dai-loan',
    tag: 'Chuyện Bếp Ngõ',
    date: 'Nổi bật tại Ngõ',
    title: 'Bí mật lớp vỏ Donut ủ chậm kiểu Đài Loan mềm như bông',
    excerpt:
      'Vì sao chiếc Donut tại Tiệm Bánh Ngõ để qua nhiều giờ vẫn giữ độ mềm dẻo nhẹ, ít dầu và ăn hoài không ngán?',
    image: '/assets/store/store-donut-showcase.webp',
    paragraphs: [
      'Khác với dòng donut chiên nhanh thông thường dễ khô hoặc nặng dầu, toàn bộ 16 vị Donut tại Tiệm Bánh Ngõ by 96 Degrees đều sử dụng công thức bột ủ chậm kiểu Đài Loan. Quá trình lên men lạnh đủ giờ giúp cấu trúc thớ bột dai mềm tự nhiên như bông.',
      'Ngay khi bánh nguội đạt nhiệt độ chuẩn, bếp Ngõ mới bơm đầy phần nhân kem phô mai ít ngọt (Double Matcha, Red Velvet, Chanh vàng, Trà bá tước, Cheddar chà bông...) và phủ lớp vụn bánh nướng giòn ngay trước giờ mở bán.',
      'Nếu ghé hẻm 220/19 Nguyễn Trọng Tuyển buổi sáng hoặc xế chiều, bạn sẽ luôn bắt gặp tủ kính đầy ắp những mẻ Donut vừa ra lò — đồng giá chỉ 35K cho dòng nhân kem và 25K cho dòng không nhân.',
    ],
  },
  {
    id: 'news-con-soc-coffee',
    tag: 'Tin Tức & Hợp Tác',
    date: 'Combo Tiết Kiệm',
    title: 'Tiệm Bánh Ngõ bắt tay cùng Con Soc Coffee: Trọn vị sáng Phú Nhuận',
    excerpt:
      'Bánh mì chuột nhân gà xé nóng giòn kết hợp cà phê Con Soc chỉ 39K, hay Donut nhân kem cùng Trà trái cây chỉ 59K.',
    image: '/assets/store/store-consoc-cabinet.webp',
    paragraphs: [
      'Một chiếc bánh ngọt ngon sẽ trọn vẹn gấp đôi khi đi kèm ly cà phê rang mộc chuẩn gu hoặc ly trà trái cây thanh mát. Vì vậy Tiệm Bánh Ngõ hợp tác trực tiếp cùng đối tác Con Soc Coffee để phục vụ trọn vẹn thực đơn đồ uống ngay tại quầy.',
      'Khách có thể chọn từ Cà phê đen/sữa truyền thống, Coldbrew chanh vàng thanh mát đến món đặc biệt Cà phê muối kem chanh vàng hay dòng Matcha MK4 kem cheese.',
      'Đặc biệt, hai gói Combo Tiết Kiệm (Combo 1: Bánh mì chuột + Cà phê 39K và Combo 2: Donut nhân kem + Trà trái cây 59K) giúp bạn tiết kiệm đến 6K cho mỗi bữa sáng hoặc buổi trà chiều gọn nhẹ.',
    ],
  },
  {
    id: 'news-goc-nho-phu-nhuan',
    tag: 'Không Gian Tiệm',
    date: '220/19 Nguyễn Trọng Tuyển',
    title: 'Góc nhỏ đỏ ấm giữa hẻm 220 Nguyễn Trọng Tuyển — Good Things, Every Day.',
    excerpt:
      'Không ồn ào mặt tiền lớn, Tiệm Bánh Ngõ giữ cho mình một góc nhỏ màu đỏ đô ấm áp với mái hiên sọc trắng đỏ đặc trưng.',
    image: '/assets/store/store-front-crowd.webp',
    paragraphs: [
      'Nép mình trong con hẻm nhỏ số 220/19 Nguyễn Trọng Tuyển, P.8, Quận Phú Nhuận, Tiệm Bánh Ngõ by 96 Degrees mang tinh thần "Good Things, Every Day." — nơi bất kỳ ai cũng có thể ghé nhanh mua một hộp bánh ngọt lành tặng đồng nghiệp, người thương hay tự thưởng sau giờ làm.',
      'Bên cạnh tủ bánh bán hằng ngày (Donut, Tiramisu, Mousse, Bông lan trứng muối, Flan Gato, Bánh mì kem phô mai), tiệm còn nhận làm bánh sinh nhật đặt trước 2–3 ngày theo đúng 26 mẫu thực tế — có thể đặt trực tiếp ngay trên website hoặc quét mã QR tại quầy.',
      'Mọi yêu cầu đặt bánh nhanh, tư vấn hộp quà văn phòng hoặc đặt bánh sinh nhật, bạn chỉ cần nhắn Zalo 0989 219 220 hoặc Fanpage Tiệm Bánh Ngõ là đội ngũ hỗ trợ ngay.',
    ],
  },
];
