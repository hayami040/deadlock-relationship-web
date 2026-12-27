"""裁字体：收集页面会用到的全部汉字，加上 GB2312 一级字兜底，输出 woff2。
另外给首页单做一份小的（zh-*-map.woff2）：打开页面时只读小的，全套的等画面出来以后再读。同时写出 src/css/fonts.css。
改了名牌、地名、关系标签上的字以后重跑一次；没跑也不会缺字，只是打开时会多读一份全套的。只重做小字体：后面加 map
用法：uv run --no-project --python 3.12 --with fonttools --with brotli python -I tools/make_fonts.py"""
import os,glob,re,sys,json
from concurrent.futures import ProcessPoolExecutor
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); O=f'{R}/site/assets/fonts'; S=f'{R}/references/fonts'
def chars(small=False):
    t=''
    for p in ['research/edges/*.json','research/heroes/*.json','research/convos_zh/*.json','research/*.json','src/**/*.js','src/data/*.json','site/index.html','site/data/*.js']:
        for f in glob.glob(f'{R}/{p}',recursive=True): t+=open(f,encoding='utf-8').read()
    c=set(re.findall(r'[\u2000-\u206f\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]',t))|set(map(chr,range(0x20,0x7f)))|set('·…—“”‘’《》、。，！？；：（）％°×→←↔★☆♥♠')
    if not small:
        for a in range(0xb0,0xd8):
            for b in range(0xa1,0xff):
                try: c.add(bytes([a,b]).decode('gb2312'))
                except: pass
    return ''.join(sorted(c))
HAN=r'[\u2000-\u206f\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]'
def code(p):  # 源码里除注释以外的汉字
    t=re.sub(r'/\*.*?\*/','',open(f'{R}/src/{p}',encoding='utf-8').read(),flags=re.S); return re.sub(r'(^|\s)//[^\n]*','',t)
def mapchars(font):
    """首页（含指着名牌时的动效和标签）用到的字：名字和地名，加上提到这种字体的模块里的字；黑体另加关系标签和势力名"""
    fs=[os.path.relpath(f,f'{R}/src') for f in glob.glob(f'{R}/src/plates/**/*.js',recursive=True)+glob.glob(f'{R}/src/orgs/*.js')+glob.glob(f'{R}/src/turf/*.js')]
    t=''.join(open(f'{R}/src/data/{f}.json',encoding='utf-8').read() for f in ['names','npc_names','layout'])+code('app/stage.js')+code('bg/paint.js')+code('bg/labels.js')
    for f in fs:
        c=code(f)
        if font=='Zh Black' or font in c: t+=c
    if font=='Zh Black':
        G=json.load(open(f'{R}/src/data/graph.json',encoding='utf-8')); t+=code('app/data.js')+''.join((e['ta'] or '')+(e['tb'] or '') for e in G['edges'])+''.join(o['zh'] for o in G['orgs'].values())+'人物关系势力故事报纸全图'
    return ''.join(sorted(set(re.findall(HAN,t))|set(map(chr,range(0x20,0x7f)))|set('·…—“”‘’《》、。，！？；：（）％°×→←\u202f')))
def job(a):
    src,out,limits,text=a; f=TTFont(f'{S}/{src}')
    if limits: f=instancer.instantiateVariableFont(f,limits)
    o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern','liga','locl','palt','halt','chws','vert']; o.hinting=False; o.desubroutinize=True; o.notdef_outline=True; o.name_IDs=['*']
    s=subset.Subsetter(o); cm=f.getBestCmap(); hm=f['gvar'].variations if 'gvar' in f else None
    tx=''.join(c for c in text if ord(c) in cm and (hm is None or cm[ord(c)] in hm)); s.populate(text=tx); s.subset(f); f.flavor='woff2'; f.save(f'{O}/{out}'); return out,os.path.getsize(f'{O}/{out}')//1024,'KB',[ord(c) for c in tx]
def css(maps):
    """全套的排在前、小的排在后：同名字体里后面的优先，小的里没有的字才去读全套的。面板用“… UI”这个名字，整段都是全套的，不会一行字拼两份字体"""
    def rng(c):
        o=[]; c=sorted(c)
        for x in c:
            if o and x==o[-1][1]+1: o[-1][1]=x
            else: o.append([x,x])
        return ','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in o)
    f=lambda fam,file,w,r='': f'@font-face{{font-family:"{fam}";src:url(assets/fonts/{file}) format("woff2");{f"font-weight:{w};" if w else ""}font-display:block{";unicode-range:"+r if r else ""}}}\n'
    t='/* tools/make_fonts.py 生成，不要手改 */\n'
    for fam,file,w in FACES: t+=f(fam,file+'.woff2',w,'U+20-1FFF,U+2010-2027,U+2030-FFEF')  # 跳过窄空格 U+202F 这类字体里本来就没有的，免得为它去读全套
    for fam,file,w in FACES: t+=f(fam,file+'-map.woff2',w,rng(maps[file+'-map.woff2']))
    for fam,file,w in FACES:
        if fam!='Zh Hand': t+=f(fam+' UI',file+'.woff2',w)
    open(f'{R}/src/css/fonts.css','w',encoding='utf-8').write(t)
FACES=[('Zh Black','zh-black','700 900'),('Zh Serif','zh-serif-900','700 900'),('Zh Serif','zh-serif-500','400 600'),('Zh Hand','zh-hand','')]
if __name__=='__main__':
    SRC={'zh-black':('NotoSansSC.ttf',{'wght':900}),'zh-serif-900':('NotoSerifSC.ttf',{'wght':900}),'zh-serif-500':('NotoSerifSC.ttf',{'wght':500}),'zh-hand':('MaShanZheng.ttf',None)}
    only=[a for a in sys.argv[1:] if a!='map']; J=[] if 'map' in sys.argv else [(SRC[k][0],k+'.woff2',SRC[k][1],chars()) for k in SRC if not only or any(o in k for o in only)]
    J+=[(SRC[k][0],k+'-map.woff2',SRC[k][1],mapchars(fam)) for fam,k,_ in FACES]; maps={}
    with ProcessPoolExecutor(4) as ex:
        for out,kb,u,c in ex.map(job,J):
            print(out,kb,u,len(c),'字')
            if out.endswith('-map.woff2'): maps[out]=c
    css(maps)
