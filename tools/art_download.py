"""按 research/art_manifest.json 下载到 references/。已下好且字节数一致的跳过。用 python3 -I 跑。"""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
M = json.load(open('research/art_manifest.json'))
def get(m):
    dest = os.path.join('references', m['dest'])
    if os.path.exists(dest) and os.path.getsize(dest) == m['bytes']: return None
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for _ in range(3):
        r = subprocess.run(['curl','-fsS','--globoff','-m','50','--retry','3','--retry-all-errors','-o',dest,'--',m['url']], capture_output=True, text=True)
        if r.returncode == 0: break
    ok = os.path.exists(dest) and os.path.getsize(dest) > 0
    if not ok: return (m['dest'], m['url'], r.stderr.strip()[-200:])
    if os.path.getsize(dest) != m['bytes']: return (m['dest'], 'size', os.path.getsize(dest), m['bytes'])
done = 0
with ThreadPoolExecutor(16) as ex:
    bad = [x for x in ex.map(get, M) if x]
print('items', len(M), 'problems', len(bad))
for b in bad: print(b)
