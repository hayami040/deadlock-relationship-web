"""通用出处校验：走遍一个 JSON 里所有 ev 列表，逐条核对。比 check_hero 多认一种 W:<wiki 文件名>::<英文原文片段>（wiki 转述，只用于海报、地标、画面这类没有语音的官方内容）。用法：python3 tools/check_ev.py <文件.json> [...]"""
import json,sys,os,re
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import check_hero as H
W={}
def wok(e):
    f,_,q=e[2:].partition('::')
    p=f'{H.R}/raw/wiki/{f}.wiki'
    if not os.path.exists(p): return '没有这个 wiki 文件'
    if f not in W: W[f]=H.norm(re.sub(r"'''?|\[\[|\]\]",'',open(p).read()))
    return None if q and H.norm(q) in W[f] else 'wiki 原文里找不到这段'
def walk(x,path,out):
    if isinstance(x,dict):
        for k,v in x.items():
            if k=='ev':
                for e in ([v] if isinstance(v,str) else v or []):
                    out[0]+=1; r=wok(e) if isinstance(e,str) and e.startswith('W:') else H.ev_ok(e)
                    if r: out[1].append(f'{path}: {r} -> {e}')
            else: walk(v,f'{path}.{k}',out)
    elif isinstance(x,list):
        for i,v in enumerate(x):
            n=v.get('id') or v.get('to') or v.get('zh','')[:12] if isinstance(v,dict) else ''
            walk(v,f'{path}[{i}{":"+str(n) if n else ""}]',out)
if __name__=='__main__':
    bad=0
    for f in sys.argv[1:]:
        out=[0,[]]; walk(json.load(open(f)),os.path.basename(f),out); bad+=len(out[1])
        print(f'{f}: 出处 {out[0]} 条，错误 {len(out[1])}'); [print('   -',e) for e in out[1][:80]]
    print('合计',bad,'错误')
