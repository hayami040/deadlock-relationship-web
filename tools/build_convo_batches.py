import json,os,collections,glob
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','research')
C=json.load(open(f'{R}/data/vo_convos.json')); H={h['class_name'][5:]:h['name'] for h in json.load(open(f'{R}/raw/heroes_en.json')) if h.get('player_selectable')}
G=[['ghost','atlas','inferno'],['bebop','lash','wraith'],['haze','warden','astro'],['gigawatt','kelvin','dynamo'],['orion','shiv','hornet'],['krill','tengu','chrono'],['mirage','viscous','viper'],['yamato','priest','drifter'],['synth','vampirebat','nano','forge'],['necro','fencer','bookworm'],['doorman','punkgoat','frank'],['unicorn','werewolf','familiar'],['ratking','chessmaster','baba'],['artist','nurse','deadpack','magician']]
n=14; tot=sum(len(l) for l in C.values()); own={h:i for i,g in enumerate(G) for h in g}; B=[[] for _ in range(n)]; sz=[0]*n
for k in sorted(C):
    a,b,_=k.split('|'); c=[own[x] for x in (a,b) if x in own]; i=min(c,key=lambda i:sz[i]); B[i].append(k); sz[i]+=len(C[k])
for i,ks in enumerate(B,1): json.dump([{'key':k,'lines':[{'i':x['i'],'sp':H.get(x['sp'],x['sp']),'en':x['text']} for x in C[k]]} for k in ks],open(f'{R}/convo_batches/t{i:02d}.json','w'),ensure_ascii=False,indent=0)
print(tot,sz)
# 说话人小传，给译者把握口气
P={}
for f in glob.glob(f'{R}/heroes/*.json'):
    d=json.load(open(f)); P[H[d['code']]]={'zh':d['identity_zh'],'性格':d['personality']['zh']}
json.dump(P,open(f'{R}/convo_batches/_voices.json','w'),ensure_ascii=False,indent=1)
