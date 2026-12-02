import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {CorpusIndex} from '../lib/corpus.mjs';
import {renderDm} from '../lib/render.mjs';
test('synthetic corpus navigation and rendering', async t=>{
 const cacheDir=await fs.mkdtemp(path.join(os.tmpdir(),'to-nav-test-'));t.after(()=>fs.rm(cacheDir,{recursive:true,force:true}));
 const root=path.resolve('corpuses/Sample');const index=new CorpusIndex({root,name:'Sample',cacheDir});await index.ensure({force:true});
 assert.equal(index.stats().dataModules,8);assert.equal(index.stats().publications,8);
 const result=index.search({category:'SIMR'});assert.equal(result.total,1);assert.equal(index.search({q:'Fictional training assembly'}).total,8);
 assert.ok(index.resolveAsset('ICN-DEMO-001'));
 const record=index.entryByPath(result.results[0].path);const rendered=renderDm(await fs.readFile(path.join(root,record.path)),{record,sourceLanguage:record.language,resolveDm:(...args)=>index.resolveDm(...args),resolvePm:(...args)=>index.resolvePm(...args),resolveAsset:(...args)=>index.resolveAsset(...args)});assert.match(rendered.html,/Synthetic demonstration/);assert.match(rendered.html,/ICN-DEMO-001/);
});
