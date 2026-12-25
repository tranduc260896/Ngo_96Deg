import type { OriginalMenuSheet, StoreInfo } from '../types';

export const STORE_INFO: StoreInfo = {
  brandName: 'Tiệm Bánh Ngõ by 96 Degrees',
  shortName: 'Tiệm Bánh Ngõ',
  subBrand: 'by 96 Degrees',
  tagline: 'Good Things, Every Day.',
  partner: 'Con Soc Coffee',
  address: '220/19 Nguyễn Trọng Tuyển, P.8, Q. Phú Nhuận, TP. Hồ Chí Minh',
  shortAddress: '220/19 Nguyễn Trọng Tuyển, Phú Nhuận',
  hotline: '0989 219 220',
  hotlineHref: 'tel:0989219220',
  zaloPhone: '0989 219 220',
  zaloUrl: 'https://zalo.me/0989219220',
  hours: '07:30 – 21:00 hằng ngày',
  facebookUrl: 'https://www.facebook.com/tiembanhngo96degreesPN',
  messengerUrl: 'https://m.me/tiembanhngo96degreesPN',
  mapsUrl: 'https://maps.app.goo.gl/JYJavk9AKSJKzUUb6',
  instagramHandle: '@tiembanhngo',
  logoRed: '/assets/brand/logo-red.png',
  logoCream: '/assets/brand/logo-cream.png',
  qrImage: '/assets/brand/qr-dat-banh-kem.jpg',
  cakeOrderStandaloneUrl: 'https://tiembanhngo96.netlify.app/',
  preOrderLeadTime: 'Đặt trước 2–3 ngày',
  depositAmount: 'Đặt cọc 100.000đ',
  depositValue: 100000,
  bankCode: 'TCB',
  bankName: 'Techcombank',
  bankAccount: '19029578337023',
  bankAccountName: 'HO KINH DOANH NGO BY 96 DEGREES',
};

export const ORIGINAL_MENU_SHEETS: OriginalMenuSheet[] = [
  {
    id: 'sheet-donut',
    title: 'Donut Menu',
    subtitle: '12 vị Donut nhân kem 35K & 4 vị Donut không nhân 25K — Vỏ ủ chậm kiểu Đài Loan',
    image: '/assets/menu/menu-donut.webp',
  },
  {
    id: 'sheet-combo',
    title: 'Món Mới & Combo Tiết Kiệm',
    subtitle: 'Bánh mì kem phô mai, bánh mì chuột nhân gà xé & Combo tiết kiệm đến 6K',
    image: '/assets/menu/menu-combo.webp',
  },
  {
    id: 'sheet-bakery',
    title: 'Bakery Menu',
    subtitle: 'Tiramisu 65K, Mousse 40K, Bông lan trứng muối, Flan Gato, Brownies',
    image: '/assets/menu/menu-bakery.webp',
  },
  {
    id: 'sheet-drinks',
    title: 'Drinks Menu · Con Soc Coffee',
    subtitle: 'Cà phê đặc sản Con Soc Coffee, Trà trái cây tươi, Matcha MK4 & Cacao',
    image: '/assets/menu/menu-drinks.webp',
  },
];
