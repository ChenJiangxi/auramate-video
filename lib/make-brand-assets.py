#!/usr/bin/env python3
"""make-brand-assets.py — 生成两张贴片：

  1. url-patch.png  —— 盖住旧录屏地址栏里的旧域名，写上正确域名。
     底色必须**精确匹配**原视频里地址栏药丸的 RGB，差一点就有色块痕迹。
     取色办法：ffmpeg -ss <秒> -i rec.mp4 -frames:v 1 /tmp/p.png，然后取药丸中心像素。

  2. brand-bug.png  —— 安全区内全程品牌角标，默认只含 logo + 品牌文字，不含网址。

用法:
  /usr/bin/python3 lib/make-brand-assets.py --url auramate.com.cn \
      --brand "✦ AuraMate 灵伴" --logo assets/auramate-logo-official.png \
      --pill-rgb 14,11,19 --out assets/

只有平台明确允许时才加 --include-url。
"""
import argparse, os, sys

AP = argparse.ArgumentParser()
AP.add_argument('--out', default='assets')
AP.add_argument('--url', required=True, help='正确的域名，例如 auramate.com.cn')
AP.add_argument('--brand', default='', help='角标里的品牌名，可带前缀符号')
AP.add_argument('--logo', default=None, help='官方 logo 图片；AuraMate 交付必须提供')
AP.add_argument('--include-url', action='store_true', help='仅在平台明确允许网址时把 URL 加进角标')
AP.add_argument('--pill-rgb', default='14,11,19', help='地址栏药丸底色 R,G,B —— 必须从原视频取真实值')
AP.add_argument('--patch-w', type=int, default=238)
AP.add_argument('--patch-h', type=int, default=38)
AP.add_argument('--patch-font-size', type=int, default=30)
AP.add_argument('--bug-w', type=int, default=1080)
AP.add_argument('--bug-h', type=int, default=110)
AP.add_argument('--bug-font-size', type=int, default=40)
AP.add_argument('--latin-font', default=None, help='拉丁字体，不给就自动找')
AP.add_argument('--cjk-font', default=None, help='中文字体，不给就自动找')
A = AP.parse_args()

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    sys.exit('缺 Pillow。macOS 用 /usr/bin/python3 跑；或 pip install Pillow')

os.makedirs(A.out, exist_ok=True)
try:
    PILL = tuple(int(x) for x in A.pill_rgb.split(','))
    assert len(PILL) == 3
except Exception:
    sys.exit('--pill-rgb 格式应为 R,G,B（如 14,11,19）')

# ---- 1. URL 补丁 ----
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _fonts import find_font                       # noqa: E402

hel = ImageFont.truetype(find_font('latin', A.latin_font), A.patch_font_size)
patch = Image.new('RGBA', (A.patch_w, A.patch_h), PILL + (255,))
pd = ImageDraw.Draw(patch)
pd.text((12, A.patch_h // 2), A.url, font=hel, fill=(206, 206, 208, 255), anchor='lm')
p1 = os.path.join(A.out, 'url-patch.png')
patch.save(p1)
print('url-patch:', patch.size, '->', p1)
print('  url-patch 仅在平台明确允许网址时使用；抖音默认裁掉地址栏，不用 URL 补丁')

# ---- 2. 品牌角标 ----
if A.brand:
    zh = ImageFont.truetype(find_font('sans', A.cjk_font), A.bug_font_size, index=0)
    W, H = A.bug_w, A.bug_h
    bug = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bug)
    full = A.brand + ('   ·   ' + A.url if A.include_url else '')
    tw = bd.textlength(full, font=zh)
    logo = Image.open(A.logo).convert('RGBA') if A.logo else None
    if logo:
        logo.thumbnail((H - 36, H - 36), Image.LANCZOS)
    gap = 24 if logo else 0
    group_w = (logo.width if logo else 0) + gap + tw
    px, py = (W - group_w) / 2, H / 2
    pad = 34
    bd.rounded_rectangle([px - pad, 18, px + group_w + pad, H - 14], radius=42,
                         fill=(8, 8, 16, 150), outline=(255, 214, 140, 90), width=2)
    x = px
    if logo:
        bug.alpha_composite(logo, (round(x), round((H - logo.height) / 2)))
        x += logo.width + gap
    bd.text((x, py), full, font=zh, fill=(255, 255, 255, 245), anchor='lm')
    p2 = os.path.join(A.out, 'brand-bug.png')
    bug.save(p2)
    print('brand-bug:', bug.size, '->', p2)
    print('  合成用法: -filter_complex "[0:v][1:v]overlay=0:24"   所有片段全程叠，避开平台安全区')
    if not logo:
        print('  ⚠ 未提供 --logo：只能作草稿，AuraMate 正式交付必须含官方 logo + AuraMate 灵伴')
    if A.include_url:
        print('  ⚠ 角标含网址：仅可在平台明确允许时使用；抖音默认应去掉')
