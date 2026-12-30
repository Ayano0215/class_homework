"""Offline one-time import to an empty PostgreSQL database. Never copies sessions."""
from pathlib import Path
import sqlite3,os,getpass
from cryptography.fernet import Fernet
from cloud_db import connect

def migrate(folder,url,key):
    vault=Fernet(key)
    source=sqlite3.connect((folder/'island.sqlite').resolve().as_uri()+'?mode=ro',uri=True)
    tables={'users':('id,name,pw,state','state'),'letters':('id,uid,msg,opens,public,reply,status,views','msg'),
            'stars':('id,uid,lid,msg,status','msg'),'blocks':('a,b',None),'looks':('uid,slot,content','content')}
    source.row_factory=sqlite3.Row
    source.execute('begin')
    for name,(_,secret) in tables.items():
        if secret:
            for row in source.execute(f'select {secret} from {name} where {secret} is not null'):
                vault.decrypt(row[0])
    with connect(url,vault)() as c:
        c.execute('lock table users,letters,stars,blocks,looks,sessions in access exclusive mode')
        if any(c.execute('select 1 from '+t+' limit 1').fetchone() for t in [*tables,'sessions']):
            raise RuntimeError('Destination not empty. No records copied.')
        for table,(fields,_) in tables.items():
            marks=','.join('?' for _ in fields.split(','))
            for row in source.execute(f'select {fields} from {table}'):
                c.execute(f'insert into {table}({fields}) values({marks})',tuple(row))
            if fields.startswith('id,'):
                c.execute(f"select setval('{table}_id_seq',coalesce(max(id),0)+1,false) from {table}")
            print(table,c.execute('select count(*) from '+table).fetchone()[0])
    source.close()
    print('Import committed. Sign in again.')

if __name__=='__main__':
    folder=Path(os.getenv('QI_DATA',Path(__file__).parent/'private'))
    url=getpass.getpass('Paste Neon URL (hidden): ').strip()
    from psycopg.conninfo import conninfo_to_dict
    if conninfo_to_dict(url).get('sslmode') not in ('require','verify-ca','verify-full'):raise SystemExit('SSL required')
    migrate(folder,url,os.getenv('QI_KEY') or (folder/'secret').read_bytes().strip())
