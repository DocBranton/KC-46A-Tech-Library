import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWingman,retrieveEvidence} from '../lib/wingman.mjs';
const row={path:'SIMR/demo.xml',title:'Fictional assembly',dmc:'DEMO-01',issue:{issueNumber:'001'}};
const index={search:({q,category})=>({results:q==='fictional'&&(!category||category==='SIMR')?[row]:[]}),entryByPath:()=>({bodyText:'Fictional geometry reference'})};
test('natural-language retrieval and category scope',()=>{assert.equal(retrieveEvidence(index,'What is fictional?','SIMR')[0].id,'S1');assert.equal(retrieveEvidence(index,'fictional','AMM').length,0)});
test('no network by default or without explicit opt in',async()=>{const w=makeWingman({fetcher:()=>{throw Error('unexpected network')}});assert.equal((await w.research(index,{question:'fictional'})).mode,'retrieval');assert.equal((await w.models()).models.length,0)});
test('allowlisted model and citation validation',async()=>{let calls=0;const w=makeWingman({host:'https://workspace.example',token:'synthetic',allowedEndpoints:'approved',enabled:true,fetcher:async()=>{calls++;return {ok:true,json:async()=>({choices:[{message:{content:'Unsupported [S99]'}}]})}}});assert.equal((await w.research(index,{question:'fictional',endpoint:'unapproved',allowModel:true})).mode,'retrieval');assert.equal(calls,0);assert.equal((await w.research(index,{question:'fictional',endpoint:'approved',allowModel:true})).mode,'retrieval');assert.equal(calls,1)});
