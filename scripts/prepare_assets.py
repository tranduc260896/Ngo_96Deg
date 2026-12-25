"""
Script chuẩn bị & tối ưu toàn bộ tài nguyên hình ảnh thực tế của Tiệm Bánh Ngõ by 96 Degrees:
- Tách nền logo chính thức sang PNG trong suốt (bản đỏ đô & bản kem sáng)
- Sao chép nguyên bản ảnh mã QR đặt bánh sinh nhật
- Tối ưu 10 ảnh studio Donut từ NTT220_PIC/Thuc te sang WebP
- Cắt sắc nét các món bổ sung từ 4 ảnh Menu gốc sang WebP
- Tối ưu 26 ảnh Bánh Kem Đặt Trước & 4 tờ Menu gốc sang WebP
"""

from pathlib import Path
import shutil
from PIL import Image

ROOT = Path(r"c:\AIProject\01_TiemBanhNgo")
SRC_MENU = ROOT / "NTT220_PIC" / "Menu"
SRC_REAL = ROOT / "NTT220_PIC" / "Thuc te"
SRC_CAKES = ROOT / "NTT220_PIC" / "Hinh Banh Kem - Dat truoc"
SRC_QR = Path(
    r"C:\Users\Tran Dinh Duc\.gemini\antigravity\brain\67721d5c-95eb-4bb0-8a38-d668c6b6847e\.user_uploaded\media_1798169598001_00209d27.jpg"
)

OUT = ROOT / "public" / "assets"
(OUT / "brand").mkdir(parents=True, exist_ok=True)
(OUT / "donuts").mkdir(parents=True, exist_ok=True)
(OUT / "menu").mkdir(parents=True, exist_ok=True)
(OUT / "cakes").mkdir(parents=True, exist_ok=True)

MENU_DONUT = SRC_MENU / "1797915848777_5436735888739382950_g4810971438791755793_d6b766a6b3d6d699b1e78d715b4d46ec.jpg"
MENU_COMBO = SRC_MENU / "1797915848804_5436735888739382950_g4810971438791755793_048d316bbf7ebf7718ef388bdbd12af9.jpg"
MENU_BAKERY = SRC_MENU / "1797915848827_5436735888739382950_g4810971438791755793_5ce6c2b8edc06a38b474e5f6546657e4.jpg"
MENU_DRINKS = SRC_MENU / "1797915848849_5436735888739382950_g4810971438791755793_d54850a583a6bd156033659e08aa134a.jpg"


def extract_transparent_logos():
    """Trích xuất logo Tiệm bánh Ngõ by 96 Degrees từ Menu Bakery (nền cực sạch)."""
    im = Image.open(MENU_BAKERY).convert("RGBA")
    w, h = im.size
    # Vùng logo góc trên trái trên Menu Bakery (trước đường kẻ dọc)
    crop = im.crop((int(w * 0.032), int(h * 0.042), int(w * 0.272), int(h * 0.160)))
    pixels = crop.load()
    cw, ch = crop.size

    bg_r, bg_g, bg_b = 253, 249, 238
    red_img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    cream_img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    red_px = red_img.load()
    cream_px = cream_img.load()

    for y in range(ch):
        for x in range(cw):
            r, g, b, _ = pixels[x, y]
            # Khoảng cách màu so với nền kem sáng
            dist = max(bg_r - r, bg_g - g, bg_b - b)
            if dist <= 18:
                alpha = 0
            elif dist >= 95:
                alpha = 255
            else:
                alpha = int((dist - 18) / (95 - 18) * 255)
            if alpha > 0:
                red_px[x, y] = (128, 28, 40, alpha)      # #801C28
                cream_px[x, y] = (253, 249, 238, alpha)  # #FDF9EE

    # Trim khoảng trắng thừa xung quanh logo
    bbox = red_img.getbbox()
    if bbox:
        pad = 6
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(cw, bbox[2] + pad)
        y1 = min(ch, bbox[3] + pad)
        red_img = red_img.crop((x0, y0, x1, y1))
        cream_img = cream_img.crop((x0, y0, x1, y1))

    red_img.save(OUT / "brand" / "logo-red.png", optimize=True)
    cream_img.save(OUT / "brand" / "logo-cream.png", optimize=True)
    print(f"Logo extracted: {red_img.size}")


