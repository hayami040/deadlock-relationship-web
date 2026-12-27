"""把抠好的官方人物图裁成半身，加一道墨线，输出 site/assets/npc/<id>.webp"""
import os,sys
from PIL import Image,ImageFilter,ImageChops
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); T=sys.argv[1]; O=f'{R}/site/assets/npc'; os.makedirs(O,exist_ok=True)
# id: 裁切框（占抠出图的比例 左上右下）、输出宽、墨线粗
J={'shelly':((0,0,.62,.95),300,5),'maximilian':((.28,0,.93,.62),400,5),'johann_jr':((0,0,1,.5),380,5),'hank':((0,0,1,.72),380,5),'dion':((0,0,1,.55),300,4)}
for k,(b,w,l) in J.items():
    im=Image.open(f'{T}/{k}.png').convert('RGBA'); W,H=im.size; im=im.crop((int(W*b[0]),int(H*b[1]),int(W*b[2]),int(H*b[3]))); im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    c=Image.new('RGBA',(im.width+20,im.height+10),(0,0,0,0)); c.paste(im,(10,10),im); a=c.split()[3].point(lambda v:255 if v>110 else 0); d=a.filter(ImageFilter.MaxFilter(l*2+1)).filter(ImageFilter.GaussianBlur(.8)); ink=Image.new('RGBA',c.size,(21,16,15,255)); ink.putalpha(d); ink.alpha_composite(c); ink.save(f'{O}/{k}.webp',quality=90,method=6); print(k,ink.size)
# 守誓者：发光的绿雾，按亮度转透明
im=Image.open(f'{R}/references/npc-art/oathkeeper_visual.png').convert('RGB'); r,g,b=im.split(); a=g.point(lambda v:max(0,min(255,int((v-46)*2.1)))); im=im.convert('RGBA'); im.putalpha(a); im=im.crop((60,60,500,760)).resize((264,420),Image.LANCZOS); im.save(f'{O}/oathkeeper.webp',quality=90,method=6)
im=Image.open(f'{R}/references/npc-art/urn_render.png').convert('RGBA'); im.thumbnail((240,480)); im.save(f'{O}/urn.webp',quality=90,method=6)
# 列表里用的官方小图标
for n in ('hidden_king','archmother','urn'): Image.open(f'{R}/references/npc-art/{n}_icon.png').convert('RGBA').resize((128,128),Image.LANCZOS).save(f'{O}/i_{n}.webp',quality=92,method=6)
