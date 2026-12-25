import type { BirthdayCake, CakeSizeOption, CartItem, OrderDraft } from '../types';
import { STORE_INFO } from '../data/store';

export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function formatShortPrice(amount: number): string {
  if (amount % 1000 === 0 && amount < 100000) {
    return `${amount / 1000}K`;
  }
  return formatVnd(amount);
}

/**
 * Chuẩn hóa chuỗi tiếng Việt về không dấu chữ thường để tìm kiếm mượt
 */
export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export function getSuggestedPreOrderDate(daysAhead = 2): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getUpcomingWeekendDate(minDaysAhead = 2): string {
  const d = new Date();
  d.setDate(d.getDate() + minDaysAhead);
  while (d.getDay() !== 6 && d.getDay() !== 0) {
    d.setDate(d.getDate() + 1);
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTransferDateTag(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return '';
  return `${parts[2]}${parts[1]}`;
}

export function buildTransferContent(cakeCode: string, isoDate: string): string {
  const ddmm = formatTransferDateTag(isoDate);
  return `COC BANH ${cakeCode}${ddmm ? ` ${ddmm}` : ''}`.trim();
}

export function buildVietQRUrl(cakeCode: string, isoDate: string): string {
  const addInfo = encodeURIComponent(buildTransferContent(cakeCode, isoDate));
  const accName = encodeURIComponent(STORE_INFO.bankAccountName);
  return `https://img.vietqr.io/image/${STORE_INFO.bankCode}-${STORE_INFO.bankAccount}-compact2.png?amount=${STORE_INFO.depositValue}&addInfo=${addInfo}&accountName=${accName}`;
}

export interface BirthdayOrderPayload {
  cake: BirthdayCake;
  size: CakeSizeOption;
  message: string;
  styleNote: string;
  accessories: string[];
  hasSamplePhoto: boolean;
  pickupDate: string;
  pickupSlot: string;
  fulfillment: 'pickup' | 'delivery';
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  hasReceipt: boolean;
}

export function buildBirthdayCakeOrderText(payload: BirthdayOrderPayload): string {
  const remaining = Math.max(0, payload.size.price - STORE_INFO.depositValue);
  const transferInfo = buildTransferContent(payload.cake.code, payload.pickupDate);
  const lines = [
    `ĐƠN ĐẶT BÁNH SINH NHẬT — ${STORE_INFO.brandName.toUpperCase()}`,
    `Địa chỉ: ${STORE_INFO.shortAddress}`,
    '------------------------------',
    `Mẫu bánh: [${payload.cake.code}] ${payload.cake.name} (${payload.cake.lineLabel})`,
    `Kích thước: ${payload.size.size} (${payload.size.servings})`,
    `Giá bánh: ${formatVnd(payload.size.price)} (Cọc ${formatVnd(STORE_INFO.depositValue)} · Còn lại ${formatVnd(remaining)})`,
    `Lời chúc trên bánh: ${payload.message.trim() || '(Không ghi chữ)'}`,
    `Phụ kiện: ${payload.accessories.length > 0 ? payload.accessories.join(', ') : 'Không chọn'}`,
  ];

  if (payload.styleNote.trim()) {
    lines.push(`Ghi chú thêm: ${payload.styleNote.trim()}`);
  }
  if (payload.hasSamplePhoto) {
    lines.push('* Khách có ảnh mẫu riêng (gửi kèm trong khung chat Zalo).');
  }

  lines.push('------------------------------');
  lines.push(`Ngày nhận: ${payload.pickupDate} | Khung giờ: ${payload.pickupSlot}`);
  lines.push(
    `Hình thức: ${
      payload.fulfillment === 'pickup'
        ? `Tự đến lấy tại tiệm (${STORE_INFO.shortAddress})`
        : `Giao tận nơi: ${payload.deliveryAddress.trim()} (Phí ship tính theo Grab/Ahamove)`
    }`
  );
  lines.push(`Khách hàng: ${payload.customerName.trim()} — SĐT/Zalo: ${payload.customerPhone.trim()}`);
  lines.push('------------------------------');
  lines.push(`Nội dung CK cọc 100K: ${transferInfo}`);
  if (payload.hasReceipt) {
    lines.push('* Đã đính kèm biên lai cọc (gửi ảnh trong Zalo).');
  }
  return lines.join('\n');
}

export function buildOrderSummaryText(items: CartItem[], draft: OrderDraft): string {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const lines: string[] = [
    `ĐƠN ĐẶT BÁNH — ${STORE_INFO.brandName.toUpperCase()}`,
    `Địa chỉ tiệm: ${STORE_INFO.shortAddress}`,
    '------------------------------',
    `Khách hàng: ${draft.customerName || '(Chưa nhập)'}`,
    `Số điện thoại / Zalo: ${draft.phone || '(Chưa nhập)'}`,
    `Hình thức: ${
      draft.fulfillment === 'pickup'
        ? `Nhận trực tiếp tại tiệm (${STORE_INFO.shortAddress})`
        : `Giao hàng tận nơi: ${draft.address || '(Chưa nhập địa chỉ)'}`
    }`,
  ];

  if (draft.note.trim()) {
    lines.push(`Ghi chú chung: ${draft.note.trim()}`);
  }

  lines.push('------------------------------');
  lines.push('CHI TIẾT SẢN PHẨM:');
  items.forEach((item, idx) => {
    const variantStr = item.variant ? ` (${item.variant})` : '';
    const noteStr = item.note ? ` — Ghi chú: ${item.note}` : '';
    lines.push(
      `${idx + 1}. ${item.name}${variantStr} x${item.quantity} = ${formatVnd(item.price * item.quantity)}${noteStr}`
    );
  });
  lines.push('------------------------------');
  lines.push(`TỔNG TẠM TÍNH: ${formatVnd(total)}`);

  return lines.join('\n');
}
