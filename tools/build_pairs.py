"""把每一对关系的材料拼好，分批，供逐对裁定。输出 research/pairs/<批>.txt 和 index.json"""
import json,glob,os,re,collections,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.makedirs(f'{R}/research/pairs',exist_ok=True)
M=json.load(open(f'{R}/tools/npc_map.json')); KEEP=set(M['keep']); mg=M['merge']
VO=json.load(open(f'{R}/research/data/vo_all.json')); C=json.load(open(f'{R}/research/data/vo_convos.json')); S=json.load(open(f'{R}/research/data/vo_singles.json'))
N={h['class_name'][5:]:h['name'] for h in json.load(open(f'{R}/research/raw/heroes_en.json')) if h.get('player_selectable')}
D={json.load(open(f))['code']:json.load(open(f)) for f in glob.glob(f'{R}/research/heroes/*.json')}
def nid(x):
    if x.startswith('npc:'): i=x[4:]; return 'npc:'+mg.get(i,i)
    return x
T=collections.defaultdict(list)
def add(src,t):
    a,b=nid(t['a']),nid(t['b'])
    if a==b: return
    T[tuple(sorted((a,b)))].append((src,dict(t,a=a,b=b)))
for c,d in D.items():
    for t in d['ties']: add('档案 '+c,t)
for t in json.load(open(f'{R}/research/vn.json'))['ties']: add('视觉小说'+('（仅某分支）' if t.get('branch_only') else ''),t)
ok=lambda x:x in N or (x.startswith('npc:') and x[4:] in KEEP)
HH=[k for k in T if k[0] in N and k[1] in N]; NP=[k for k in T if ok(k[0]) and ok(k[1]) and not(k[0] in N and k[1] in N)]
nm=lambda x:N.get(x,x)
def singles(a,b):
    out=[];seen=set()
    for x in S.get(f'{a}|{b}',[]):
        t=re.sub(r'\s+',' ',x['text']).strip()
        if t in seen or t.startswith('<') or len(t)<12: continue
        seen.add(t); out.append(f'    [V:{x["key"]}] {t}')
    return out
def block(k):
    a,b=k; L=[f'\n######## {a} × {b}（{nm(a)} × {nm(b)}）']
    for src,t in T[k]: L.append(f'  [{src}] {t["a"]} -{t["type"]}{"↔" if t["dir"]=="both" else "→"} {t["b"]} 权重{t["weight"]} {t["certainty"]}：{t["zh"]} ev={json.dumps(t["ev"],ensure_ascii=False)}')
    if a in N and b in N:
        for x,y in ((a,b),(b,a)):
            s=next((s for s in D.get(x,{}).get('stances',[]) if s['to']==y),None)
            L.append(f'  {x} 看 {y}：'+(f'{s["score"]:+d} 权重{s["weight"]} {s["certainty"]} {s["zh"]} ev={json.dumps(s["ev"],ensure_ascii=False)}' if s else '（档案没写）'))
        for ck in sorted(c for c in C if set(c.split('|')[:2])=={a,b}):
            L.append(f'  对话 C:{ck}'); L+= [f'    #{x["i"]:02d} {nm(x["sp"])}: {x["text"]}' for x in C[ck]]
        for x,y in ((a,b),(b,a)):
            s=singles(x,y)
            if s: L.append(f'  {x} 说到 {y}：'); L+=s
    return '\n'.join(L)
if __name__=='__main__':
    ORDER=[['synth','vampirebat','nano','forge','deadpack'],['ghost','atlas','inferno'],['orion','shiv','hornet','drifter'],['haze','warden','astro','werewolf'],['gigawatt','kelvin','dynamo','nurse'],['wraith','yamato','lash','viper','bebop'],['krill','tengu','chrono','mirage'],['necro','fencer','bookworm','punkgoat','artist'],['doorman','chessmaster','baba','ratking','magician'],['priest','frank','familiar','unicorn','viscous']]
    done=set(); idx={}
    for bi,g in enumerate(ORDER,1):
        mine=[]
        for h in g:
            for k in sorted(HH,key=lambda k:-max(t['weight'] for _,t in T[k])):
                if h in k and k not in done: done.add(k); mine.append(k)
        idx[f'h{bi:02d}']=mine
    allp=[k for v in idx.values() for k in v]; tgt=len(allp)/10
    # 均衡：把超出的强关系挪给最少的批
    for _ in range(400):
        big=max(idx,key=lambda b:len(idx[b])); small=min(idx,key=lambda b:len(idx[b]))
        if len(idx[big])-len(idx[small])<=4: break
        idx[small].append(idx[big].pop())
    nps=sorted(NP); third=(len(nps)+2)//3
    for i in range(3): idx[f'n{i+1:02d}']=nps[i*third:(i+1)*third]
    for b,ks in idx.items():
        t='\n'.join(block(k) for k in ks); open(f'{R}/research/pairs/{b}.txt','w').write(t); print(b,len(ks),'对',len(t)//1000,'k字符')
    json.dump({b:['|'.join(k) for k in ks] for b,ks in idx.items()},open(f'{R}/research/pairs/index.json','w'),ensure_ascii=False,indent=1)
    print('英雄对',len(HH),'含幕后人物',len(NP)); 
    drop=collections.Counter(x for k in T for x in k if x.startswith('npc:') and x[4:] not in KEEP); print('没上图的人物',len(drop))
