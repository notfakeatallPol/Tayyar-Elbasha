from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from subprocess import run
import wave,json,os
from fontTools.ttLib import TTFont
src=Path('originals')
out=Path('media')
for d in ('audio/music','audio/fx','audio/voice','images','fonts'): (out/d).mkdir(exist_ok=True,parents=True)
def call(*args):
 run(list(map(str,args)),check=True)
def mp3(f):
 typ=f.parent.name
 q=dict(music='96k',fx='80k',voice='64k')[typ]
 dst=out/'audio'/typ/(f.stem+'.mp3')
 if not dst.exists():
  call('ffmpeg','-loglevel','error','-threads','1','-i',f,'-map_metadata','-1','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a',q,'-write_xing','1','-id3v2_version','0',dst)
def webp(args):
 f,name,crop,q=args;dst=out/'images'/(name+'.webp')
 if not dst.exists():
  call('convert',src/(f+'.webp'),*(['-crop',crop,'+repage'] if crop else []),'-strip','-quality',q,'-define','webp:method=6','-define','webp:alpha-quality=100',dst)
def font(f):
 name='kufi' if 'Kufi' in f.name else 'arabic'
 target=out/'fonts'/(name+'.woff2')
 # Keep full shaping closure, marks, numerals, Latin fallbacks and symbols in UI.
 text=''.join(file.read_text() for file in Path('src').glob('*'))+(src/'audio/manifest.json').read_text()
 Path('chars.txt').write_text(''.join(sorted(set(text))))
 call('pyftsubset',f,'--unicodes=U+0020-007E,U+00A0-00FF,U+0600-06FF,U+2000-206F,U+20AC,U+25CC','--text-file=chars.txt','--layout-features=*','--flavor=woff2','--output-file='+str(target))
 old=TTFont(f);new=TTFont(target)
 assert not ((set(map(ord,text))&set(old.getBestCmap()))-set(new.getBestCmap()))
 assert all(t in new for t in ('GSUB','GPOS','GDEF'))
 print(name, len(old.getBestCmap()),len(new.getBestCmap()),target.stat().st_size,flush=True)
jobs=[(n,n,None,88 if n in ('night','cairo') else 87) for n in ('night','cairo','wardrobe','icebox','travel','gear','steel','flame','suit')]
for i,x in enumerate((28,720,1405)):jobs.append(('faces','face%02d'%i,'610x754+%d+4'%x,90))
for f,split in [('comic',544),('antics',548),('bonk',560)]:
 for row in (0,1):
  for col in (0,1,2):
   y=split if row else 0
   jobs.append((f,'face%02d'%(len(jobs)-9),'%dx%d+%d+%d'%([466,477,459][col],1122-split if row else split,[0,466,943][col],y),89))
with ThreadPoolExecutor(max_workers=5) as pool:
 list(pool.map(mp3,src.glob('audio/*/*.wav')))
 list(pool.map(webp,jobs))
for f in src.glob('*.ttf'): font(f)
for folder in ('audio/music','audio/voice','audio/fx','images','fonts'):
 print(folder,sum(f.stat().st_size for f in (out/folder).glob('*')))
print([(p.name,p.stat().st_size) for p in sorted((out/'images').glob('*'))])
