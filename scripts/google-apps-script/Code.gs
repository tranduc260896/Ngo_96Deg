/**
 * Google Apps Script — Đồng bộ 2 chiều Kho Bánh Ngõ (PWA <-> Google Sheets)
 * Gắn vào file: "Kho Bánh Ngõ — Tồn Kho, Đối Soát & Báo Cáo"
 *
 * Cách triển khai (30 giây, chỉ làm 1 lần):
 * 1. Mở Google Sheet → Tiện ích mở rộng (Extensions) → Apps Script
 * 2. Dán toàn bộ đoạn mã này vào Code.gs → Lưu (Ctrl + S)
 * 3. Bấm Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)
 *    - Loại: Ứng dụng web (Web app)
 *    - Thực thi với tư cách: Tôi (Me)
 *    - Ai có quyền truy cập: Bất kỳ ai (Anyone)
 * 4. Bấm Triển khai → Cấp quyền → Copy URL (dạng https://script.google.com/macros/s/.../exec)
 * 5. Dán URL vào tab Cài đặt → Kết nối Google Sheets trên app Kho Bánh Ngõ (hoặc biến môi trường Vercel).
 */

var SHEET_TON_KHO = 'TON_KHO';
var SHEET_TONG_HOP_NGAY = 'TONG_HOP_NGAY';
var SHEET_DOI_SOAT_NGAY = 'DOI_SOAT_NGAY';
var SHEET_NHAT_KY = 'NHAT_KY';
var SHEET_APP_STATE = 'APP_STATE';

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length > 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function toBool(v) {
  return v === true || String(v).toUpperCase() === 'TRUE';
}

function toNullableInt(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(v);
  return isNaN(n) ? null : Math.floor(n);
}

function readStateFromSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Metadata từ APP_STATE
  var metaSheet = ss.getSheetByName(SHEET_APP_STATE);
  var meta = {};
  if (metaSheet && metaSheet.getLastRow() >= 2) {
    var metaRows = metaSheet.getRange(2, 1, metaSheet.getLastRow() - 1, 2).getValues();
    for (var m = 0; m < metaRows.length; m++) {
      meta[String(metaRows[m][0])] = String(metaRows[m][1]);
    }
  }

  // 2. Danh mục & Tồn kho từ TON_KHO
  var stockSheet = ss.getSheetByName(SHEET_TON_KHO);
  var items = [];
  if (stockSheet && stockSheet.getLastRow() >= 2) {
    var rows = stockSheet.getRange(2, 1, stockSheet.getLastRow() - 1, 17).getValues();
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r[0]) continue;
      items.push({
        id: String(r[0]),
        name: String(r[1]),
        group: String(r[2] || 'other'),
        unit: String(r[3] || 'cái'),
        unitPrice: Number(r[4] || 0),
        storageMode: String(r[5] || 'display_only'),
        displayQty: Number(r[6] || 0),
        freezerQty: Number(r[7] || 0),
        displayTarget: Number(r[8] || 0),
        freezerMin: Number(r[9] || 0),
        reorderThreshold: toNullableInt(r[10]),
        batchSize: toNullableInt(r[11]),
        trackFirstEmpty: toBool(r[12]),
        emptiedAt: r[13] ? String(r[13]) : null,
        active: r[14] === '' ? true : toBool(r[14]),
        sortOrder: Number(r[15] || i),
        note: String(r[16] || '')
      });
    }
  }

  // 3. Nhật ký giao dịch từ NHAT_KY
  var txSheet = ss.getSheetByName(SHEET_NHAT_KY);
  var transactions = [];
  if (txSheet && txSheet.getLastRow() >= 2) {
    var txRows = txSheet.getRange(2, 1, txSheet.getLastRow() - 1, 15).getValues();
    for (var t = 0; t < txRows.length; t++) {
      var tr = txRows[t];
      if (!tr[0]) continue;
      transactions.push({
        id: String(tr[0]),
        timestamp: String(tr[1]),
        businessDate: String(tr[2]),
        shift: String(tr[3] || 'morning'),
        itemId: String(tr[4]),
        itemName: String(tr[5]),
        type: String(tr[6] || 'sale_quick'),
        zone: String(tr[7] || 'display'),
        quantity: Number(tr[8] || 0),
        displayDelta: Number(tr[9] || 0),
        freezerDelta: Number(tr[10] || 0),
        unitPrice: Number(tr[11] || 0),
        shortageWarning: Number(tr[12] || 0),
        note: String(tr[13] || ''),
        batchGroupId: tr[14] ? String(tr[14]) : null
      });
    }
  }

  // 4. Lịch sử đối soát từ DOI_SOAT_NGAY
  var reconSheet = ss.getSheetByName(SHEET_DOI_SOAT_NGAY);
  var reconciliations = {};
  if (reconSheet && reconSheet.getLastRow() >= 2) {
    var recRows = reconSheet.getRange(2, 1, reconSheet.getLastRow() - 1, 11).getValues();
    for (var c = 0; c < recRows.length; c++) {
      var rr = recRows[c];
      if (!rr[0] || !rr[1]) continue;
      var dateStr = String(rr[0]);
      if (!reconciliations[dateStr]) {
        reconciliations[dateStr] = {
          date: dateStr,
          savedAt: String(rr[10] || ''),
          shift: 'evening',
          staffMorning: String(rr[7] || ''),
          staffEvening: String(rr[8] || ''),
          shiftNote: String(rr[9] || ''),
          entries: {}
        };
      }
      var itemId = String(rr[1]);
      reconciliations[dateStr].entries[itemId] = {
        itemId: itemId,
        kiotvietSold: Number(rr[3] || 0),
        actualDisplay: Number(rr[4] || 0),
        actualFreezer: Number(rr[5] || 0),
        reason: String(rr[6] || '')
      };
    }
  }

  return {
    schemaVersion: 2,
    updatedAt: meta.updatedAt || new Date().toISOString(),
    activeShift: meta.activeShift === 'evening' ? 'evening' : 'morning',
    items: items,
    transactions: transactions,
    reconciliations: reconciliations
  };
}

