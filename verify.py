import re,json,wave,zipfile,hashlib,subprocess,io
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from fontTools.ttLib import TTFont
src=Path('originals')
p=Path('dist')
stats=json.loads(Path('report.json').read_text())
files={a.relative_to(p).as_posix():a.stat().st_size for a in p.rglob('*') if a.is_file()}
assert all(files.values()) and len(files)==stats['files']
text=' '.join((p/f).read_text() for f in files if Path(f).suffix in {'.js','.css','.html'} and f!='sw.js')
assert not re.search(r'base64,|[A-Za-z0-9+/]{1000}|\.ttf|\.wav|const samples=',text)
for f in files:
 if f.startswith('assets/'):
  assert hashlib.sha256((p/f).read_bytes()).hexdigest()[:14]==f.split('.')[-2]
  assert f in (p/'sw.js').read_text()
  if not f.endswith('.txt'):assert Path(f).name in text,f
for name in re.findall(r'assets/[^"\' ]+?\.(?:js|css|woff2|mp3|webp)',text):assert name in files, name
for f in p.rglob('*.js'):subprocess.run(['node','--check',f],check=True)
for f in p.rglob('*.woff2'):
 font=TTFont(f)
 assert font.flavor=='woff2' and 'GSUB' in font and 'GPOS' in font
def audio(a):
 f=src/'audio'/a.parent.name/(a.stem.split('.')[0]+'.wav')
 with wave.open(str(f)) as w:n=w.getnframes()
 result=subprocess.check_output(['ffmpeg','-v','error','-i',a,'-f','s16le','-ac','1','-ar','24000','-'])
 if len(result)!=2*n: print(a.name,len(result)/2-n,flush=True)
 assert 0<=len(result)/2-n<=24 and any(result),(a,n,len(result)/2)
 return n
tracks=list(p.rglob('*.mp3'))
assert len(tracks)==119
with ThreadPoolExecutor(5) as pool:print('Valid MP3 audio validated with under 1 ms padding:',sum(pool.map(audio,tracks))/24000,'seconds',len(tracks),'clips')
for f in p.rglob('*.webp'):
 subprocess.run(['convert',f,'null:'],check=True)
print('Images decoded:',len(list(p.rglob('*.webp'))))
print('All assets present, versioned, all scripts valid, fonts shaped, no embedded Base64.')
