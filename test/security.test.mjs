import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {sourceFile,sameOrigin} from '../lib/security.mjs';
import {workspaceTokenProvider} from '../lib/workspace-auth.mjs';
test('source boundary rejects traversal, symlink escape and excessive input',async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'to-sec-'));
 try{const root=path.join(tmp,'corpus');await fs.mkdir(root);await fs.writeFile(path.join(root,'ok.xml'),'ok');await fs.writeFile(path.join(tmp,'outside.xml'),'outside');await fs.symlink(path.join(tmp,'outside.xml'),path.join(root,'escape.xml'));assert.equal(await sourceFile(root,'ok.xml'),await fs.realpath(path.join(root,'ok.xml')));for(const p of ['../outside.xml','escape.xml',path.join(tmp,'outside.xml')])await assert.rejects(sourceFile(root,p));await assert.rejects(sourceFile(root,'ok.xml',1));}finally{await fs.rm(tmp,{recursive:true,force:true})}
});
test('cross origin requests rejected',()=>{assert.equal(sameOrigin({headers:{origin:'https://bad.example',host:'good.example'}}),false);assert.equal(sameOrigin({headers:{origin:'https://good.example',host:'good.example'}}),true);assert.equal(sameOrigin({headers:{'sec-fetch-site':'cross-site'}}),false)});
test('OAuth credentials cached and requests coalesced',async()=>{let calls=0;const provider=workspaceTokenProvider({host:'https://workspace.example',clientId:'synthetic',clientSecret:'synthetic',fetcher:async(url,opts)=>{calls++;assert.equal(url,'https://workspace.example/oidc/v1/token');assert.equal(opts.redirect,'error');return {ok:true,json:async()=>({access_token:'mock-token',expires_in:3600})}}});assert.deepEqual(await Promise.all([provider(),provider()]),['mock-token','mock-token']);assert.equal(await provider(),'mock-token');assert.equal(calls,1)});
test('OAuth failure does not silently fall back to PAT',async()=>{const provider=workspaceTokenProvider({host:'https://workspace.example',clientId:'x',clientSecret:'y',token:'fallback',fetcher:async()=>({ok:false})});await assert.rejects(provider())});

test('Databricks proxy validates canonical public origin, not internal Host or forwarded headers',()=>{
 const appUrl='https://navigator.example';
 const request=(origin,extra={})=>({headers:{host:'127.0.0.1:8000',origin,...extra}});
 assert.equal(sameOrigin(request(appUrl),appUrl),true);
 assert.equal(sameOrigin(request('https://evil.example',{'x-forwarded-host':'evil.example'}),appUrl),false);
 assert.equal(sameOrigin(request('http://navigator.example'),appUrl),false);
 assert.equal(sameOrigin(request('null'),appUrl),false);
 assert.equal(sameOrigin(request(undefined),appUrl),false);
 assert.equal(sameOrigin(request(appUrl,{'sec-fetch-site':'cross-site'}),appUrl),false);
 assert.equal(sameOrigin(request(appUrl),'invalid'),false);
});
