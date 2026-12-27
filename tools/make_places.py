"""街区底图：把官方场景图和公版老照片压成四阶平涂加网点的剪纸拼贴，输出 site/assets/map/places/<id>.webp
用法：uv run --no-project --python 3.12 --with pillow --with numpy python -I tools/make_places.py [id...]"""
import sys,os,json
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image,ImageOps,ImageFilter
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); O=f'{R}/site/assets/map/places'; os.makedirs(O,exist_ok=True); S='references/official-site/raw/'; N='references/npc-art/'; G='references/org-art/'; M='references/map/'; P='references/pd-photos/'
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
# id: (源图, 裁切框 左上右下 0..1, 输出宽高, 四阶色 暗→亮, 伽马, 网点角度)
J=json.load(open(f'{R}/tools/places.json'))
def tone(im,cols,gamma,ang,pitch=8.4):
    g=ImageOps.autocontrast(im.convert('L').filter(ImageFilter.GaussianBlur(.8)),cutoff=(1.5,1.5)); a=(np.asarray(g).astype(float)/255)**gamma; h,w=a.shape
    y,x=np.mgrid[0:h,0:w]; t=np.deg2rad(ang); u=(x*np.cos(t)+y*np.sin(t))*2*np.pi/pitch; v=(-x*np.sin(t)+y*np.cos(t))*2*np.pi/pitch; d=(np.cos(u)+np.cos(v))/4+.5
    n=len(cols)-1; q=a*n; i=np.clip(np.floor(q),0,n-1); f=q-i; f=np.clip((f-.22)/.56,0,1); k=(i+(f>d)).astype(int); C=np.array([hx(c) for c in cols]); return Image.fromarray(C[np.clip(k,0,n)].astype('uint8'))
def one(k):
    c=J[k]; p=f'{R}/{c["src"]}'
    if not os.path.exists(p): return k,'缺图',c['src']
    im=Image.open(p).convert('RGB'); W,H=im.size; b=c.get('crop',[0,0,1,1]); im=im.crop((int(W*b[0]),int(H*b[1]),int(W*b[2]),int(H*b[3]))); w,h=c['size']; im=ImageOps.fit(im,(w,h),Image.LANCZOS,centering=tuple(c.get('at',[.5,.5])))
    if c.get('flip'): im=ImageOps.mirror(im)
    o=tone(im,c['cols'],c.get('gamma',1),c.get('ang',24)); o.save(f'{O}/{k}.webp',quality=78,method=5); return k,o.size,os.path.getsize(f'{O}/{k}.webp')//1024
if __name__=='__main__':
    ks=sys.argv[1:] or list(J)
    with ProcessPoolExecutor(8) as ex:
        for r in ex.map(one,ks): print(*r,end=' | ')
