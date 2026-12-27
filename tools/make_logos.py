"""官方字标统一成米白色、只留 viewBox，存到 site/assets/heroes/<code>/zh.svg、en.svg，并量出墨迹范围写 src/data/logos.json"""
import re,os,json,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); out={}
for f in sorted(glob.glob(f'{R}/references/hero-art/name_zh/*.svg')):
    c=os.path.basename(f)[:-4]; o={}
    for k,p in (('zh',f),('en',f'{R}/references/hero-art/name_image/{c}.svg')):
        t=open(p,encoding='utf-8',errors='ignore').read(); t=re.sub(r'<\?xml.*?\?>|<!DOCTYPE.*?>|<!--.*?-->','',t,flags=re.S).strip()
        t=re.sub(r'(?i)(?<![\w-])(#ffffff|#fff\b|#fefefe|#fcfcfc|white\b|rgb\(255,\s*255,\s*255\))','#F6EAD2',t)
        m=re.search(r'viewBox="([^"]+)"',t); 
        if not m:
            w=re.search(r'\bwidth="([\d.]+)',t); h=re.search(r'\bheight="([\d.]+)',t); vb=[0,0,float(w[1]),float(h[1])]; t=t.replace('<svg',f'<svg viewBox="0 0 {w[1]} {h[1]}"',1)
        else: vb=[float(x) for x in re.split(r'[\s,]+',m[1].strip())]
        head=re.match(r'<svg[^>]*>',t)[0]; h2=re.sub(r'\s(width|height)="[^"]*"','',head); h2=h2.replace('<svg',f'<svg width="{vb[2]:g}" height="{vb[3]:g}"',1); t=t.replace(head,h2,1)
        open(f'{R}/site/assets/heroes/{c}/{k}.svg','w').write(t); o[k]=dict(ar=round(vb[2]/vb[3],3),kb=len(t)//1024)
    out[c]=o
json.dump(out,open(f'{R}/src/data/logos.json','w')); print(len(out),'KB合计',sum(v['zh']['kb']+v['en']['kb'] for v in out.values()),[c for c in out if '#F6EAD2' not in open(f'{R}/site/assets/heroes/{c}/zh.svg').read()])
