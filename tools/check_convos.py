"""校验对话译文：组数、行数对齐，不留英文残句。用法：python3 tools/check_convos.py t01"""
import json,os,sys,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','research'); tot=0
for b in sys.argv[1:]:
    S={x['key']:x['lines'] for x in json.load(open(f'{R}/convo_batches/{b}.json'))}; E=[]
    try: T=json.load(open(f'{R}/convos_zh/{b}.json'))
    except Exception as x: print(b,'读不了',x); tot+=1; continue
    for k in S:
        if k not in T: E.append(f'缺 {k}'); continue
        if len(T[k])!=len(S[k]): E.append(f'{k} 行数不对 {len(T[k])}/{len(S[k])}'); continue
        for l,z in zip(S[k],T[k]):
            if not z or not z.strip(): E.append(f'{k}#{l["i"]} 空')
            elif not re.search(r'[\u4e00-\u9fff]',z) and len(l['en'])>12: E.append(f'{k}#{l["i"]} 没译：{z}')
            elif re.search(r'(?<![\u4e00-\u9fff])·|·(?![\u4e00-\u9fff])',z): E.append(f'{k}#{l["i"]} “·”只能用在人名里')
    for k in T:
        if k not in S: E.append(f'多出 {k}')
    tot+=len(E); print(b,len(T),'组',len(E),'错误'); [print('  -',e) for e in E[:40]]
print('合计',tot,'错误')
