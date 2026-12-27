"""把解包的英文语音字幕拆成结构化数据：对话（两人成组）、A 说到 B 的单句、主神/店主/骨灰瓮对英雄说的话。"""
import re,json,collections,os
R=os.path.join(os.path.dirname(__file__),'..','research')
t=open(f'{R}/raw/game/vo_english.txt',encoding='utf-8-sig').read()
kv=re.findall(r'^\s*"((?:[^"\\]|\\.)*)"\s+"((?:[^"\\]|\\.)*)"',t,re.M)
H={h['class_name'][5:]:h['name'] for h in json.load(open(f'{R}/raw/heroes_en.json')) if h.get('player_selectable')}
VO={}
for k,v in kv:
    if k=='Language': continue
    VO.setdefault(k,v.replace('\\"','"').replace("\\n",' '))
codes=sorted(H,key=len,reverse=True)
conv=collections.defaultdict(list)
for k,v in VO.items():
    m=re.match(r'^(\w+?)_match_start_(\w+?)_(\w+?)_convo(\d+)_(\d+)(\w*)$',k)
    if m:
        sp,a,b,n,i,rest=m.groups(); conv[(a,b,n)].append((int(i),sp,v,k))
single=collections.defaultdict(list)
SKIP=('_ping_2d',)
for k,v in VO.items():
    if 'convo' in k or k.endswith('_ping_2d'): continue
    sp=next((c for c in codes+['patron_male','patron_female','shopkeeper','spirit','newscaster','guide'] if k.startswith(c+'_')),None)
    if not sp: continue
    rest=k[len(sp)+1:]
    for c in codes:
        if c!=sp and re.search(rf'(^|_){c}(_|$)',rest): single[(sp,c)].append((k,v)); break
json.dump({'|'.join(k):[dict(i=i,sp=s,text=v,key=kk) for i,s,v,kk in sorted(l)] for k,l in conv.items()},open(f'{R}/data/vo_convos.json','w'),ensure_ascii=False,indent=1)
json.dump({'|'.join(k):[dict(key=a,text=b) for a,b in l] for k,l in single.items()},open(f'{R}/data/vo_singles.json','w'),ensure_ascii=False,indent=1)
json.dump(VO,open(f'{R}/data/vo_all.json','w'),ensure_ascii=False,indent=0)
if __name__=='__main__':
    print('convos',len(conv),'lines',sum(map(len,conv.values())),'pairs',len({tuple(sorted(k[:2])) for k in conv}))
    print('singles pairs',len(single),'lines',sum(map(len,single.values())))
    c=collections.Counter()
    for k,l in single.items():
        for kk,_ in l:
            r=kk[len(k[0])+1:]; r=re.sub(rf'(^|_){k[1]}(_|$)','\\1<H>\\2',r); r=re.sub(r'_?\d+','',r); c[r]+=1
    for x,n in c.most_common(70): print(n,x)
