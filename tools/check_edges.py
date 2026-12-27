"""校验裁定结果。用法：python3 tools/check_edges.py h01 [n02 ...]，不带参数查全部。"""
import json,os,sys,glob,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import check_hero as H
R=H.R; IDX=json.load(open(f'{R}/pairs/index.json'))
TY='family love creator mentor friend admire work pact know use enemy hunt kill rival'.split()
def ln(s): return len(re.sub(r'\s','',s or ''))
def check(b):
    E=[]; 
    try: A=json.load(open(f'{R}/edges/{b}.json'))
    except Exception as x: return [f'读不了：{x}'],[]
    ids=[x.get('id') for x in A]; need=set(IDX[b])
    if len(ids)!=len(set(ids)): E.append('有重复的 id')
    for m in sorted(need-set(ids)): E.append(f'缺：{m}')
    for m in sorted(set(ids)-need): E.append(f'多出来：{m}')
    for x in A:
        w=x.get('id'); e=lambda m:E.append(f'{w}: {m}')
        if f'{x.get("a")}|{x.get("b")}'!=w: e('a、b 和 id 对不上')
        if x.get('tier') not in(1,2,3): e('tier 不对')
        if x.get('type') not in TY: e(f'type 不对 {x.get("type")}')
        if x.get('also') is not None and x.get('also') not in TY: e('also 不对')
        if x.get('dir') not in('a>b','b>a','both'): e('dir 不对')
        if not isinstance(x.get('implied'),bool): e('implied 要写 true 或 false')
        for f,n in (('title_zh',8),('tag_ab',6),('tag_ba',6)):
            v=x.get(f)
            if not v: e(f'缺 {f}')
            elif ln(v)>n: e(f'{f} 超过 {n} 字：{v}')
            elif '·' in v: e(f'{f} 有“·”')
        s=ln(x.get('story_zh'))
        if s<16 or s>125: e(f'story_zh 长度 {s}')
        for f in('view_ab','view_ba'):
            v=x.get(f,0)
            if v is None: continue
            if not isinstance(v,dict) or v.get('score') not in range(-3,4) or not v.get('zh'): e(f'{f} 不对'); continue
            if ln(v['zh'])>46: e(f'{f} 太长 {ln(v["zh"])}')
        q=x.get('quotes') or []
        if x.get('tier') in(1,2) and not 1<=len(q)<=3: e('quotes 要 1 到 3 句')
        for y in q:
            r=H.ev_ok(y.get('ev'))
            if r: e(f'{r} -> {y.get("ev")}')
            if not y.get('zh'): e('引文没有译文')
        if re.search(r'交织|宿命|谱写|亦敌亦友|错综',json.dumps(x,ensure_ascii=False)): e('用了禁用词')
    return E,A
if __name__=='__main__':
    bs=sys.argv[1:] or list(IDX); tot=0
    for b in bs:
        E,A=check(b); tot+=len(E); print(f'{b}: {len(A)} 条，{len(E)} 错误'); [print('   -',e) for e in E[:50]]
    print('合计',tot,'错误')
