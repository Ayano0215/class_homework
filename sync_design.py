"""Build with optional local PNG exports. Never needs an API token."""
from pathlib import Path
import base64, sys, subprocess, struct, time
ROOT = Path(__file__).resolve().parent
SIZES = dict(cover=(1672,941), island=(3840,1080), icons=(1254,1254), dishes=(1254,1254), trees=(1536,1024))
for name in ('tree','home','food','sea','forest','post'):
    SIZES[name]=(1024,504)

def overrides(folder=ROOT/'design'):
    assets={}
    for name, size in SIZES.items():
        path=folder/(name+'.png')
        if not path.exists():continue
        raw=path.read_bytes()
        if raw[:8] != b'\x89PNG\r\n\x1a\n' or len(raw)<32 or b'IEND' not in raw[-16:]:
            raise ValueError(f'{path.name} is not a complete PNG')
        if struct.unpack('>II',raw[16:24])!=size:
            raise ValueError(f'{path.name} should be {size[0]} x {size[1]}')
        assets[name]='data:image/png;base64,'+base64.b64encode(raw).decode('ascii')
    return assets

if __name__=='__main__':
    previous=None
    try:
        while True:
            latest=sorted((p.name,p.stat().st_mtime_ns,p.stat().st_size) for p in (ROOT/'design').glob('*.png'))
            if latest!=previous:
                status=subprocess.call([sys.executable,'build.py'],cwd=ROOT)
                if not status:print('Design updated. Reload the page.',flush=True)
                if '--watch' not in sys.argv:sys.exit(status)
                previous=latest
            time.sleep(1)
    except KeyboardInterrupt:
        pass
