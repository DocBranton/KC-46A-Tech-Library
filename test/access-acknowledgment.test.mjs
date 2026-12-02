import test from 'node:test';
import assert from 'node:assert/strict';
import {createAcknowledgment,notice,noticeHash} from '../lib/access-acknowledgment.mjs';
const req=(cookie='')=>({headers:{cookie}});
test('deny by default, audit before access, expire, reject outdated notice',async()=>{
 let now=1000;const events=[];const gate=createAcknowledgment({enabled:true,clock:()=>now,ttl:2000,writeAudit:async e=>events.push(e)});
 assert.equal(gate.valid(req()),false);
 await assert.rejects(gate.decide(req(),'ACKNOWLEDGED','old',noticeHash));
 const cookie=await gate.decide(req(),'ACKNOWLEDGED',notice.version,noticeHash);
 assert.match(cookie,/HttpOnly; SameSite=Strict/);assert.match(cookie,/Secure/);
 assert.equal(events.length,1);assert.equal(events[0].noticeHash,noticeHash);
 const accepted=req(cookie.split(';')[0]);assert.equal(gate.valid(accepted),true);
 await gate.decide(accepted,'DECLINED',notice.version,noticeHash);assert.equal(gate.valid(accepted),false);
 const next=await gate.decide(req(),'ACKNOWLEDGED',notice.version,noticeHash);
 now=4000;assert.equal(gate.valid(req(next.split(';')[0])),false);
});
test('audit failure and production disabled prevent issuance',async()=>{
 const gate=createAcknowledgment({enabled:true,writeAudit:async()=>{throw Error('unavailable')}});
 await assert.rejects(gate.decide(req(),'ACKNOWLEDGED',notice.version,noticeHash));
 const blocked=createAcknowledgment({enabled:false,writeAudit:async()=>{throw Error('unexpected')}});
 await assert.rejects(blocked.decide(req(),'ACKNOWLEDGED',notice.version,noticeHash));
 assert.equal(blocked.valid(req('pubs_ack=fake')),false);
});
