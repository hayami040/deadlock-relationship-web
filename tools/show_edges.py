import json,glob,os,sys,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','research')
VO=json.load(open(f'{R}/data/vo_all.json')); C=json.load(open(f'{R}/data/vo_convos.json'))
def en(e):
    if e.startswith('V:'): return VO.get(e[2:],'?')
    if e.startswith('C:'):
        k,i=e[2:].split('#'); return next((x['sp']+': '+x['text'] for x in C[k] if x['i']==int(i)),'?')
    return e.split('::')[-1]
A=[]
for f in sorted(glob.glob(f'{R}/edges/*.json')):
    for x in json.load(open(f)): A.append((f[-8:-5],x))
if __name__=='__main__':
    tier=int(sys.argv[1]); types=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='all' else None; q=len(sys.argv)>3
    for b,x in A:
        if x['tier']!=tier or (types and x['type'] not in types): continue
        ar={'a>b':'→','b>a':'←','both':'↔'}[x['dir']]
        print(f"{b} {x['a']} {ar}{x['type']}{'/'+x['also'] if x['also'] else ''}{'?' if x['implied'] else ''}{'[支]' if x['branch'] else ''} {x['b']}|{x['title_zh']}|b={x['tag_ab']}|a={x['tag_ba']}|{x['story_zh']}")
        if q:
            for y in x['quotes']: print('      “',en(y['ev'])[:170],'” → ',y['zh'][:80])
