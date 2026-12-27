"""把 research/ 里的调研合成页面用的数据。
核心（打进 app.js）：src/data/graph.json
按需加载（<script> 注入，file:// 也能用）：site/data/p_<id>.js（档案）、c_<code>.js（对话）、world.js
用法：python3 tools/build_data.py"""
import json,glob,os,re,collections,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.chdir(R)
J=lambda p:json.load(open(p,encoding='utf-8'))
VO=J('research/data/vo_all.json'); CV=J('research/data/vo_convos.json'); NAMES=J('src/data/names.json'); NPC=J('src/data/npc_names.json'); MP=J('tools/npc_map.json')['merge']; LAY=J('src/data/layout.json')
OLD={'viper|paradox':'chrono|viper'}
SP={'patron_male':'隐王的使者','patron_female':'源祖的使者','newscaster':'报童','shopkeeper':'奇物商人','idol':'灵瓮','announcer':'使者','guide':'讲解员'}
# ── 对话译文 ──
ZH={}
for f in sorted(glob.glob('research/convos_zh/t*.json')):
    b={x['key']:x for x in J(f.replace('convos_zh','convo_batches'))}
    for k,v in J(f).items():
        if k not in b: continue
        a,p,n=k.rsplit('|',1)[0],None,k.rsplit('|',1)[1]; k2=OLD.get(a,a)+'|'+n
        for l,z in zip(b[k]['lines'],v): ZH[(k2,l['i'])]=z
AUD={re.sub(r'\.mp3$','',x[0]).lower():re.sub(r'\.mp3$','',x[0]) for x in J('research/raw/wiki_files.json') if x[0].endswith('.mp3')}
def audio(key): # 台词编号 → deadlock.wiki 上的录音文件名（不带 .mp3）
    for b in (re.sub(r'_hero_.*$','',key),re.sub(r'_(hero|idol|announcer|newscaster|shopkeeper|ability|ping|ult|seasonal)(_.*)?$','',key),re.sub(r'_(ability|ping|hero|ult)_\dd$','',key),key):
        if b.lower() in AUD: return AUD[b.lower()]
    return ''
LINE={(k,x['i']):x for k,v in CV.items() for x in v}; KEYZH={x['key']:ZH.get((k,x['i'])) for k,v in CV.items() for x in v}
def nm(c): return (NAMES.get(c) or NPC.get('npc:'+c) or NPC.get(c) or {}).get('zh') or SP.get(c) or c
def who_v(key):
    for p in sorted(NAMES,key=len,reverse=True):
        if key.startswith(p+'_'): return p
    for p in SP:
        if key.startswith(p): return p
    return ''
LORE={h['class_name'][5:]:h['description'].get('lore','') for h in J('research/raw/heroes_en.json') if h.get('player_selectable')}
NOV={'oath':'视觉小说《守誓者之缚》','ivy':'青藤的视觉小说','holliday':'哈雷黛的视觉小说','infernus':'炽焱的视觉小说'}
def ev(e):
    """出处编号 → {s:说话人, en:原文, src:来源}"""
    if e.startswith('C:'):
        k,i=e[2:].split('#'); a=k.rsplit('|',1); k=OLD.get(a[0],a[0])+'|'+a[1]; x=LINE.get((k,int(i)))
        return x and {'s':x['sp'],'en':x['text'].strip(),'c':k,'i':int(i),'au':audio(x['key'])}
    if e.startswith('V:'): t=VO.get(e[2:]); return t and {'s':who_v(e[2:]),'en':t.strip(),'au':audio(e[2:])}
    if e.startswith('L:'): c,q=e[2:].split('::',1); return {'src':f'{nm(c)}的官方背景故事','en':q}
    if e.startswith('N:'): c,q=e[2:].split('::',1); return {'src':NOV.get(c,c),'en':q}
    if e.startswith('W:'): c,q=e[2:].split('::',1); return {'src':'deadlock.wiki '+c.replace('_',' '),'en':q}
    return {'src':'官方更新页'}
