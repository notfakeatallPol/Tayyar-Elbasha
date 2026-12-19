from pathlib import Path
from subprocess import run
from concurrent.futures import ThreadPoolExecutor
Path('tmp').mkdir(exist_ok=True)
out=Path('media/images')
def go(*a):run(list(map(str,a)),check=True)
def build(name):
 if name.startswith('face'):
  go('convert',out/(name+'.webp'),'-filter','Lanczos','-resize','192x232!', 'tmp/'+name+'.png')
 else:
  go('convert','originals/'+name+'.webp','-filter','Lanczos','-resize','50%','-quality','86','-define','webp:method=6',out/(name+'-small.webp'))
names=['face%02d'%n for n in range(1,21)]
with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(build,names+['gear','travel','steel','flame']))
go('montage',*['tmp/'+n+'.png' for n in names],'-background','none','-geometry','+0+0','-tile','5x4','tmp/reactions.png')
go('convert','tmp/reactions.png','-quality','86','-define','webp:method=6',out/'reactions.webp')