def copy_qr():
    shutil.copy2(SRC_QR, OUT / "brand" / "qr-dat-banh-kem.jpg")
    print("QR code copied intact.")


def save_webp_square(im: Image.Image, dest: Path, size: int = 800, quality: int = 86):
    im = im.convert("RGB")
    w, h = im.size
    if w != h:
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        im = im.crop((left, top, left + side, top + side))
    if im.size[0] > size:
        im = im.resize((size, size), Image.Resampling.LANCZOS)
    im.save(dest, "WEBP", quality=quality, method=6)


def process_studio_donuts():
    mapping = {
        "b1.png": "chanh-vang.webp",
        "b2.png": "double-chocolate.webp",
        "b3.png": "dau-tay.webp",
        "b4.png": "caramel-chuoi.webp",
        "b5.png": "taro-nama.webp",
        "b6.png": "cheddar-cha-bong.webp",
        "b7.png": "blueberry-cheese.webp",
        "b8.png": "corn-cheese.webp",
        "b9.png": "double-matcha.webp",
        "b10.png": "red-velvet.webp",
    }
    for src_name, dst_name in mapping.items():
        im = Image.open(SRC_REAL / src_name)
        save_webp_square(im, OUT / "donuts" / dst_name, size=800, quality=88)
    print(f"Processed {len(mapping)} studio donut photos.")