def srcs(l): # 一组出处压成短标签
    o=[]
    for e in l or []:
        x=ev(e)
        if not x: continue
        if x.get('c'): a,b,n=x['c'].split('|'); t=f'{nm(a)}和{nm(b)}的对话'
        elif x.get('src'): t=x['src']
        else: t=f'{nm(x["s"])}的语音' if x.get('s') else '语音'
        if t not in o: o.append(t)
    return o
def clean(s): # 去掉给我们自己核对用的编号
    s=re.sub(r'[（(\[【][^（(\[【）)\]】]*(?:[CVLNW]:|_\d\d|S:)[^）)\]】]*[）)\]】]','',s); s=re.sub(r'(?:[CVLNW]:)[\w|:#.\-]+(?:、?#\d+)*','',s); s=re.sub(r'，?标 ?implied','',s).replace('implied','推断').replace('stated','明说'); s=re.sub(r'\s+([，。；、])',r'\1',s); s=re.sub(r'[ \u3000]{2,}',' ',s); return re.sub(r'([，、；])([。；])',r'\2',s).strip()
bad=[]; LOWQ=[]; AN=[0,0,0,0]
FIXQ=J('research/quote_fixes.json') if os.path.exists('research/quote_fixes.json') else {}
def quotes(q,where=''):
    o=[]
    for x in q or []:
        e=x.get('ev'); e=e[0] if isinstance(e,list) else e; r=ev(e) if e else None
        if not r: bad.append((where,e)); continue
        z=FIXQ.get(e) or (r.get('c') and ZH.get((r['c'],r['i']))) or x['zh']; d={'zh':z.strip(),'en':r['en']}; LOWQ.append((e,z,r['en']))
        
        if r.get('s'): d['s']=r['s']; d['n']=nm(r['s'])
        if r.get('au'): d['au']=r['au']; AN[0]+=1
        elif e[:2] in ('C:','V:'): AN[1]+=1
        if r.get('src'): d['src']=r['src']
        o.append(d)
    return o
# ── 关系 ──
E=[]
for f in sorted(glob.glob('research/edges/[hn]*.json')): d=J(f); E+=d['edges'] if isinstance(d,dict) else d
nodes=set(LAY['nodes']); core=[]; ed={}
def fix(c): return MP.get(c.replace('npc:',''),c.replace('npc:','')) and ('npc:'+MP.get(c[4:],c[4:]) if c.startswith('npc:') else c)
for e in E:
    a,b=fix(e['a']),fix(e['b'])
    if a not in nodes or b not in nodes: continue
    lv=lambda v:v and [v.get('score'),v.get('zh')]
    core.append({'id':e['id'],'a':a,'b':b,'t':e['tier'],'k':e['type'],'d':{'both':0,'a>b':1,'b>a':-1}[e['dir']],'im':1 if e.get('implied') else 0,'al':e.get('also') or None,'ti':e['title_zh'],'ta':e.get('tag_ab') or '','tb':e.get('tag_ba') or '','st':e['story_zh'],'va':lv(e.get('view_ab')),'vb':lv(e.get('view_ba')),'q':quotes(e.get('quotes'),e['id']),'br':e.get('branch')})
core.sort(key=lambda e:(e['t'],e['id']))
# ── 人物 ──
PL=J('research/places.json'); SV=J('research/sidevoices.json'); ORG={o['id']:o for f in ['orgs_a','orgs_b'] for o in (lambda d:d if isinstance(d,list) else d['orgs'])(J(f'research/{f}.json'))}
npcs=J('research/npcs.json') if os.path.exists('research/npcs.json') else {}
def items(l): return [{'zh':x['zh'],'im':1 if x.get('certainty')=='implied' else 0,'src':srcs(x.get('ev'))} for x in l or []]
def nid(w): # 势力成员 id 归一
    if w in NAMES: return w
    w=w.replace('npc:',''); return 'npc:'+MP.get(w,w)
