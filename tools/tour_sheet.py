"""把 tour.mjs 拍的截图拼成总览：python -I tools/tour_sheet.py <文件夹> <输出前缀> [每行几张] [宽] [高]"""
import sys,glob,os
from PIL import Image
d,out=sys.argv[1:3]; c,w,h=[int(x) for x in (sys.argv[3:6] or (6,330,266))]; fs=sorted(glob.glob(d+'/*.png')); H=[f for f in fs if 'npc-' not in f]; N=[f for f in fs if 'npc-' in f]; k=c*4
for name,l in [(f'H{i//k+1}',H[i:i+k]) for i in range(0,len(H),k)]+[(f'N{i//k+1}',N[i:i+k]) for i in range(0,len(N),k)]:
    r=(len(l)+c-1)//c; o=Image.new('RGB',(c*w,r*h),'#222')
    for i,f in enumerate(l): o.paste(Image.open(f).convert('RGB').resize((w-4,h-4),Image.LANCZOS),((i%c)*w,(i//c)*h))
    o.save(f'{out}{name}.jpg',quality=86); print(name,o.size,[os.path.basename(f)[:-4] for f in l])
