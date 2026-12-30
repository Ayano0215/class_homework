import os
if os.getenv("DATABASE_URL") and not os.getenv("QI_TEST_DATABASE"):raise RuntimeError("Only run on an empty test database")
import os,sys,tempfile,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
temp=tempfile.TemporaryDirectory()
os.environ['QI_DATA']=temp.name
from server import app,db
from fastapi.testclient import TestClient
a,b=TestClient(app),TestClient(app)
h={'origin':'http://testserver'}
def post(c,op,code=200,**d):
 r=c.post('/api/'+op,json=d,headers=h)
 assert r.status_code==code,(op,r.text)
 return r.json()
post(a,'mail',401)
for c,n in [(a,'name_a'),(b,'name_b')]:post(c,'register',name=n,pwd='local_dummy_123')
post(a,'send',kind=0,text='秘密')
post(a,'send',kind=1,opens='2099-01-01',text='未來')
post(a,'send',kind=2,text='公開信',public=True,reply=True)
assert not post(b,'bottle') and not post(b,'mail')['mail']
post(b,'delete',id=1)
m=post(a,'mail')['mail']
assert len(m)==3 and 'text' not in m[1]
with db() as c:c.execute("update letters set status='ok' where public=1")
assert post(b,'bottle')['text']=='公開信'
post(b,'reply',404,id=1,text='無')
post(b,'reply',id=3,text='加油')
with db() as c:c.execute("update stars set status='ok'")
assert post(a,'mail')['stars'][0]['text']=='加油'
post(b,'block',id=3)
assert not post(b,'bottle') and not post(a,'mail')['stars']
post(a,'tree',404)
assert b.get('/api/grove').status_code in (404,405)
assert 'tree' not in b.get('/api').json()
with TestClient(app) as transport:
 for mode in ['ink','draw','race','carry','radio']:
  with transport.websocket_connect('/ws/'+mode+'/ABCDE',headers={**h,'cookie':'qi='+a.cookies['qi']}) as s:
   assert s.receive_json()['slot']==0;s.receive_json()
   with transport.websocket_connect('/ws/'+mode+'/ABCDE',headers={**h,'cookie':'qi='+b.cookies['qi']}) as t:
    assert t.receive_json()['slot']==1;t.receive_json();s.receive_json()
    if mode=='draw':
     word=s.receive_json()['word']
     assert t.receive_json()['word']=='?'
     t.send_json(dict(guess=word))
     assert s.receive_json()['win']
    else:
     t.send_json(dict(x=3))
     assert s.receive_json()['p']['x']==3
 with transport.websocket_connect('/island-live',headers=h) as g:
  assert g.receive()['code']==4401
 with transport.websocket_connect('/island-live',headers={**h,'cookie':'qi='+a.cookies['qi']}) as s:
  s.send_json(dict(pet='A',mail='private',shirt=99))
  who=s.receive_json()
  assert who['people'][0]['shirt']==0 and 'private' not in str(who)
  s.receive_json()
  with transport.websocket_connect('/island-live',headers={**h,'cookie':'qi='+b.cookies['qi']}) as t:
   t.send_json(dict(pet='B'))
   assert len(t.receive_json()['people'])==2
   t.receive_json();s.receive_json()
   t.send_json(dict(kind='say',text='hello'))
   assert s.receive_json()['text']=='hello'
   t.send_json(dict(kind='pose',pose='jump'))
   assert s.receive_json()['pose']=='jump'
   t.send_json(dict(kind='move',x=782,y=720))
   assert s.receive_json()['x']==782
 print('PASS island login, privacy, actions and chat')
post(a,'logout');post(a,'mail',401)
print('PASS privacy, dates, moderation, replies, block, retired endpoints, 5 socket modes, logout')
post(a,'login',name='name_a',pwd='local_dummy_123')
post(a,'save',pet='大福',games={'best':36},coins=82)
look=dict(hat=15,shirt=16,accessory=8,pose='hello',fur=2)
post(a,'keep',slot=1,label='雨天',**look)
assert not b.get('/api/looks').json()['looks']
assert not post(b,'remove',slot=1)['looks']
assert a.get('/api/looks').json()['looks']['1']['label']=='雨天'
post(a,'keep',slot=7,code=400,**look)
post(a,'wear',code=400,**dict(look,accessory=9))
post(a,'wear',code=400,**dict(look,shirt=-1))
post(a,'wear',code=400,**dict(look,pose=[]))
post(a,'wear',coins=10,**look)
assert a.get('/api').json()['state']['coins']==82
assert a.get('/api').json()['state']['games']['best']==36
assert post(a,'remove',slot=1)['looks']=={}
post(a,'logout')
assert a.get('/api/looks').status_code==401
post(a,'wear',code=401,**look)
assert b.get('/private/secret').status_code==404
print('PASS wardrobe ownership, bounds, deletion, progress preservation and sign-out')
