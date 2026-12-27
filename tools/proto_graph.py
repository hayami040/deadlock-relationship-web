import json,glob,collections,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
D={}
for f in glob.glob(f'{R}/research/heroes/*.json'): d=json.load(open(f)); D[d['code']]=d
T=collections.defaultdict(list)
for c,d in D.items():
    for t in d['ties']:
        if t['a'] in D and t['b'] in D: T[tuple(sorted((t['a'],t['b'])))].append(t)
E=[]
for (a,b),l in T.items():
    t=max(l,key=lambda t:t['weight']); E.append(dict(a=t['a'],b=t['b'],type=t['type'],dir=t['dir'],w=t['weight'],imp=t['certainty']=='implied'))
order='synth forge deadpack nano shiv orion hornet priest drifter vampirebat ghost inferno bebop lash wraith yamato viper krill ratking tengu artist punkgoat frank nurse gigawatt kelvin dynamo haze familiar astro werewolf unicorn chessmaster baba magician doorman mirage chrono viscous warden atlas bookworm necro fencer'.split()
json.dump(dict(order=order,edges=E),open(f'{R}/src/data/proto.json','w'))
print(len(order),len(set(order)),len(E))
