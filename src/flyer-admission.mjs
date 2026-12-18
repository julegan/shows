// One private, SQLite-backed Durable Object for all SHOWS flyer admissions.
// Only the public Worker can reach its binding; never mount this class as a route.
export const ADMISSION = Object.freeze({
  daily: 30, visitorDaily: 5, simultaneous: 3,
  ticketMs: 5 * 60_000, processingMs: 5 * 60_000,
  duplicateMs: 30 * 86_400_000,
});
const ID = /^[a-f0-9-]{36}$/;
const HASH = /^[a-f0-9]{64}$/;
export function admissionLimits(env={}) {
  const integer=(name,fallback,max)=>{
    if (env[name] === undefined) return fallback;
    const value=Number(env[name]);
    return Number.isSafeInteger(value) && value>=1 && value<=max ? value : null;
  };
  const daily=integer('SHOWS_FLYER_DAILY_LIMIT',ADMISSION.daily,100);
  const visitorDaily=integer('SHOWS_FLYER_VISITOR_LIMIT',ADMISSION.visitorDaily,20);
  const simultaneous=integer('SHOWS_FLYER_CONCURRENT_LIMIT',ADMISSION.simultaneous,3);
  return daily && visitorDaily && simultaneous ? {daily,visitorDaily,simultaneous} : null;
}

export class FlyerAdmission {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.limits = admissionLimits(env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily (
      day INTEGER NOT NULL, visitor TEXT NOT NULL, n INTEGER NOT NULL,
      PRIMARY KEY(day, visitor)
    )`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY, visitor TEXT NOT NULL, expires INTEGER NOT NULL,
      state TEXT NOT NULL, payload TEXT
    )`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS digests (
      hash TEXT PRIMARY KEY, owner TEXT NOT NULL, expires INTEGER NOT NULL, accepted INTEGER NOT NULL
    )`);
  }
  one(query, ...args) { return this.sql.exec(query, ...args).toArray()[0]; }
  prune(now) {
    this.sql.exec('DELETE FROM daily WHERE day < ?', Math.floor(now/86_400_000));
    this.sql.exec('DELETE FROM tickets WHERE expires <= ?', now);
    this.sql.exec('DELETE FROM digests WHERE expires <= ?', now);
  }
  // Daily accounting uses a fresh HMAC visitor pseudonym and no raw IP.
  // Reservation counts attempts (including failed/abandoned uploads).
  reserve({visitor, payload}, now) {
    if (!HASH.test(visitor) || typeof payload !== 'string' || payload.length > 8000) return {error:'invalid'};
    const day = Math.floor(now/86_400_000);
    const total = this.one('SELECT COALESCE(SUM(n),0) AS n FROM daily WHERE day=?',day).n;
    const personal = this.one('SELECT n FROM daily WHERE day=? AND visitor=?',day,visitor)?.n ?? 0;
    if (total >= this.limits.daily || personal >= this.limits.visitorDaily) return {error:'limit'};
    const id = crypto.randomUUID();
    this.sql.exec('INSERT INTO daily(day,visitor,n) VALUES(?,?,1) ON CONFLICT(day,visitor) DO UPDATE SET n=n+1',day,visitor);
    this.sql.exec("INSERT INTO tickets(id,visitor,expires,state,payload) VALUES(?,?,?,'reserved',?)",id,visitor,now+ADMISSION.ticketMs,payload);
    return {id};
  }
  consume({id, visitor}, now) {
    if (!ID.test(id) || !HASH.test(visitor)) return {error:'invalid'};
    const ticket = this.one("SELECT payload FROM tickets WHERE id=? AND visitor=? AND state='reserved' AND expires>?",id,visitor,now);
    if (!ticket) return {error:'expired'};
    const busy = this.one("SELECT COUNT(*) AS n FROM tickets WHERE state='processing' AND expires>?", now).n;
    if (busy >= this.limits.simultaneous) return {error:'busy'};
    this.sql.exec("UPDATE tickets SET state='processing',expires=?,payload=NULL WHERE id=?",now+ADMISSION.processingMs,id);
    return {payload:JSON.parse(ticket.payload)};
  }
  claim({id, hash}, now) {
    if (!ID.test(id) || !HASH.test(hash)) return {error:'invalid'};
    if (!this.one("SELECT id FROM tickets WHERE id=? AND state='processing' AND expires>?",id,now)) return {error:'expired'};
    const existing=this.one('SELECT accepted FROM digests WHERE hash=? AND expires>?',hash,now);
    if (existing) return existing.accepted ? {duplicate:true} : {error:'busy'};
    this.sql.exec('INSERT INTO digests(hash,owner,expires,accepted) VALUES(?,?,?,0)',hash,id,now+ADMISSION.processingMs);
    return {claimed:true};
  }
  finish({id, accepted}, now) {
    if (!ID.test(id) || typeof accepted !== 'boolean') return {error:'invalid'};
    if (!this.one("SELECT id FROM tickets WHERE id=? AND state='processing' AND expires>?",id,now)) return {error:'expired'};
    if (accepted) {
      if (!this.one('SELECT hash FROM digests WHERE owner=? AND accepted=0',id)) return {error:'invalid'};
      this.sql.exec('UPDATE digests SET expires=?,accepted=1 WHERE owner=?',now+ADMISSION.duplicateMs,id);
    } else {
      this.sql.exec('DELETE FROM digests WHERE owner=?',id);
    }
    this.sql.exec('DELETE FROM tickets WHERE id=?',id);
    return {finished:true};
  }
  async alarm() {
    this.ctx.storage.transactionSync(()=>this.prune(Date.now()));
    // Keep expiry bounded even in the absence of new submissions.
    const next = this.one('SELECT MIN(expires) AS next FROM (SELECT expires FROM tickets UNION ALL SELECT expires FROM digests)').next;
    const day = this.one('SELECT MIN(day) AS day FROM daily').day;
    const wake = Math.min(next ?? Infinity, day === null ? Infinity : (day+1)*86_400_000);
    if (Number.isFinite(wake)) await this.ctx.storage.setAlarm(Math.max(Date.now()+1000,wake));
  }
  async fetch(request) {
    if (!this.limits) return Response.json({error:'invalid'},{status:503});
    if (request.method !== 'POST') return Response.json({error:'invalid'},{status:405});
    const action = new URL(request.url).pathname.slice(1);
    if (!['reserve','consume','claim','finish'].includes(action)) return Response.json({error:'invalid'},{status:404});
    const data = await request.json();
    const now = Date.now();
    const result = this.ctx.storage.transactionSync(()=>{
      this.prune(now);
      return this[action](data,now);
    });
    const alarm = await this.ctx.storage.getAlarm();
    if (alarm === null || alarm > now+60_000) await this.ctx.storage.setAlarm(now+60_000);
    return Response.json(result);
  }
}
