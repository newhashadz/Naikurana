import { DatabaseSync } from 'node:sqlite';

export function openStore(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(`pragma journal_mode = wal;
    create table if not exists items (
      client text not null, key text not null, data text not null, status text not null default 'queued',
      date text, pinned integer not null default 0, pos integer not null default 0, holds text not null default '[]',
      asked_msg integer, reminded integer not null default 0, posts text not null default '{}', approved_by text, posted_at text,
      created_at text not null default (datetime('now')), primary key (client, key));
    create table if not exists people (client text not null, user_id integer not null, chat_id integer not null, name text, primary key (client, user_id));
    create table if not exists kv (k text primary key, v text not null);
    create table if not exists log (at text not null default (datetime('now')), client text, key text, who text, what text not null);`);
  const row = (r) => r && { ...r, data: JSON.parse(r.data), holds: JSON.parse(r.holds), posts: JSON.parse(r.posts) };
  return {
    db,
    add(client, item, holds) {
      const { key, date = null } = item;
      const old = this.get(client, key);
      if (old && !['queued', 'asked', 'parked'].includes(old.status)) throw new Error(`${key} is already ${old.status}`);
      const pos = item.pos ?? db.prepare('select coalesce(max(pos),0)+1 p from items where client=?').get(client).p;
      db.prepare(`insert into items (client,key,data,date,pinned,pos,holds) values (?,?,?,?,?,?,?)
        on conflict(client,key) do update set data=excluded.data, date=excluded.date, pinned=excluded.pinned, pos=excluded.pos, holds=excluded.holds, status='queued', asked_msg=null, reminded=0`)
        .run(client, key, JSON.stringify(item), date, date ? 1 : 0, pos, JSON.stringify(holds));
      return this.get(client, key);
    },
    get: (client, key) => row(db.prepare('select * from items where client=? and key=?').get(client, key)),
    list: (client, ...status) => db.prepare(`select * from items where client=? ${status.length ? `and status in (${status.map(() => '?').join(',')})` : ''} order by coalesce(date,'9999'), pos`).all(client, ...status).map(row),
    onDate: (client, date) => row(db.prepare("select * from items where client=? and date=? and status not in ('rejected','parked') and coalesce(json_extract(data,'$.extra'),0)=0 order by pinned desc, pos limit 1").get(client, date)),
    set(client, key, patch) {
      const cols = Object.keys(patch);
      db.prepare(`update items set ${cols.map((c) => c + '=?').join(',')} where client=? and key=?`).run(...cols.map((c) => (patch[c] !== null && typeof patch[c] === 'object' ? JSON.stringify(patch[c]) : patch[c])), client, key);
      return this.get(client, key);
    },
    people: (client) => db.prepare('select * from people where client=?').all(client),
    clientsOf: (user) => db.prepare('select client from people where user_id=?').all(user).map((r) => r.client),
    addPerson: (client, user, chat, name) => db.prepare('insert into people values (?,?,?,?) on conflict(client,user_id) do update set chat_id=excluded.chat_id, name=excluded.name').run(client, user, chat, name),
    kv: (k) => { const r = db.prepare('select v from kv where k=?').get(k); return r ? JSON.parse(r.v) : null; },
    setKv: (k, v) => db.prepare('insert into kv values (?,?) on conflict(k) do update set v=excluded.v').run(k, JSON.stringify(v)),
    log: (client, key, who, what) => db.prepare('insert into log (client,key,who,what) values (?,?,?,?)').run(client, key, who, what),
  };
}
