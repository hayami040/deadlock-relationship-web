"""把官方英雄图裁成名牌用的尺寸，输出到 site/assets/heroes/<code>/。
用法：uv run --no-project --python 3.12 --with pillow --with numpy python -I tools/make_cards.py [code...]"""
import sys,os,json
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
import numpy as np
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
SRC=f'{ROOT}/references/hero-art'; OUT=f'{ROOT}/site/assets/heroes'
W,H=480,624   # 卡面 200x260 的 2.4 倍
# 手调过的取景：中心点（占原图比例）和取景高度（占原图高度）
VIEW=json.load(open(f'{ROOT}/tools/card_views.json')) if os.path.exists(f'{ROOT}/tools/card_views.json') else {}
def one(c):
    d=f'{OUT}/{c}'; os.makedirs(d,exist_ok=True)
    bg=Image.open(f'{SRC}/background_image/{c}.png').convert('RGBA'); w,h=bg.size
    a=np.asarray(bg.resize((w//8,h//8)))[:,:,3].astype(float)/255
    lum=np.asarray(bg.resize((w//8,h//8)).convert('RGB')).astype(float).max(2)/255
    m=a*(0.3+lum); ys,xs=np.mgrid[0:m.shape[0],0:m.shape[1]]; s=m.sum() or 1
    cx,cy=(m*xs).sum()/s/m.shape[1],(m*ys).sum()/s/m.shape[0]; vh=0.86
    if c in VIEW: cx,cy,vh=VIEW[c]
    ch=int(h*vh); cw=int(ch*W/H); x0=int(min(max(cx*w-cw/2,0),w-cw)); y0=int(min(max(cy*h-ch/2,0),h-ch))
    bg.crop((x0,y0,x0+cw,y0+ch)).resize((W,H),Image.LANCZOS).save(f'{d}/bg.webp',quality=82,method=6)
    for src,name in (('icon_hero_card','p'),('hero_card_gloat','g'),('hero_card_critical','c')):
        im=Image.open(f'{SRC}/{src}/{c}.png').convert('RGBA')
        if im.size!=(280,380): im=im.resize((280,int(280*im.height/im.width)),Image.LANCZOS)
        im.save(f'{d}/{name}.webp',quality=92,method=6)
    Image.open(f'{SRC}/icon_image_small/{c}.png').convert('RGBA').save(f'{d}/i.webp',quality=92,method=6)
    return c,round(cx,3),round(cy,3),round(float(a.mean()),2)
if __name__=='__main__':
    cs=sys.argv[1:] or sorted(f[:-4] for f in os.listdir(f'{SRC}/background_image') if f.endswith('.png'))
    with ProcessPoolExecutor(8) as ex:
        for r in ex.map(one,cs): print(*r,end=' | ')
