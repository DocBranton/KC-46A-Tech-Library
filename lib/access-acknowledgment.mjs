import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
export const notice=Object.freeze({version:'1.0-demo',title:'Technical Data Access Acknowledgment',distribution:'D',text:'Distribution Statement D: distribution is authorized to the Department of Defense and U.S. DoD contractors, subject to applicable release requirements. Additional requests must be directed to the controlling office. I acknowledge that access is for authorized official purposes, that I must safeguard technical information and must not distribute it to unauthorized recipients, and that my decision will be recorded. This synthetic demonstration is not operational notice approval.'});
export const noticeHash=crypto.createHash('sha256').update(JSON.stringify(notice)).digest('hex');
export function createAcknowledgment({enabled=false,auditPath,secure=true,writeAudit,clock=Date.now,ttl=8*60*60*1000}={}){
 const sessions=new Map();
 const cookieName='pubs_ack';
 const tokenFrom=req=>{const cookies=String(req.headers.cookie||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(cookieName+'='));return cookies.length===1?cookies[0].slice(cookieName.length+1):''};
 function valid(req){const token=tokenFrom(req);const s=sessions.get(token);return enabled&&!!s&&s.expires>clock()&&s.hash===noticeHash}
 const append=writeAudit|| (async event=>{if(!auditPath)throw Error('Audit not configured');await fs.mkdir(path.dirname(auditPath),{recursive:true,mode:0o700});const file=await fs.open(auditPath,'a',0o600);try{await file.writeFile(JSON.stringify(event)+'\n');await file.sync()}finally{await file.close()}});
 async function decide(req,decision,version,hash){
  if(!enabled||!['ACKNOWLEDGED','DECLINED'].includes(decision)||version!==notice.version||hash!==noticeHash)throw Error('Acknowledgment unavailable or invalid');
  for(const [k,s] of sessions)if(s.expires<=clock())sessions.delete(k);
  if(sessions.size>=10000)throw Error('Session capacity reached');
  const eventId=crypto.randomUUID(),sessionId=crypto.randomUUID();
  await append({eventId,sessionId,principal:'synthetic-local-demo',application:'Technical Publications Navigator',environment:'SYNTHETIC',distribution:'D',noticeVersion:notice.version,noticeHash,decision,timestamp:new Date(clock()).toISOString()});
  sessions.delete(tokenFrom(req));
  const token=decision==='ACKNOWLEDGED'?crypto.randomBytes(32).toString('hex'):'';
  if(token)sessions.set(token,{expires:clock()+ttl,hash:noticeHash});
  return cookieName+'='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(token?Math.floor(ttl/1000):0)+(secure?'; Secure':'');
 }
 return {valid,decide,enabled};
}