people={}
os.makedirs('site/data',exist_ok=True)
CJK='\u3000-\u303f\u4e00-\u9fff\uff00-\uffef“”‘’…—'
UNIT='分钟|小时|英寸|英里|英尺|公里|秒|倍|个|次|级|音|帧|点|把|种|段|发|格|孔|人|只|名|页|年|岁|天|道|条|位|层|万|亿|块|张|本|周|美元|场|件|枪|刀|步|家|封|代'
def nz(x,k=''): # 中文里不手打中英文空格；数字和量词之间用窄的不换行空格
    if isinstance(x,dict): return {a:(b if a in('en','lore','au','src_') else nz(b,a)) for a,b in x.items()}
    if isinstance(x,list): return [nz(b,k) for b in x]
    if isinstance(x,str) and re.search('[\u4e00-\u9fff]',x):
        x=re.sub(f'(?<=[{CJK}]) +(?=[A-Za-z0-9])|(?<=[A-Za-z0-9.!?%]) +(?=[{CJK}])','',x); x=re.sub(f'(\\d)[ \u00a0]*(?={UNIT})','\\1\u202f',x)
    return x
MADE=set()
def put(name,o): MADE.add(name); o=nz(o); open(f'site/data/{name}.js','w',encoding='utf-8').write('window.__D('+json.dumps(name)+','+json.dumps(o,ensure_ascii=False,separators=(',',':'))+')')
orgs={}
for i,o in ORG.items():
    mem=[]; seen=set()
    for m in o.get('members') or []:
        w=nid(m['who'])
        if w in seen or w not in nodes: continue
        seen.add(w); mem.append([w,m['status'],m.get('role_zh') or ''])
    orgs[i]={'zh':re.sub(r'（.*?）','',o['zh']),'en':o['en'],'what':o['what_zh'],'wants':o.get('wants_zh') or '','m':mem}
aff=collections.defaultdict(list)
for i,o in orgs.items():
    for w,s,r in o['m']: aff[w].append([i,s,r])
ZHL={}
try:
    for h in J('research/raw/heroes_zh.json'):
        if h.get('player_selectable'): ZHL[h['class_name'][5:]]=re.sub(r'<[^>]+>','',h['description'].get('lore') or '')
except Exception as x: print('官方中文背景没读到',x)
for c in NAMES:
    d=J(f'research/heroes/{c}.json'); pl=(PL['heroes'].get(c) or {})
    people[c]={'id':d['identity_zh'],'mo':d['motive']['zh'],'orgs':[x[0] for x in aff[c]]}
    side=SV.get(c) or {}
    put('p_'+c,{'id':d['identity_zh'],'real':(d.get('real_name') or {}).get('zh') or (d.get('real_name') or {}).get('en'),'life':items(d['life']),'deeds':items(d['deeds']),'motive':{'zh':d['motive']['zh'],'im':d['motive']['certainty']=='implied','src':srcs(d['motive'].get('ev'))},'pers':(d.get('personality') or {}).get('zh'),'aff':[[x['org'],x['status'],x.get('role_zh') or ''] for x in d.get('affiliations') or [] if x['org'] in orgs],'views':[{'to':s['to'],'sc':s['score'],'w':s['weight'],'zh':s['zh'],'im':s.get('certainty')=='implied'} for s in sorted(d['stances'],key=lambda s:-s['weight'])],'q':quotes(d['quotes'],c),'side':{k:quotes(v,c+k) for k,v in side.items() if v},'home':pl.get('home_zh'),'homeOk':pl.get('certainty'),'homeNote':pl.get('note'),'open':[clean(x if isinstance(x,str) else x.get('zh','')) for x in d.get('open_questions') or []],'lore':[LORE.get(c,'').replace('<br>','\n'),ZHL.get(c,'')]})
for k in NPC:
    if k not in nodes: continue
    n=npcs.get(k) or {}; i=k[4:]; seen=[]
    for f in sorted(glob.glob('research/heroes/*.json')):
        d=J(f)
        for x in d.get('npcs') or []:
            if MP.get(x['id'],x['id'])==i: seen.append({'by':d['code'],'zh':x['who_zh']})
    pl=(PL['npcs'].get(i) or PL['npcs'].get(k) or {})
    people[k]={'id':n.get('identity_zh') or '','mo':n.get('why_zh') or '','stat':n.get('status_zh') or '','orgs':[x[0] for x in aff[k]]}
    put('p_'+k.replace('npc:','n_'),{'id':n.get('identity_zh') or '','stat':n.get('status_zh') or '','life':items(n.get('bio')),'why':n.get('why_zh'),'aff':[[o,s,r] for o,s,r in aff[k]],'q':quotes(n.get('quotes'),k),'seen':seen,'home':pl.get('home_zh'),'homeOk':pl.get('certainty'),'open':[clean(x if isinstance(x,str) else x.get('zh','')) for x in n.get('open') or []]})
