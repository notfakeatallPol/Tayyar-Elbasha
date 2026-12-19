from pathlib import Path
import hashlib,json
p=Path('dist')
a={f.relative_to(p).as_posix():hashlib.sha256(f.read_bytes()).hexdigest() for f in p.rglob('*') if f.is_file()}
b=json.loads(Path('release-hashes.json').read_text())
diff=[n for n in set(a)|set(b) if a.get(n)!=b.get(n)]
if diff:raise SystemExit('Differences from 2.2: '+str(diff[:10]))
print('Verified',len(a),'files against 2.2 web release')
