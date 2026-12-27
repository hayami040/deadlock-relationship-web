"""五个没有官方图标的幕后人物，从官方视觉小说立绘里裁头像：头加领口、粗黑边、透明底，和官方英雄图标同一种样子。输出 site/assets/npc/i_<id>.webp
先抠图：swift tools/cutout.swift references/npc-art/shelly_visual.png 临时/shelly.png …（hank_visual、maximilian_portrait、johann_jr_visual 同样）
再运行：uv run --no-project --python 3.12 --with pillow python -I tools/make_npc_icons.py 临时文件夹"""
import os,sys
from PIL import Image,ImageDraw,ImageFilter,ImageChops
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); T=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else f'{R}/site/assets/npc'
N=512; M=22; INK=17   # 画布、四周留空、黑边粗细（最后缩到 128）
# 沿领口裁的线，坐标是抠出图里的像素
CUT={
 'shelly':[(180,-9),(430,-9),(430,140),(386,150),(385,168),(373,184),(345,206),(318,227),(288,248),(264,260),(240,260),(223,248),(212,226),(204,200),(201,184),(206,164),(180,150)],
 'hank':[(110,-9),(330,-9),(330,118),(264,126),(274,143),(268,159),(248,181),(212,217),(196,201),(180,214),(160,221),(146,212),(150,188),(153,165),(156,150),(143,140),(110,120)],
 'maximilian':[(560,-9),(870,-9),(870,122),(745,130),(733,160),(740,186),(734,212),(700,248),(664,280),(650,262),(638,276),(613,284),(600,266),(592,256),(578,272),(574,246),(583,219),(599,197),(590,170),(575,120)],
 'johann_jr':[(95,-9),(305,-9),(305,110),(287,160),(263,166),(266,196),(284,226),(283,246),(262,271),(238,293),(216,264),(206,284),(190,291),(176,284),(168,268),(157,287),(153,262),(163,236),(171,222),(150,192),(136,150),(125,84),(95,84)]}
def outline(im):  # im：N×N 的透明底图，外面包一圈黑
    a=im.split()[3].point(lambda v:255 if v>120 else 0); d=a
    for _ in range(INK//4): d=d.filter(ImageFilter.MaxFilter(9))
    d=d.filter(ImageFilter.GaussianBlur(5)).point(lambda v:max(0,min(255,(v-108)*8))); c=Image.new('RGBA',(N,N),(6,5,5,255)); c.putalpha(d); c.alpha_composite(im); return c
def place(im):
    im=im.crop(im.split()[3].point(lambda v:255 if v>40 else 0).getbbox()); q=(N-2*(M+INK))/max(im.size); im=im.resize((round(im.width*q),round(im.height*q)),Image.LANCZOS); c=Image.new('RGBA',(N,N),(0,0,0,0)); c.paste(im,((N-im.width)//2,(N-im.height)//2)); return c
def save(im,k): im.resize((128,128),Image.LANCZOS).save(f'{O}/i_{k}.webp',quality=92,method=6); print(k,end=' ')
for k,p in CUT.items():
    im=Image.open(f'{T}/{k}.png').convert('RGBA'); m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in p],fill=255); m=m.filter(ImageFilter.GaussianBlur(9)).point(lambda v:max(0,min(255,(v-116)*11))).resize(im.size,Image.LANCZOS); im.putalpha(ImageChops.multiply(im.split()[3],m)); save(outline(place(im)),k)
# 守誓者：一团发光的绿雾。只取有眼睛的头（上面三道卷），黑影贴着雾的外形走，卷与卷之间的空隙填满
P=[(250,60),(350,60),(410,130),(440,200),(430,262),(404,312),(330,318),(262,300),(236,268),(150,262),(140,214),(190,200),(180,130)]
im=Image.open(f'{R}/references/npc-art/oathkeeper_visual.png').convert('RGB'); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(P,fill=255); m=m.filter(ImageFilter.GaussianBlur(5)); g=ImageChops.multiply(im.split()[1],m)
a=g.point(lambda v:max(0,min(255,int((v-52)*2.2)))); s=g.point(lambda v:255 if v>84 else 0)
s=s.filter(ImageFilter.GaussianBlur(13)).point(lambda v:255 if v>34 else 0).filter(ImageFilter.GaussianBlur(9)).point(lambda v:max(0,min(255,(v-128)*9))); # 用模糊再取阈值来加胖，转角是圆的
k=Image.new('RGBA',im.size,(8,17,13,255)); w=im.point(lambda v:min(255,int(v*1.15))).convert('RGBA'); w.putalpha(a); k.alpha_composite(w); k.putalpha(s); save(outline(place(k)),'oathkeeper'); print()