W=J('research/world.json')
for p in W['patrons']:
    k='npc:'+p['id']; people[k]={'id':p.get('base_zh','')[:0] or ('守护神，下城这一侧' if p['id']=='hidden_king' else '守护神，上城这一侧'),'mo':'想趁异度涡旋降临人间','stat':'','orgs':[]}
    put('p_n_'+p['id'],{'id':people[k]['id'],'patron':{x:p[x] for x in p if x.endswith('_zh') or x=='followers'},'say':[{'by':o['who'],'zh':o['zh']} for o in p.get('others_say') or []],'life':[],'q':quotes(p.get('quotes') or p.get('lines') or [],k),'aff':[],'open':[]})
# ── 对话 ──
pairs=collections.defaultdict(dict); cnt=collections.Counter()
for k,v in CV.items():
    a,b,n=k.split('|'); a,b=sorted((a,b)); L=[]; idx=[x['i'] for x in v] # 解包里两个名字的先后不固定，页面一律按字母序查
    assert all(x['sp'] in (a,b) for x in v),k
    for x in sorted(v,key=lambda x:x['i']):
        r=[x['i'],0 if x['sp']==a else 1,x['text'].strip(),ZH.get((k,x['i']),'')]; f=audio(x['key']); g=f"{x['sp'].capitalize()}_match_start_{a}_{b}_convo{n}_{x['i']:02d}"
        if f!=g: r.append(f)
        L.append(r); AN[2 if f else 3]+=1
    miss=sorted(set(range(1,max(idx)+1))-set(idx)); one=len({x['sp'] for x in v})<2
    pairs[a].setdefault(b,[]).append({'n':n,'l':L,**({'miss':miss} if miss else {}),**({'one':1} if one else {})}); cnt[a+'|'+b]+=1
for a,o in pairs.items(): put('c_'+a,o)
nozh=sum(1 for k,v in CV.items() for x in v if not ZH.get((k,x['i'])))
W['open_questions']=[clean(x if isinstance(x,str) else x.get('zh','')) for x in W['open_questions']]
put('world',{k:W[k] for k in W if k!='patrons'}|{'patrons':[{x:p[x] for x in p if x!='ev'} for p in W['patrons']]})
graph={'people':people,'names':{**{k:[v['zh'],v['en']] for k,v in NAMES.items()},**{k:[v['zh'],v.get('en') or ''] for k,v in NPC.items() if k in nodes},'npc:hidden_king':['隐王','The Hidden King'],'npc:archmother':['源祖','The Archmother']},'orgs':orgs,'edges':core,'convo':dict(cnt)}
graph=nz(graph)
json.dump(graph,open('src/data/graph.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
if os.path.exists('research/stories.json'):
    ST=J('research/stories.json'); keep=[]
    for s in ST:
        o={k:s[k] for k in ('id','title_zh','hook_zh','cast')}; o['steps']=[]
        for x in s['steps']:
            q=x.get('quote'); st={'zh':x['zh'],'focus':x['focus'],'edges':x['edges']}
            if q: r=quotes([q],'故事 '+s['id']); st['q']=r[0] if r else None
            o['steps'].append(st)
        keep.append(o)
    keep=nz(keep)
    json.dump(keep,open('src/data/stories.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
old=[f for f in glob.glob('site/data/*.js') if os.path.basename(f)[:-3] not in MADE]
if old: print('上次留下的旧文件，请用 trash 清掉：',' '.join(old))
print('录音：引文有',AN[0],'缺',AN[1],'| 对话行有',AN[2],'缺',AN[3])
print('人物',len(people),'关系',len(core),collections.Counter(e['t'] for e in core),'势力',len(orgs),'| 核心',os.path.getsize('src/data/graph.json')//1024,'KB | 按需',sum(os.path.getsize(f) for f in glob.glob('site/data/*.js'))//1024,'KB | 没有译文的对话行',nozh,'| 引文找不到原句',len(bad),bad[:6])
