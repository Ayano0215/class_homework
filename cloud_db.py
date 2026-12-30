"""PostgreSQL backend. Callers share the SQLite parameter conventions."""
from contextlib import contextmanager
from psycopg_pool import ConnectionPool
from cryptography.fernet import InvalidToken

def rows(cursor):
    if not cursor.description:return tuple
    columns={field.name:i for i,field in enumerate(cursor.description)}
    class Row(tuple):
        def __getitem__(self,k):
            return super().__getitem__(columns[k] if isinstance(k,str) else k)
    return Row

class Store:
    def __init__(self,conn):self.conn=conn
    def execute(self,sql,params=()):
        return self.conn.execute(sql.replace('?','%s'),params)
    def commit(self):self.conn.commit()

def connect(url,vault):
    pool=ConnectionPool(url,min_size=0,max_size=6,timeout=18,
        kwargs=dict(row_factory=rows,prepare_threshold=None,connect_timeout=12),
        check=ConnectionPool.check_connection,open=False)
    pool.open()
    @contextmanager
    def db():
        with pool.connection() as conn:
            yield Store(conn)
    with db() as c:
        for table in [
          'users(id serial primary key,name text unique not null,pw bytea not null,state bytea)',
          'sessions(token text primary key,uid integer references users,expiry double precision)',
          'letters(id serial primary key,uid integer references users,msg bytea,opens text,public int,reply int,status text,views int default 0)',
          'stars(id serial primary key,uid integer references users,lid integer references letters on delete cascade,msg bytea,status text)',
          'blocks(a int references users,b int references users,unique(a,b))',
          'looks(uid integer references users,slot integer,content bytea not null,primary key(uid,slot))',
          'qi_config(id integer primary key,probe bytea not null)']:
            c.execute('create table if not exists '+table)
        for name,fields in [('letters','uid,id'),('stars','lid'),('sessions','expiry')]:
            c.execute(f'create index if not exists qi_{name} on {name}({fields})')
        c.execute('insert into qi_config values(1,?) on conflict do nothing',(vault.encrypt(b'qi'),))
        try:vault.decrypt(c.execute('select probe from qi_config where id=1').fetchone()[0])
        except InvalidToken:raise RuntimeError('QI_KEY does not match database') from None
    return db
