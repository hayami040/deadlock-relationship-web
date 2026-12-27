"""生成 references/来源.md。
uv run --no-project --python 3.12 --with pillow python -I tools/art_sources.py"""
import json, os, re, glob
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
M = {os.path.join('references', m['dest']): m for m in json.load(open('research/art_manifest.json'))}
heroes = json.load(open('research/raw/heroes_en.json'))
wiki = json.load(open('research/raw/wiki_files.json'))

def size(p):
    if p.endswith('.svg'):
        t = re.search(r'<svg\b[^>]*>', open(p, encoding='utf-8').read())
        v = re.search(r'viewBox="([^"]+)"', t[0]) if t else None
        if v: a = v[1].replace(',', ' ').split(); return f'{float(a[2]):.0f}×{float(a[3]):.0f}（矢量）'
        return '矢量'
    im = Image.open(p); return f'{im.width}×{im.height}'

CODE = {}
for m in M.values():
    if m['dest'].startswith('hero-art/render/'): CODE[os.path.basename(m['dest'])[:-4]] = m['note'].replace(' 游戏内全身渲染图', '')
OLD = {  # 本次之前就已在盘上的文件夹
 'background_image': '选人界面背景', 'hero_card_critical': '残血状态头像卡', 'hero_card_gloat': '得意状态头像卡',
 'icon_hero_card': '英雄头像卡', 'icon_image_small': '小头像', 'minimap_image': '小地图头像',
 'name_image': '英文字标', 'top_bar_vertical_image': '顶栏竖版头像', 'vote_sticker': '投票贴纸'}

out = ['# 素材来源', '',
 '全部游戏素材版权归 Valve 所有，仅供本地个人使用，不对外发布。社区自制内容（参考图表、同人图）已排除。',
 '清单脚本：`tools/art_manifest.py`、`tools/art_download.py`；总览图在 `references/_sheets/`。',
 '标“未核实”的是 wiki 编辑者加过标注或叠层的图，不能当纯官方素材引用。', '']
def section(title, intro, rows):
    out.extend([f'## {title}', '', intro, ''] + rows + [''])

for d, label in OLD.items():
    fs = sorted(glob.glob(f'references/hero-art/{d}/*'))
    if not fs: continue
    if d == 'vote_sticker':
        intro = '本次之前已下载，下载脚本和原始网址没有记录（字节数与 wiki 上的同类文件不一致）。版权归 Valve。'
    elif d == 'name_image':
        intro = '本次之前已下载。字节数与 https://deadlock.wiki 上的 `<英雄名>_name.svg` 一致；deadlock-api 的 images.name_image 是同一类文件。版权归 Valve。'
    else:
        intro = f'本次之前已下载。按文件夹名对应 deadlock-api 英雄数据的 images.{d} 字段（assets-bucket.deadlock-api.com），按字段推断，本次没有重新下载核对。版权归 Valve。'
    rows = []
    for p in fs:
        code = os.path.basename(p).rsplit('.', 1)[0]
        orig = '原文件名未记录'
        h = next((h for h in heroes if h['name'] == CODE.get(code)), None)
        if h and h['images'].get(d): orig = h['images'][d].rsplit('/', 1)[1]
        rows.append(f'- `{os.path.basename(p)}` ← {orig}，{size(p)}，{CODE.get(code, code)} {label}')
    section(f'hero-art/{d}', intro, rows)

folders = ['hero-art/name_zh', 'hero-art/render', 'hero-art/ability', 'hero-art/splash', 'npc-art', 'org-art', 'map']
for d in folders:
    rows = []
    for k, m in sorted(M.items()):
        if os.path.dirname(m['dest']) != d: continue
        flag = '' if m['verified'] else '【未核实】'
        rows.append(f'- `{os.path.basename(k)}` ← {m["name"]}，{size(k)}，{flag}{m["note"]}')
    extra = '`index.json` 记录 code → 技能文件和英文名。' if d.endswith('ability') else ''
    section(d, f'来源：https://deadlock.wiki（文件直链 https://cdn.deadlock.wiki/<原文件名>）。版权归 Valve，仅本地个人使用。{extra}', rows)

if os.path.isdir('references/official-site'):
    section('official-site', '不是本素材整理步骤下载的，文件名是哈希，这里不逐个列出；来源以下载它的那一步的记录为准。', [])
open('references/来源.md', 'w', encoding='utf-8').write('\n'.join(out))
json.dump(json.load(open('research/art_abilities.json')), open('references/hero-art/ability/index.json', 'w'), ensure_ascii=False, indent=1)
print(len(out))