def crop_additional_menu_items():
    # 1. Cắt 6 donut còn lại từ Menu Donut (2000 x 1415) — giữ nguyên vẹn hình bánh & tem tròn chính thức
    m1 = Image.open(MENU_DONUT).convert("RGB")
    w1, h1 = m1.size
    donut_crops = {
        "tao-que.webp": (0.386, 0.698, 0.528, 0.858),
        "tra-ba-tuoc.webp": (0.546, 0.698, 0.692, 0.858),
        "hazelnut-oreo.webp": (0.728, 0.226, 0.846, 0.362),
        "peanuter.webp": (0.852, 0.226, 0.968, 0.362),
        "matcha-kitkat.webp": (0.728, 0.474, 0.846, 0.608),
        "straw-kitkat.webp": (0.852, 0.474, 0.968, 0.608),
    }
    for fname, (x0, y0, x1, y1) in donut_crops.items():
        crop = m1.crop((int(w1 * x0), int(h1 * y0), int(w1 * x1), int(h1 * y1)))
        side = max(crop.size) + 40
        canvas = Image.new("RGB", (side, side), (253, 249, 238))
        canvas.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
        canvas.resize((600, 600), Image.Resampling.LANCZOS).save(
            OUT / "donuts" / fname, "WEBP", quality=88, method=6
        )

    # 2. Cắt Món mới & Combo từ Menu Combo (1588 x 1123) — giữ khung hình trọn vẹn không bị cắt ngang badge
    m2 = Image.open(MENU_COMBO).convert("RGB")
    w2, h2 = m2.size

    # Bánh mì kem phô mai: khung tròn trọn vẹn kèm huy hiệu MỚI nguyên vẹn trên nền đỏ thương hiệu
    bm_pm = m2.crop((int(w2 * 0.028), int(h2 * 0.252), int(w2 * 0.236), int(h2 * 0.542)))
    side_pm = max(bm_pm.size) + 20
    canvas_pm = Image.new("RGB", (side_pm, side_pm), (128, 28, 40))
    canvas_pm.paste(bm_pm, ((side_pm - bm_pm.width) // 2, (side_pm - bm_pm.height) // 2))
    canvas_pm.resize((600, 600), Image.Resampling.LANCZOS).save(
        OUT / "menu" / "banh-mi-kem-pho-mai.webp", "WEBP", quality=88, method=6
    )

    # Bánh mì chuột nhân gà xé: khung trọn vẹn kèm huy hiệu MỚI nguyên vẹn trên nền đỏ thương hiệu
    bm_chuot = m2.crop((int(w2 * 0.028), int(h2 * 0.556), int(w2 * 0.236), int(h2 * 0.836)))
    side_ch = max(bm_chuot.size) + 20
    canvas_ch = Image.new("RGB", (side_ch, side_ch), (128, 28, 40))
    canvas_ch.paste(bm_chuot, ((side_ch - bm_chuot.width) // 2, (side_ch - bm_chuot.height) // 2))
    canvas_ch.resize((600, 600), Image.Resampling.LANCZOS).save(
        OUT / "menu" / "banh-mi-chuot-ga-xe.webp", "WEBP", quality=88, method=6
    )

    combo_crops = {
        "cafe-con-soc.webp": (0.664, 0.295, 0.758, 0.440),
        "tra-trai-cay.webp": (0.664, 0.598, 0.758, 0.742),
        "combo-1.webp": (0.538, 0.288, 0.764, 0.448),
        "combo-2.webp": (0.538, 0.592, 0.764, 0.750),
    }
    for fname, (x0, y0, x1, y1) in combo_crops.items():
        crop = m2.crop((int(w2 * x0), int(h2 * y0), int(w2 * x1), int(h2 * y1)))
        if fname.startswith("combo-"):
            crop.resize((640, int(640 * crop.height / crop.width)), Image.Resampling.LANCZOS).save(
                OUT / "menu" / fname, "WEBP", quality=88, method=6
            )
        else:
            save_webp_square(crop, OUT / "menu" / fname, size=600, quality=88)

    # 3. Cắt Tiramisu & Mousse từ Menu Bakery
    m3 = Image.open(MENU_BAKERY).convert("RGB")
    w3, h3 = m3.size
    bakery_crops = {
        "tiramisu-slice.webp": (0.095, 0.775, 0.255, 0.925),
        "mousse-dau.webp": (0.425, 0.775, 0.575, 0.925),
    }
    for fname, (x0, y0, x1, y1) in bakery_crops.items():
        crop = m3.crop((int(w3 * x0), int(h3 * y0), int(w3 * x1), int(h3 * y1)))
        side = max(crop.size) + 40
        canvas = Image.new("RGB", (side, side), (253, 249, 238))
        canvas.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
        canvas.resize((600, 600), Image.Resampling.LANCZOS).save(
            OUT / "menu" / fname, "WEBP", quality=88, method=6
        )

    # 4. Cắt minh họa đồ uống từ Menu Drinks (Coffee, Trà, Matcha, Cacao)
    m4 = Image.open(MENU_DRINKS).convert("RGB")
    w4, h4 = m4.size
    drink_icons = {
        "drink-coffee.webp": (0.036, 0.240, 0.118, 0.365),
        "drink-tea.webp": (0.520, 0.238, 0.606, 0.365),
        "drink-matcha.webp": (0.036, 0.680, 0.118, 0.812),
        "drink-cacao.webp": (0.520, 0.680, 0.606, 0.812),
    }
    for fname, (x0, y0, x1, y1) in drink_icons.items():
        crop = m4.crop((int(w4 * x0), int(h4 * y0), int(w4 * x1), int(h4 * y1)))
        side = max(crop.size) + 36
        canvas = Image.new("RGB", (side, side), (253, 249, 238))
        canvas.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
        canvas.resize((400, 400), Image.Resampling.LANCZOS).save(
            OUT / "menu" / fname, "WEBP", quality=88, method=6
        )

    # 5. Nén 4 tờ Menu gốc chất lượng cao cho Lightbox
    full_menus = [
        (MENU_DONUT, "menu-donut.webp"),
        (MENU_COMBO, "menu-combo.webp"),
        (MENU_BAKERY, "menu-bakery.webp"),
        (MENU_DRINKS, "menu-drinks.webp"),
    ]
    for src, dst in full_menus:
        im = Image.open(src).convert("RGB")
        target_w = 1600
        target_h = int(im.height * target_w / im.width)
        im.resize((target_w, target_h), Image.Resampling.LANCZOS).save(
            OUT / "menu" / dst, "WEBP", quality=88, method=6
        )
    print("Cropped menu items and optimized 4 original menus.")


def process_birthday_cakes():
    files = sorted(SRC_CAKES.glob("*.jpg"))
    for idx, f in enumerate(files, start=1):
        im = Image.open(f)
        save_webp_square(im, OUT / "cakes" / f"cake-{idx:02d}.webp", size=800, quality=86)
    print(f"Processed {len(files)} birthday cake photos.")


if __name__ == "__main__":
    extract_transparent_logos()
    copy_qr()
    process_studio_donuts()
    crop_additional_menu_items()
    process_birthday_cakes()
    print("ALL ASSETS READY.")
