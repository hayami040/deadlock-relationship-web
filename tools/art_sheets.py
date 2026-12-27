"""把各素材文件夹拼成总览图到 references/_sheets/。
uv run --no-project --python 3.12 --with pillow --with resvg-py python -I tools/art_sheets.py"""
import os, io, glob, math, re
from PIL import Image, ImageDraw, ImageFont
import resvg_py
Image.MAX_IMAGE_PIXELS = None
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'references'))
os.makedirs('_sheets', exist_ok=True)
FONT = ImageFont.truetype('/System/Library/Fonts/STHeiti Light.ttc', 15)

def load(p, box):
    if p.endswith('.svg'):
        # resvg 不认 mm 单位的宽高，渲染时去掉根节点的 width/height（原文件不动）
        t = open(p, encoding='utf-8').read()
        t = re.sub(r'<svg\b[^>]*>', lambda m: re.sub(r'\s(width|height)="[^"]*"', '', m[0]), t, count=1)
        b = bytes(resvg_py.svg_to_bytes(svg_string=t, width=box))
        return Image.open(io.BytesIO(b)).convert('RGBA')
    return Image.open(p).convert('RGBA')

def sheet(out, paths, cols, cw, ch, bg=(58,56,62)):
    rows = math.ceil(len(paths)/cols)
    S = Image.new('RGB', (cols*cw, rows*ch), bg); d = ImageDraw.Draw(S)
    bad = []
    for i,p in enumerate(paths):
        x, y = (i%cols)*cw, (i//cols)*ch
        try:
            im = load(p, cw*2)
            if im.getbbox() is None: bad.append((p,'blank'))
            im.thumbnail((cw-12, ch-34))
            S.paste(im, (x+(cw-im.width)//2, y+(ch-22-im.height)//2), im)
        except Exception as e:
            bad.append((p, str(e)[:120]))
        d.rectangle([x,y,x+cw-1,y+ch-1], outline=(110,108,116))
        d.text((x+5, y+ch-20), os.path.basename(p)[:int(cw/8)], font=FONT, fill=(235,230,215))
    S.save(out, quality=88)
    print(out, len(paths), S.size, 'bad:', bad)

def files(d): return sorted(p for p in glob.glob(d+'/*') if not p.endswith('.json'))
for d, cols, cw, ch in [('npc-art',7,260,240), ('org-art',7,260,240), ('map',8,230,220)]:
    sheet(f'_sheets/{d}.jpg', files(d), cols, cw, ch)
sheet('_sheets/hero_name_zh.jpg', files('hero-art/name_zh'), 6, 300, 130)
sheet('_sheets/hero_render.jpg', files('hero-art/render'), 9, 190, 200)
sheet('_sheets/hero_ability.jpg', files('hero-art/ability'), 8, 150, 130, bg=(30,28,32))
sheet('_sheets/hero_splash.jpg', files('hero-art/splash'), 9, 210, 230)