function replaceSheetData(sheet, headers, rows) {
  sheet.clearContents();
  var allRows = [headers].concat(rows);
  if (allRows.length > 0) {
    sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
  }
}

function writeStateToSpreadsheet(state, dailySummaries) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. TON_KHO
  var stockHeaders = [
    'Mã SP', 'Tên sản phẩm', 'Nhóm', 'ĐVT', 'Đơn giá', 'Chế độ tủ',
    'Tồn Tủ mát', 'Tồn Cấp đông', 'Định mức Mát', 'Định mức Đông',
    'Ngưỡng làm mới', 'Kích thước mẻ', 'Ưu tiên hết trước', 'Mốc hết hàng',
    'Đang bán', 'Thứ tự', 'Ghi chú'
  ];
  var stockSheet = getOrCreateSheet(ss, SHEET_TON_KHO, stockHeaders);
  var itemNameById = {};
  var stockRows = (state.items || []).map(function (it) {
    itemNameById[it.id] = it.name;
    return [
      it.id, it.name, it.group, it.unit, it.unitPrice, it.storageMode,
      it.displayQty, it.freezerQty, it.displayTarget, it.freezerMin,
      it.reorderThreshold === null || it.reorderThreshold === undefined ? '' : it.reorderThreshold,
      it.batchSize === null || it.batchSize === undefined ? '' : it.batchSize,
      it.trackFirstEmpty ? 'TRUE' : 'FALSE',
      it.emptiedAt || '',
      it.active ? 'TRUE' : 'FALSE',
      it.sortOrder,
      it.note || ''
    ];
  });
  replaceSheetData(stockSheet, stockHeaders, stockRows);

  // 2. NHAT_KY
  var txHeaders = [
    'Mã GD', 'Thời điểm', 'Ngày', 'Ca', 'Mã SP', 'Tên sản phẩm',
    'Loại thao tác', 'Khu vực', 'Số lượng', 'Delta Mát', 'Delta Đông',
    'Đơn giá', 'Vượt tồn', 'Ghi chú', 'Nhóm'
  ];
  var txSheet = getOrCreateSheet(ss, SHEET_NHAT_KY, txHeaders);
  var txRows = (state.transactions || []).map(function (tx) {
    return [
      tx.id, tx.timestamp, tx.businessDate, tx.shift, tx.itemId, tx.itemName,
      tx.type, tx.zone, tx.quantity, tx.displayDelta, tx.freezerDelta,
      tx.unitPrice, tx.shortageWarning || 0, tx.note || '', tx.batchGroupId || ''
    ];
  });
  replaceSheetData(txSheet, txHeaders, txRows);

  // 3. DOI_SOAT_NGAY
  var recHeaders = [
    'Ngày', 'Mã SP', 'Tên sản phẩm', 'Bán KiotViet', 'Thực tế Tủ mát',
    'Thực tế Cấp đông', 'Lý do giải trình', 'NV Ca Sáng', 'NV Ca Tối',
    'Ghi chú ca', 'Cập nhật lúc'
  ];
  var recSheet = getOrCreateSheet(ss, SHEET_DOI_SOAT_NGAY, recHeaders);
  var recRows = [];
  var reconMap = state.reconciliations || {};
  var reconDates = Object.keys(reconMap).sort().reverse();
  for (var d = 0; d < reconDates.length; d++) {
    var rec = reconMap[reconDates[d]];
    var entries = rec.entries || {};
    var itemIds = Object.keys(entries);
    for (var k = 0; k < itemIds.length; k++) {
      var e = entries[itemIds[k]];
      recRows.push([
        rec.date, e.itemId, itemNameById[e.itemId] || e.itemId,
        e.kiotvietSold, e.actualDisplay, e.actualFreezer, e.reason || '',
        rec.staffMorning || '', rec.staffEvening || '', rec.shiftNote || '', rec.savedAt || ''
      ]);
    }
  }
  replaceSheetData(recSheet, recHeaders, recRows);

  // 4. TONG_HOP_NGAY (Lịch sử mỗi ngày 1 dòng — mở Google Sheet đọc ngay)
  var sumHeaders = [
    'Ngày', 'Trạng thái chốt ca', 'Tổng bán (KiotViet)', 'Doanh thu niêm yết (đ)',
    'Bếp giao bổ sung', 'Rã đông Fill', 'SL Hủy', 'Giá trị hủy (đ)',
    'Số món lệch kho', 'Tổng chênh lệch', 'NV Ca Sáng', 'NV Ca Tối',
    'Ghi chú bàn giao', 'Cập nhật lúc'
  ];
  var sumSheet = getOrCreateSheet(ss, SHEET_TONG_HOP_NGAY, sumHeaders);
  var sumRows = (dailySummaries || []).map(function (s) {
    return [
      s.date, s.statusLabel, s.totalSold, s.totalRevenue,
      s.totalProduced, s.totalThawFill, s.totalWaste, s.totalWasteValue,
      s.discrepancyItemCount, s.netVariance, s.staffMorning || '',
      s.staffEvening || '', s.shiftNote || '', s.savedAt || ''
    ];
  });
  replaceSheetData(sumSheet, sumHeaders, sumRows);

  // 5. APP_STATE
  var metaHeaders = ['Khóa', 'Giá trị'];
  var metaSheet = getOrCreateSheet(ss, SHEET_APP_STATE, metaHeaders);
  replaceSheetData(metaSheet, metaHeaders, [
    ['schemaVersion', '2'],
    ['updatedAt', state.updatedAt || new Date().toISOString()],
    ['activeShift', state.activeShift || 'morning']
  ]);
}

function doGet() {
  try {
    var state = readStateFromSpreadsheet();
    return jsonResponse({ ok: true, state: state });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var body = JSON.parse(e.postData.contents);
    if (!body || !body.state || !Array.isArray(body.state.items)) {
      return jsonResponse({ ok: false, error: 'Dữ liệu gửi lên không hợp lệ.' });
    }
    writeStateToSpreadsheet(body.state, body.dailySummaries || []);
    return jsonResponse({ ok: true, updatedAt: body.state.updatedAt });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
