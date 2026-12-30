"""Restore an isolated copy. Never reads a user's database."""
import tempfile,pathlib,sys,subprocess,os,shutil,sqlite3
from fastapi.testclient import TestClient
root=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
with tempfile.TemporaryDirectory() as t:
    d=pathlib.Path(t)
    os.environ['QI_DATA']=str(d/'source')
    os.environ.pop('QI_KEY',None)
    os.environ.pop('QI_ORIGIN',None)
    from server import app
    with TestClient(app) as browser:
        def send(op,**kw):
            r=browser.post('/api/'+op,json=kw,headers={'origin':'http://testserver'})
            assert r.status_code==200, r.status_code
            return r.json()
        send('register',name='backup_demo',pwd='demo_only_123')
        send('save',pet='豆豆')
        send('send',kind=0,text='測試復原')
        send('send',kind=2,text='待審核',public=True)
        subprocess.run([sys.executable,'server.py','review'],input='y\n',text=True,check=True,cwd=root)
        assert send('mail')['mail'][0]['status']=='ok'
        subprocess.run([sys.executable,'server.py','backup'],cwd=root,check=True)
    restored=d/'restored'
    restored.mkdir()
    shutil.copy2(next((d/'source').glob('backup-*.sqlite')),restored/'island.sqlite')
    shutil.copy2(d/'source'/'secret',restored)
    os.environ['QI_DATA']=str(restored)
    subprocess.run([sys.executable,'-c',"""
from server import app
from fastapi.testclient import TestClient
with TestClient(app) as b:
    h=dict(origin='http://testserver')
    r=b.post('/api/login',headers=h,json=dict(name='backup_demo',pwd='demo_only_123'))
    assert r.json()['state']['pet']=='豆豆'
    assert b.post('/api/mail',headers=h,json={}).json()['mail'][1]['text']=='測試復原'
print('PASS CLI moderation, backup, isolated restore, sign-in, game state and letter')
"""],cwd=root,check=True)
