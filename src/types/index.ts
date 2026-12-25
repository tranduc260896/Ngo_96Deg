export type PageId = 'home' | 'menu' | 'combo' | 'cakes' | 'stories';

export type MenuCategoryId =
  | 'all'
  | 'donut-cream'
  | 'donut-classic'
  | 'new-combo'
  | 'bakery'
  | 'drinks';

export interface MenuCategory {
  id: MenuCategoryId;
  label: string;
  subtitle: string;
}

export type ProductBadge =
  | 'Bán chạy'
  | 'Mới'
  | 'Tiết kiệm'
  | 'Signature'
  | 'Con Soc Coffee';

export interface MenuItem {
  id: string;
  code?: string;
  name: string;
  category: Exclude<MenuCategoryId, 'all'>;
  subCategory: string;
  price: number;
  savingsLabel?: string;
  description: string;
  /** Để undefined nếu món chưa có ảnh chụp riêng (sẽ cập nhật sau) */
  image?: string;
  badge?: ProductBadge;
  isFeatured?: boolean;
}

export type CakeLineId = 'all' | 'tiramisu' | 'flan-gato' | 'bltm';

export interface CakeSizeOption {
  size: string;
  price: number;
  servings: string;
}

export interface BirthdayCake {
  id: string;
  code: string;
  name: string;
  line: Exclude<CakeLineId, 'all'>;
  lineLabel: string;
  ingredients: string[];
  image: string;
  sizes: CakeSizeOption[];
  leadTimeNote: string;
  isPopular?: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  variant?: string;
  price: number;
  quantity: number;
  image?: string;
  note?: string;
  isPreOrderCake?: boolean;
}

export interface OrderDraft {
  customerName: string;
  phone: string;
  fulfillment: 'pickup' | 'delivery';
  address: string;
  note: string;
}

export interface OriginalMenuSheet {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

export interface StorePhoto {
  id: string;
  title: string;
  caption: string;
  image: string;
}

export interface NewsArticle {
  id: string;
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  paragraphs: string[];
}

export interface StoreInfo {
  brandName: string;
  shortName: string;
  subBrand: string;
  tagline: string;
  partner: string;
  address: string;
  shortAddress: string;
  hotline: string;
  hotlineHref: string;
  zaloPhone: string;
  zaloUrl: string;
  hours: string;
  facebookUrl: string;
  messengerUrl: string;
  mapsUrl: string;
  instagramHandle: string;
  logoRed: string;
  logoCream: string;
  qrImage: string;
  cakeOrderStandaloneUrl: string;
  preOrderLeadTime: string;
  depositAmount: string;
  depositValue: number;
  bankCode: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
}
