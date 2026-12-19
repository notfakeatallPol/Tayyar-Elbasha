from pathlib import Path
import hashlib,shutil,subprocess as sp,re,json,wave,zipfile,os,gzip
source=Path('originals')
Path('tmp').mkdir(exist_ok=True)
target=Path('dist')
if target.exists():shutil.rmtree(target)
target.mkdir()
def pack(obj):
 return json.dumps(obj,ensure_ascii=False,separators=(',',':'))
def hashof(data):return hashlib.sha256(data).hexdigest()[:14]
def add(path,data):
 p=Path(path)
 if isinstance(data,str):data=data.encode()
 dest=Path('assets')/p.parent/(p.stem+'.'+hashof(data)+p.suffix)
 (target/dest.parent).mkdir(exist_ok=True,parents=True)
 (target/dest).write_bytes(data)
 return dest.as_posix()
def compile(data,ext='js',names=True):
 args=['node','minify.cjs',ext]
 return sp.run(args,input=data.encode(),stdout=sp.PIPE,check=True).stdout.decode().strip()
media={f.stem:add(f.relative_to('media'),f.read_bytes()) for f in Path('media').rglob('*.*')}
add('fonts/LICENSE.txt',(source/'font-license.txt').read_bytes())
def bytesize(file):return (target/file).stat().st_size
manifest=json.loads((source/'audio/manifest.json').read_text())
clips=manifest['clips']
for k,item in clips.items():
 with wave.open(str(source/'audio'/item['group']/(k+'.wav'))) as w:item['size']=w.getnframes()
 item['url']=media[k]
docs='const bashaSources='+pack(manifest['sources'])+',clips='+pack(clips)+';'
js='\n'.join([Path('src/art.js').read_text(),docs]+[Path('src',n+'.js').read_text() for n in ['sound','scenes','motion','game']])
Path('tmp/full.js').write_text(js)
js='GameBoot.start(()=>{\n'+js+'\n});'
game=add('js/game.js',compile(js))
css=Path('src/style.css').read_text().replace('@KUFIFONT@','../fonts/'+Path(media['kufi']).name).replace('@ARABICFONT@','../fonts/'+Path(media['arabic']).name)
style=add('css/game.css',compile(css,'css'))
# Visitor counting is off unless GOATCOUNTER_CODE names your own GoatCounter site.
counter=os.environ.get('GOATCOUNTER_CODE','').strip()
if counter and not re.fullmatch(r'[a-z0-9-]+',counter):raise SystemExit('GOATCOUNTER_CODE must be a GoatCounter site code')
visits_source=(Path('tracker.js').read_text()+Path('src/visits.js').read_text()).replace('__GOATCOUNTER__',counter) if counter else 'void 0;'
visits=add('js/visits.js',compile(visits_source))
images={k.replace('-small','Small'):v for k,v in media.items() if v.endswith('.webp')}
image_order=['face02', 'face19', 'flame', 'face03', 'face04', 'face07', 'travel-small', 'face16', 'face20', 'cairo', 'face06', 'face05', 'face00', 'travel', 'face01', 'face15', 'face18', 'face10', 'wardrobe', 'night', 'face12', 'steel', 'gear-small', 'steel-small', 'face08', 'flame-small', 'face09', 'face13', 'reactions', 'gear', 'suit', 'icebox', 'face14', 'face17', 'face11']
images=dict(sorted(images.items(),key=lambda entry: image_order.index(entry[0].replace('Small','-small')) if entry[0].replace('Small','-small') in image_order else len(image_order)))
core=['face00','wardrobe','icebox','reactions','gearSmall','steelSmall','travelSmall','flameSmall']
files={**images,'arabic':media['arabic'],'kufi':media['kufi'],'game':game}
sizes={k:bytesize(v) for k,v in files.items()}
boot=Path('boot.js').read_text().replace('__IMAGE_URLS__',pack(images)).replace('__SIZES__',pack(sizes)).replace('__CORE__',pack(core)).replace('__VISITS__',visits)
html=Path('src/index.html').read_text()
logo=re.search(r'<h1 [^>]*>\s*(<svg.*?</svg>)',html,re.S)[1]
logo=logo.replace('<svg viewBox','<svg id="loadLogo" viewBox').replace('gold','loadGold').replace('words','loadWords')
splash=Path('splash.html').read_text().replace('__LOGO__',logo)
html=html[:html.index('<link rel="preload"')]+f'''<link rel="preload" href="{style}" as="style">
<link rel="preload" href="{game}" as="script">
<link rel="preload" href="{media['face00']}" as="image" fetchpriority="high">
<link rel="preload" href="{media['wardrobe']}" as="image" fetchpriority="high">
<link rel="preload" href="{media['kufi']}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{media['arabic']}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{style}" id="themeCSS">
</head>
<body>
{splash}
'''+html[html.index('<main'):html.index('<script src="art.js"')].replace('<main id="stage">','<main id="stage" inert aria-hidden="true">')+f'''<script>{compile(boot)}</script>
<script defer src="{game}" onerror="GameBoot.fail()"></script>
</body></html>'''
assert 'const GameBoot=' in html
(target/'index.html').write_bytes(html.encode())
paths=sorted(f.relative_to(target).as_posix() for f in (target/'assets').rglob('*') if f.is_file())
worker=Path('sw.js').read_text().replace('__PATHS__',pack(paths)).replace('__BUILD__',hashof((html+pack(paths)+Path('sw.js').read_text()).encode()))
(target/'sw.js').write_bytes(compile(worker).encode())

(initial,report)=([],{})
for sky in ['cairo','night']:
 initial=['index.html',style,game,media['arabic'],media['kufi'],*(images[k] for k in core+[sky])]
 report[sky]={'raw':sum(map(bytesize,initial)),'files':initial,'gzip':sum(len(gzip.compress((target/p).read_bytes(),6)) if Path(p).suffix in ['.js','.css','.html'] else bytesize(p) for p in initial)}
 assert report[sky]['raw']<2000000
report.update(files=len(paths)+2,html=bytesize('index.html'),css=bytesize(style),js=bytesize(game),visits=bytesize(visits),total=sum(f.stat().st_size for f in target.rglob('*') if f.is_file()),audio=sum(bytesize(f) for f in paths if f.endswith('.mp3')),fonts=sum(bytesize(f) for f in paths if f.endswith('.woff2')),webp=sum(bytesize(f) for f in paths if f.endswith('.webp')),webpOld=sum(p.stat().st_size for p in source.glob('*.webp')))
report.update(counter=counter,bundle=game,stylesheet=style,tracker=visits)
Path('report.json').write_text(pack(report))
print('Built dist. First load (bytes):',report['cairo']['raw'], 'day /',report['night']['raw'],'night')
