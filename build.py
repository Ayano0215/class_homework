from pathlib import Path
import base64,json
src=Path('src')
assets={f.stem:'data:'+('audio/mpeg' if f.suffix=='.mp3' else 'image/webp')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in [*Path('art').glob('*.webp'),*Path('audio').glob('*.mp3')]}
from sync_design import overrides
assets.update(overrides())
assets['logo']='data:image/svg+xml;base64,'+base64.b64encode(Path('art/title.svg').read_bytes()).decode()
for f in Path('routes').glob('*'):
 assets[f.stem]='data:image/'+f.suffix[1:]+';base64,'+base64.b64encode(f.read_bytes()).decode()
js=Path('vendor/three.js').read_text(encoding='utf-8')+'\nconst A='+json.dumps(assets,sort_keys=True)+';\n'
for name in 'charts puppet hanging arena rig store ui nature island harbor home letters games hill picnic rhythm radio carry network journal plaza boot'.split():
 p=src/(name+'.js')
 if p.exists():js+='\n'+p.read_text(encoding='utf-8')+'\n'
Path('index.html').write_text("""<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><title>Quokka Island · 微笑島嶼</title><style>"""+((src/'style.css').read_text(encoding='utf-8')+(src/'pastel.css').read_text(encoding='utf-8')+(src/'quiet.css').read_text(encoding='utf-8')+(src/'harbor.css').read_text(encoding='utf-8')+(src/'arcade.css').read_text(encoding='utf-8')+(src/'mobile.css').read_text(encoding='utf-8'))+"""</style>
<body><main id="app"></main><aside id="layer"></aside><div id="toast" role="status"></div><div id="wipe"></div>
<section id="load" role="status"><svg viewBox="0 0 120 120" width="126"><circle cx="60" cy="60" r="55" stroke="white" fill="none" stroke-width="2" stroke-dasharray="346" stroke-dashoffset="346"/><path stroke="white" stroke-width="2" d="M38 88Q62 41 88 31Q92 70 53 68Q15 62 36 33Q58 44 53 67" fill="none"/></svg>Quokka Island</section><script>"""+js+"</script></body></html>",encoding='utf-8')
Path('Quokka-Wardrobe.html').write_text((src/'workshop.html').read_text(encoding='utf-8').replace('/* HANGING */',(src/'hanging.js').read_text(encoding='utf-8')).replace('/* PUPPET */',(src/'puppet.js').read_text(encoding='utf-8')),encoding='utf-8')
field=Path('field')
styles=(field/'field.css').read_text(encoding='utf8')
for name,mime in [('desk.webp','image/webp'),('prints.webp','image/webp'),('headline.woff2','font/woff2')]:
 styles=styles.replace('./'+name,'data:'+mime+';base64,'+base64.b64encode((field/name).read_bytes()).decode())
scripts=''.join('<script>'+ (field/name).read_text(encoding='utf8')+'</script>' for name in ['carousel.js','stories.js','lab.js','book.js'])
index=Path('index.html')
index.write_text(index.read_text(encoding='utf8').replace('</style>',styles+'</style>',1).replace('<body>','<body>'+scripts,1),encoding='utf8')

# Preserve standalone index.html and generate lightweight HTTP edition.
import hashlib
media=Path('webmedia')
media.mkdir(exist_ok=True)
paths={}
for key,uri in assets.items():
    head,encoded=uri.split(',',1)
    raw=base64.b64decode(encoded)
    ext=head.split('/')[1].split(';')[0].replace('svg+xml','svg').replace('mpeg','mp3')
    name=hashlib.sha256(raw).hexdigest()[:24]+'.'+ext
    (media/name).write_bytes(raw)
    paths[key]='/media/'+name
html=index.read_text(encoding='utf8')
mapping=json.dumps(assets,sort_keys=True)
assert mapping in html
for image in ("prints.webp","desk.webp"):
    raw=(field/image).read_bytes()
    name=hashlib.sha256(raw).hexdigest()[:24]+".webp"
    (media/name).write_bytes(raw)
    html=html.replace("data:image/webp;base64,"+base64.b64encode(raw).decode(),"/media/"+name)
Path('web.html').write_text(html.replace(mapping,json.dumps(paths)),encoding='utf8')
