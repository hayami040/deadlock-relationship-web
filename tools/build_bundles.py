"""给每个英雄生成一份证据包 research/bundles/<code>.txt。行首方括号里就是引用编号：
   C:a|b|NN#ii 对话行，V:<key> 单句，L:<code> 官方背景故事。"""
import re,json,os,collections
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','research')
VO=json.load(open(f'{R}/data/vo_all.json')); C=json.load(open(f'{R}/data/vo_convos.json')); S=json.load(open(f'{R}/data/vo_singles.json'))
en={h['class_name'][5:]:h for h in json.load(open(f'{R}/raw/heroes_en.json')) if h.get('player_selectable')}
zh={h['class_name'][5:]:h for h in json.load(open(f'{R}/raw/heroes_zh.json')) if h.get('player_selectable')}
N={c:en[c]['name'] for c in en}
ALIAS={'orion':['Talon','Wesley'],'yamato':['Kaori'],'synth':['Arin'],'ghost':['Geist','Jeanne'],'necro':['Graves','Darcy'],'werewolf':['Silver','Lila','Lyla'],'magician':['Sinclair','Henry'],
 'krill':['Krill','Mo '],'doorman':['Doorman','Door man'],'deadpack':['Danny','Daniel'],'nurse':['Harrow'],'lash':['Lash','Jacob'],'forge':['McGinnis','Maggie','Magnolia'],'bookworm':['Paige'],'hornet':['Vindicta'],'priest':['Venator'],
 'frank':['Victor'],'ratking':['Rat King','Rat-King'],'vampirebat':['Mina'],'viper':['Vyper'],'synth_':['Pocket'],'chrono':['Paradox'],'chessmaster':['Solomon'],'gigawatt':['Seven'],'tengu':['Ivy'],'nano':['Calico'],'astro':['Holliday'],'inferno':['Infernus'],'artist':['Violet'],'unicorn':['Celeste'],'fencer':['Apollo'],'familiar':['Rem'],'punkgoat':['Billy'],'magician_':['Savannah']}
def al(c):
    a=set([N[c]]+ALIAS.get(c,[])+ALIAS.get(c+'_',[])); return [x for x in a if x]
GEN_PING=re.compile(r'(missing|dead|attack|take out|careful|see |here|there|heal|low|almost|with you|coming|ready|need help|thank|well played|nice|good|gank|push|defend|check|stun|ult|behind|down|up |above|below|roof|killed|coming|headed|wait|help)',re.I)
def clean(t): return re.sub(r'\s+',' ',re.sub(r'<br\s*/?>',' / ',t or '')).strip()
out={}
for c in en:
    L=[]; used=set(); w=L.append
    w(f'##### 证据包：{N[c]}（{zh[c]["name"]}），代码 {c} #####')
    w('\n=== 1 官方背景故事 ==='); w(f'[L:{c}] EN: '+clean(en[c]['description'].get('lore'))); w('官方简中: '+clean(zh[c]['description'].get('lore'))); w('定位: '+clean(zh[c]['description'].get('role')))
    w('\n=== 2 和其他英雄的对话（开局滑索上） ===')
    by=collections.defaultdict(list)
    for k,l in C.items():
        a,b,n=k.split('|')
        if c in (a,b): by[b if a==c else a].append((k,l))
    for o in sorted(by,key=lambda o:N.get(o,o)):
        w(f'\n-- 与 {N.get(o,o)}（{o}）')
        for k,l in sorted(by[o]):
            w(f'  C:{k}')
            for x in l: w(f'    #{x["i"]:02d} {N.get(x["sp"],x["sp"])}: {clean(x["text"])}'); used.add(x['key'])
    w('\n=== 3 本人说到其他英雄的台词（击杀、队友、技能互动） ===')
    outg=[(k.split('|')[1],l) for k,l in S.items() if k.split('|')[0]==c]
    for o,l in sorted(outg,key=lambda x:N.get(x[0],x[0])):
        w(f'-- 对 {N.get(o,o)}（{o}）'); seen=set()
        for x in l:
            t=clean(x['text']); used.add(x['key'])
            if t in seen or t.startswith('<') : continue
            seen.add(t); w(f'  [V:{x["key"]}] {t}')
    sp_ping=[(k,v) for k,v in VO.items() if k.startswith(c+'_') and k.endswith('_ping_2d') and not GEN_PING.search(v) and len(v)>14]
    w('\n=== 4 其他英雄说到本人的台词 ===')
    inc=[(k.split('|')[0],l) for k,l in S.items() if k.split('|')[1]==c and k.split('|')[0] in N]
    for o,l in sorted(inc,key=lambda x:N.get(x[0],x[0])):
        w(f'-- {N.get(o,o)}（{o}）'); seen=set()
        for x in l:
            t=clean(x['text'])
            if t in seen or t.startswith('<'): continue
            seen.add(t); w(f'  [V:{x["key"]}] {t}')
    w('\n=== 5 守护神使者（patron_male=隐王使者，patron_female=源祖使者）、古玩商（shopkeeper）、骨灰瓮（spirit）对本人说的话 ===')
    seen=set()
    for k,v in VO.items():
        if k.split('_')[0] in ('patron','shopkeeper','spirit','newscaster') and re.search(rf'(^|_){c}(_|$)',k):
            t=clean(v)
            if t in seen: continue
            seen.add(t); w(f'  [V:{k}] {t}')
    w('\n=== 6 本人不针对特定英雄的台词（选人、换人、开局、技能、胜负等） ===')
    seen=set()
    for k,v in VO.items():
        if not k.startswith(c+'_') or k in used or k.endswith('_ping_2d') or 'convo' in k: continue
        t=clean(v)
        if t in seen or t.startswith('<') or len(t)<9: continue
        seen.add(t); w(f'  [V:{k}] {t}')
    if sp_ping:
        w('\n=== 7 本人的特殊标点台词 ===')
        for k,v in sp_ping: w(f'  [V:{k}] {clean(v)}')
    w('\n=== 8 别人之间的对话里提到本人 ===')
    pat=re.compile(r'\b('+'|'.join(map(re.escape,al(c)))+r')\b')
    for k,l in C.items():
        a,b,n=k.split('|')
        if c in (a,b): continue
        hit=[x for x in l if pat.search(x['text'])]
        if hit:
            w(f'  C:{k}')
            for x in l: w(f'    #{x["i"]:02d} {N.get(x["sp"],x["sp"])}: {clean(x["text"])}')
    for k,v in VO.items():
        if k.endswith('_ping_2d') or 'convo' in k or k.startswith(c+'_') or re.search(rf'(^|_){c}(_|$)',k): continue
        if pat.search(v): w(f'  [V:{k}] {clean(v)}')
    out[c]='\n'.join(L)
os.makedirs(f'{R}/bundles',exist_ok=True)
for c,t in out.items(): open(f'{R}/bundles/{c}.txt','w').write(t)
for c,t in sorted(out.items(),key=lambda x:-len(x[1])): print(c,N[c],len(t)//1000,'k字符',t.count('\n'),'行')
