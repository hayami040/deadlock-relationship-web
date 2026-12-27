"""校验角色档案：字段齐不齐、引用编号存不存在、背景和视觉小说摘录是否逐字存在。用法：python3 tools/check_hero.py <code> [code...]，不带参数查全部。"""
import json,os,re,sys,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','research')
VO=json.load(open(f'{R}/data/vo_all.json')); C=json.load(open(f'{R}/data/vo_convos.json'))
EN={h['class_name'][5:]:h for h in json.load(open(f'{R}/raw/heroes_en.json')) if h.get('player_selectable')}
norm=lambda t:re.sub(r'\s+',' ',re.sub(r'<[^>]+>',' ',t or '')).replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('…','...').strip().lower()
LORE={c:norm(h['description'].get('lore')) for c,h in EN.items()}
NF={'oath':'The_Binding_of_Oathkeeper__Transcription','ivy':"Ivy's_visual_novel__Transcription",'holliday':"Holliday's_visual_novel__Transcription",'infernus':"Infernus'_visual_novel__transcription"}
NOV={k:norm(re.sub(r"'''?|\[\[|\]\]",'',open(f'{R}/raw/wiki/{v}.wiki').read())) for k,v in NF.items() if os.path.exists(f'{R}/raw/wiki/{v}.wiki')}
ORG=set(re.findall(r'(?:^|；|\n)([a-z_]+) (?=[A-Z])',open(f'{R}/../docs/glossary.md').read().split('## 势力和地点')[1]))
TYPES='family love creator mentor friend ally work pact enemy hunt kill rival use admire scorn know'.split()
STAT='member former founder leader employee student prisoner target client ally'.split()
def ev_ok(e):
    if not isinstance(e,str): return '不是字符串'
    if e.startswith('C:'):
        m=re.match(r'^C:(\w+)\|(\w+)\|(\d+)#(\d+)$',e)
        if not m: return '对话编号格式不对'
        k='|'.join(m.groups()[:3])
        if k not in C: return '没有这段对话'
        if int(m.group(4)) not in [x['i'] for x in C[k]]: return '这段对话没有这一行'
        return None
    if e.startswith('V:'): return None if e[2:] in VO else '没有这句台词'
    if e.startswith('L:'):
        c,_,q=e[2:].partition('::')
        if c not in LORE: return '没有这个英雄的背景'
        if not q: return '背景引用要带英文片段'
        return None if norm(q) in LORE[c] else '背景原文里找不到这段'
    if e.startswith('N:'):
        c,_,q=e[2:].partition('::')
        if c not in NOV: return '没有这本视觉小说'
        return None if q and norm(q) in NOV[c] else '视觉小说原文里找不到这段'
    return '编号前缀不认识'
def check(c,path=None):
    E=[]; p=path or f'{R}/heroes/{c}.json'
    try: d=json.load(open(p))
    except Exception as x: return [f'读不了：{x}'],None
    err=lambda w,m:E.append(f'{w}: {m}')
    def evs(w,l,need=True):
        if need and not l: err(w,'缺出处')
        for e in l or []:
            r=ev_ok(e)
            if r: err(w,f'{r} -> {e}')
    for f in ['identity_zh','life','deeds','motive','personality','affiliations','stances','ties','npcs','quotes','plate_ideas','wiki_conflicts','open_questions']:
        if f not in d: err(f,'缺字段')
    if d.get('code')!=c: err('code','对不上')
    if len(d.get('identity_zh',''))>30: err('identity_zh','超过 30 字')
    for f in ['life','deeds']:
        for i,x in enumerate(d.get(f,[])):
            evs(f'{f}[{i}]',x.get('ev'))
            if x.get('certainty') not in('stated','implied'): err(f'{f}[{i}]','certainty 不对')
    evs('motive',(d.get('motive') or {}).get('ev'))
    if (d.get('motive') or {}).get('certainty') not in('stated','implied'): err('motive','certainty 不对')
    if d.get('real_name'): evs('real_name',d['real_name'].get('ev'))
    for i,x in enumerate(d.get('affiliations',[])):
        evs(f'affiliations[{i}]',x.get('ev'))
        if x.get('org') not in ORG and not str(x.get('org')).startswith('new_'): err(f'affiliations[{i}]',f'势力 id 不在译名表：{x.get("org")}')
        if x.get('status') not in STAT: err(f'affiliations[{i}]',f'status 不对：{x.get("status")}')
    seen=set()
    for i,x in enumerate(d.get('stances',[])):
        w=f'stances[{x.get("to")}]'
        if x.get('to') not in EN or x.get('to')==c: err(w,'对象不是英雄 code')
        if x.get('to') in seen: err(w,'重复')
        seen.add(x.get('to'))
        if x.get('score') not in range(-3,4): err(w,'score 不对')
        if x.get('weight') not in range(1,6): err(w,'weight 不对')
        if x.get('certainty') not in('stated','implied'): err(w,'certainty 不对')
        if not x.get('zh'): err(w,'没写内容')
        evs(w,x.get('ev'))
        for e in x.get('ev') or []:
            m=re.match(r'^C:(\w+)\|(\w+)\|',e) if isinstance(e,str) else None
            if m and x['to'] not in m.groups() and c not in m.groups(): err(w,f'引用的对话和这两人都无关 -> {e}')
    need={o for k in C for o in k.split('|')[:2] if c in k.split('|')[:2]}-{c}
    miss=[o for o in need if o in EN and o not in seen]
    if miss: err('stances','有对话但没写态度：'+','.join(sorted(miss)))
    for i,x in enumerate(d.get('ties',[])):
        w=f'ties[{i}] {x.get("a")}-{x.get("b")}'
        if x.get('type') not in TYPES: err(w,f'type 不对：{x.get("type")}')
        if x.get('dir') not in('a>b','both'): err(w,'dir 只能是 a>b 或 both')
        for s in('a','b'):
            v=str(x.get(s))
            if not(v in EN or v.startswith('npc:') or v.startswith('org:')): err(w,f'{s} 写法不对：{v}')
        if x.get('weight') not in range(3,6): err(w,'ties 的 weight 要 3 到 5')
        if x.get('certainty') not in('stated','implied'): err(w,'certainty 不对')
        evs(w,x.get('ev'))
    for i,x in enumerate(d.get('npcs',[])): evs(f'npcs[{x.get("id")}]',x.get('ev'))
    for i,x in enumerate(d.get('quotes',[])):
        r=ev_ok(x.get('ev'))
        if r: err(f'quotes[{i}]',f'{r} -> {x.get("ev")}')
        if not x.get('zh'): err(f'quotes[{i}]','没有译文')
    for i,x in enumerate(d.get('plate_ideas',[])): evs(f'plate_ideas[{i}]',x.get('ev'),False)
    return E,d
if __name__=='__main__':
    cs=sys.argv[1:] or [os.path.basename(p)[:-5] for p in sorted(glob.glob(f'{R}/heroes/*.json'))]
    tot=0
    for c in cs:
        E,d=check(c); tot+=len(E)
        print(f'{c}: {len(E)} 错误'+(f'，stances {len(d.get("stances",[]))}，ties {len(d.get("ties",[]))}' if d else ''))
        for e in E[:60]: print('   -',e)
    print('合计',tot,'错误')
