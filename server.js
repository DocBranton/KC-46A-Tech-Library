#!/usr/bin/env node
import { informationHandling } from './lib/information-handling.mjs';
import { createAcknowledgment, notice, noticeHash } from './lib/access-acknowledgment.mjs';
// AFRL / 711 HPW / RHW
// November 2026
// Distribution C: U.S. Government Agencies and their Contractors

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CorpusIndex, within } from './lib/corpus.mjs';
import { renderDm, renderPm } from './lib/render.mjs';
import {sourceFile,securityHeaders,sameOrigin} from './lib/security.mjs';
import {makeWingman} from './lib/wingman.mjs';
import {workspaceTokenProvider} from './lib/workspace-auth.mjs';
const credentials={host:process.env.DATABRICKS_HOST,clientId:process.env.DATABRICKS_CLIENT_ID,clientSecret:process.env.DATABRICKS_CLIENT_SECRET,token:process.env.DATABRICKS_TOKEN};
const tokenProvider=(credentials.clientId&&credentials.clientSecret)||credentials.token?workspaceTokenProvider(credentials):undefined;
const wingman=makeWingman({host:process.env.DATABRICKS_HOST,tokenProvider,allowedEndpoints:process.env.SI_ALLOWED_ENDPOINTS,enabled:process.env.SI_ENABLED==='1'});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CORPUSES_DIR = path.resolve(process.env.CORPUSES_DIR || path.join(__dirname, 'corpuses'));
const CORPUS_DIR = process.env.CORPUS_DIR ? path.resolve(process.env.CORPUS_DIR) : null;
const CACHE_DIR = path.resolve(process.env.CACHE_DIR || path.join(__dirname, '.cache'));
const UI_DIR = path.join(__dirname, 'ui');
const CGM_CACHE_DIR = path.join(CACHE_DIR, 'cgm');
const CGM_CACHE_VERSION = 1;
const CGM_ENABLED = /^(1|true|yes)$/iu.test(process.env.CGM_ENABLED || '');
const PYTHON = process.env.PYTHON || 'python3';
// Databricks Apps exposes the listening port via DATABRICKS_APP_PORT (also
// substituted into the app.yaml command as $PORT). Honored in that order.
const PORT = Number(process.env.PORT) || Number(process.env.DATABRICKS_APP_PORT) || 8000;
const DEFAULT_CORPUS = process.env.CORPUS_NAME
  || process.env.CORPUS
  || (CORPUS_DIR ? path.basename(CORPUS_DIR) : 'Sample');
const FORCE_REINDEX = /^(1|true|yes)$/iu.test(process.env.FORCE_REINDEX || '');

const ALLOWED_ASSET_EXT = new Set(['.cgm', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.tif', '.tiff', '.webp']);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.tif': 'image/tiff',
  '.tiff': 'image/tiff',
};

const state = {
  corpus: DEFAULT_CORPUS,
  status: 'starting',
  progress: { phase: '', done: 0, total: 0 },
  error: null,
};

let index = null;
const acknowledgment=createAcknowledgment({
 enabled:process.env.PUBS_ACK_MODE==='synthetic' && DEFAULT_CORPUS==='Sample' && informationHandling(process.env,DEFAULT_CORPUS)==='development',
 auditPath:process.env.PUBS_ACK_AUDIT_PATH,
 secure:process.env.PUBS_ACK_LOCAL_HTTP!=='1'
});
function accessPage(res,status=200,message=''){
 // Preserve the origin on same-origin HTML form POSTs; never send a referrer cross-origin.
 res.setHeader('Referrer-Policy','same-origin');
 const enabled=acknowledgment.enabled;
 const label=enabled?'CUI — DEMONSTRATION ONLY · NO CUI AUTHORIZED':'HANDLING STATUS NOT VERIFIED · DO NOT ENTER CUI';
 const body='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Technical Data Access Acknowledgment</title><link rel="stylesheet" href="/styles.css"></head><body class="ack-page"><div class="handling-banner handling-top">'+label+'</div><main class="ack-card"><p class="ack-kicker">U.S. AIR FORCE · TECHNICAL PUBLICATIONS NAVIGATOR</p><h1>'+notice.title+'</h1><h2>DISTRIBUTION STATEMENT D</h2><p>'+xmlEscape(notice.text)+'</p><p class="ack-message" role="status">'+xmlEscape(message||(!enabled?'Access unavailable: operational acknowledgment configuration has not been approved.':''))+'</p>'+(enabled?'<form method="post" action="/acknowledgment"><input type="hidden" name="version" value="'+notice.version+'"><input type="hidden" name="hash" value="'+noticeHash+'"><label class="ack-check"><input type="checkbox" name="confirmed" value="yes"> I have read and acknowledge these requirements.</label><div class="ack-actions"><button name="decision" value="DECLINED">Decline</button><button name="decision" value="ACKNOWLEDGED">Acknowledge &amp; Continue</button></div></form>':'')+'<p class="ack-kicker">Notice '+notice.version+' · Synthetic test only</p></main><div class="handling-banner handling-bottom">'+label+'</div></body></html>';
 return sendText(res,status,body,'text/html; charset=utf-8');
}
async function acknowledgmentRoute(req,res){
 if(req.method==='GET'||req.method==='HEAD')return accessPage(res);
 if(!sameOrigin(req)){console.warn('Acknowledgment rejected: origin validation');return accessPage(res,403,'Request origin could not be verified. Open the application directly and try again.');}
 if(!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return accessPage(res,415,'Unsupported acknowledgment form format.');
 let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>2048)return accessPage(res,413,'Request too large.')}
 const p=new URLSearchParams(raw),decision=p.get('decision');
 if(decision==='ACKNOWLEDGED'&&p.get('confirmed')!=='yes')return accessPage(res,400,'Select the acknowledgment checkbox before continuing.');
 try{const cookie=await acknowledgment.decide(req,decision,p.get('version'),p.get('hash'));res.setHeader('Set-Cookie',cookie);
 if(decision==='DECLINED')return accessPage(res,403,'Access declined. No technical data has been released.');
 res.writeHead(303,{'Location':'/workspace/','Cache-Control':'no-store'});return res.end();
 }catch(err){console.error('Acknowledgment write failed:',err?.code||err?.name||'Error');return accessPage(res,503,'Acknowledgment could not be recorded. Access denied.')}
}


function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(data),
  });
  res.end(data);
}

function sendText(res, status, text, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(text),
  });
  res.end(text);
}

async function sendFile(res, filePath) {
  const data = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'Content-Length': data.length,
  });
  res.end(data);
}

/* ------------------------------------------------------------------ */
/* CGM → SVG/PNG conversion (delegates to the cgmkit Python package)    */
/* ------------------------------------------------------------------ */

const cgmInFlight = new Map();

function runPython(args) {
  return new Promise((resolve, reject) => {
    execFile(
      PYTHON,
      args,
      { cwd: __dirname, timeout: 90_000, maxBuffer: 16 << 20 },
      (err, _stdout, stderr) => {
        if (err) {
          const detail = (stderr || err.message || '').trim().split('\n').slice(-1)[0] || 'conversion failed';
          reject(new Error(detail.slice(0, 300)));
          return;
        }
        resolve();
      },
    );
  });
}

/**
 * Convert a corpus-relative .cgm to SVG or PNG, caching by file identity.
 * Throws when the converter cannot produce an output file (no pictures,
 * unreadable input, missing Python, timeout).
 */
async function renderCgm(relPath, { format, picture, width }) {
  const abs = await sourceFile(index.root, relPath, 16*1024*1024);
  const stat = await fs.stat(abs);
  const key = crypto
    .createHash('sha1')
    .update([CGM_CACHE_VERSION, relPath, stat.mtimeMs, stat.size, format, picture, width ?? ''].join('\n'))
    .digest('hex');
  const ext = format === 'png' ? '.png' : '.svg';
  const cachePath = path.join(CGM_CACHE_DIR, key + ext);

  try {
    return { data: await fs.readFile(cachePath), mime: format === 'png' ? 'image/png' : 'image/svg+xml' };
  } catch {
    /* not cached yet */
  }

  const pending = cgmInFlight.get(key);
  if (pending) return pending;

  if(cgmInFlight.size>=3)throw new Error('Conversion capacity reached');
  const job = (async () => {
    await fs.mkdir(CGM_CACHE_DIR, { recursive: true });
    const args = ['-m', 'cgmkit', abs, '--picture', String(picture), `--${format}`, cachePath];
    if (width) args.push('--width', String(width));
    await runPython(args);
    return { data: await fs.readFile(cachePath), mime: format === 'png' ? 'image/png' : 'image/svg+xml' };
  })();
  cgmInFlight.set(key, job);
  try {
    return await job;
  } finally {
    cgmInFlight.delete(key);
  }
}

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/gu, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function cgmFallbackSvg(relPath, message) {
  const label = xmlEscape(path.basename(relPath));
  const detail = xmlEscape(String(message || 'conversion failed').slice(0, 200));
  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="170" viewBox="0 0 480 170">'
    + '<rect width="480" height="170" fill="#f7f7f7" stroke="#d8d8d8"/>'
    + '<text x="240" y="66" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#555">CGM preview unavailable</text>'
    + `<text x="240" y="92" text-anchor="middle" font-family="monospace" font-size="12" fill="#888">${label}</text>`
    + `<text x="240" y="118" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#b23">${detail}</text>`
    + '</svg>\n';
}

function sendSvg(res, status, text) {
  res.writeHead(status, {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(text),
  });
  res.end(text);
}

async function listCorpuses() {
  if (CORPUS_DIR) return [state.corpus];
  try {
    const entries = await fs.readdir(CORPUSES_DIR, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  } catch {
    return [];
  }
}

function corpusPath(name = state.corpus) {
  return CORPUS_DIR || path.join(CORPUSES_DIR, name);
}

function renderContext(record) {
  return {
    record,
    sourceLanguage: record?.language ?? {},
    resolveDm: (fields, options) => index.resolveDm(fields, options),
    resolvePm: (fields, options) => index.resolvePm(fields, options),
    resolveAsset: (identifier) => index.resolveAsset(identifier),
  };
}

async function handleApi(req, res, url) {
  const route = url.pathname;

  // Standalone viewer never trusts forwarded identity headers.
  if (route === '/api/me') return sendJson(res,200,null);
  if (route === '/api/corpuses') {
    return sendJson(res, 200, { corpuses: await listCorpuses(), current: state.corpus });
  }

  if (route === '/api/status') {
    return sendJson(res, 200, {
      corpus: state.corpus,
      informationHandling: informationHandling(process.env,state.corpus),
      cgmEnabled: CGM_ENABLED,
      status: state.status,
      progress: state.progress,
      error: state.error,
      stats: index?.stats() ?? null,
    });
  }

  if (state.status !== 'ready' || !index) {
    return sendJson(res, 503, {
      error: state.status === 'error' ? state.error : 'Corpus index is still being built',
      status: state.status,
      progress: state.progress,
    });
  }

  if (route === '/api/wingman/models') return sendJson(res,200,await wingman.models());
  if (route === '/api/wingman/research') {
    if(!sameOrigin(req))return sendJson(res,403,{error:'Cross-origin request rejected'});
    if(req.method!=='POST')return sendJson(res,405,{error:'POST required'});
    if(!String(req.headers['content-type']||'').startsWith('application/json'))return sendJson(res,415,{error:'JSON required'});
    let raw=''; for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>8192)return sendJson(res,413,{error:'Request too large'});}
    let input;try{input=JSON.parse(raw)}catch{return sendJson(res,400,{error:'Invalid JSON'});}
    if(!input||typeof input.question!=='string'||input.question.trim().length<2||input.question.length>1000)return sendJson(res,400,{error:'Question must contain 2–1000 characters'});
    return sendJson(res,200,await wingman.research(index,{question:input.question,category:typeof input.category==='string'?input.category.slice(0,80):'',endpoint:typeof input.endpoint==='string'?input.endpoint:'',allowModel:input.allowModel===true}));
  }
  if (route === '/api/stats') return sendJson(res, 200, index.stats());
  if (route === '/api/publications') return sendJson(res, 200, { publications: index.publications() });
  if (route === '/api/chapters') return sendJson(res, 200, { chapters: index.chapters() });

  if (route === '/api/search') {
    const result = index.search({
      q: url.searchParams.get('q') ?? '',
      chapter: url.searchParams.get('chapter') ?? '',
      category: url.searchParams.get('category') ?? '',
      limit: url.searchParams.get('limit') ?? 100,
      offset: url.searchParams.get('offset') ?? 0,
    });
    return sendJson(res, 200, result);
  }

  if (route === '/api/dm') {
    const rel = url.searchParams.get('path') ?? '';
    const record = index.entryByPath(rel);
    if (!record || record.kind !== 'dm') return sendJson(res, 404, { error: 'Data module not found' });
    let bytes;
    try {
      bytes = await fs.readFile(await sourceFile(index.root,record.path,8*1024*1024));
    } catch {
      return sendJson(res, 404, { error: 'Source file is no longer readable' });
    }
    const result = renderDm(bytes, renderContext(record));
    return sendJson(res, 200, { ...result, path: record.path });
  }

  if (route === '/api/pm') {
    const rel = url.searchParams.get('path') ?? '';
    const record = index.entryByPath(rel);
    if (!record || record.kind !== 'pm') return sendJson(res, 404, { error: 'Publication module not found' });
    let bytes;
    try {
      bytes = await fs.readFile(await sourceFile(index.root,record.path,8*1024*1024));
    } catch {
      return sendJson(res, 404, { error: 'Source file is no longer readable' });
    }
    const result = renderPm(bytes, renderContext(record));
    return sendJson(res, 200, { ...result, path: record.path });
  }

  if (route === '/api/cgm') {
    const rel = url.searchParams.get('path') ?? '';
    if (path.extname(rel).toLowerCase() !== '.cgm') {
      return sendJson(res, 400, { error: 'Not a CGM asset' });
    }
    const abs = path.resolve(index.root, rel);
    if (!within(index.root, abs)) return sendJson(res, 403, { error: 'Path escapes the corpus' });

    if (!CGM_ENABLED) return sendSvg(res, 200, cgmFallbackSvg(rel, 'Conversion deferred; source file remains available.'));
    const format = (url.searchParams.get('format') ?? 'svg').toLowerCase() === 'png' ? 'png' : 'svg';
    const picture = Math.max(0, Math.trunc(Number(url.searchParams.get('picture')) || 0));
    const rawWidth = Number(url.searchParams.get('width'));
    const width = Number.isFinite(rawWidth) && rawWidth > 0
      ? Math.min(Math.max(Math.trunc(rawWidth), 40), 8000)
      : undefined;

    let out;
    try {
      out = await renderCgm(rel, { format, picture, width });
    } catch (err) {
      console.error(`CGM conversion failed for ${rel}: ${err.message}`);
      return sendSvg(res, 200, cgmFallbackSvg(rel, err.message));
    }
    res.writeHead(200, {
      'Content-Type': out.mime,
      ...(out.mime==='image/svg+xml'?{'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"}:{}),
      'Cache-Control': 'private, no-store',
      'Content-Length': out.data.length,
    });
    return res.end(out.data);
  }

  if (route === '/api/asset') {
    const rel = url.searchParams.get('path') ?? '';
    const ext = path.extname(rel).toLowerCase();
    if (!ALLOWED_ASSET_EXT.has(ext)) return sendJson(res, 403, { error: 'Asset type not allowed' });
    const abs = path.resolve(index.root, rel);
    if (!within(index.root, abs)) return sendJson(res, 403, { error: 'Path escapes the corpus' });
    let data;
    try {
      data = await fs.readFile(await sourceFile(index.root,rel));
    } catch {
      return sendJson(res, 404, { error: 'Asset not found' });
    }
    const headers = {
      ...(ext==='.svg'?{'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox"}:{}),
      'Content-Type': MIME[ext] ?? 'application/octet-stream',
      'Cache-Control': 'private, no-store',
      'Content-Length': data.length,
    };
    if (url.searchParams.get('download') || !MIME[ext]) {
      headers['Content-Disposition'] = `attachment; filename="${path.basename(abs).replace(/"/gu, '')}"`;
    }
    res.writeHead(200, headers);
    return res.end(data);
  }

  return sendJson(res, 404, { error: 'Unknown API route' });
}

export async function handleRequest(req, res) {
  securityHeaders(res);
  try {
    const url = new URL(req.url, 'http://localhost');
    if(!['GET','HEAD'].includes(req.method)&&!(['/api/wingman/research','/acknowledgment'].includes(url.pathname)&&req.method==='POST'))return sendJson(res,405,{error:'Method not allowed'});
    if (url.pathname === '/acknowledgment') return await acknowledgmentRoute(req,res);
    if (url.pathname === '/healthz') {
      const ok = state.status === 'ready';
      return sendJson(res, ok ? 200 : 503, {
        status: state.status,

      });
    }
    if (url.pathname.startsWith('/api/')) {
      if (!acknowledgment.valid(req)) return sendJson(res,403,{error:'Access acknowledgment required'});
      return await handleApi(req,res,url);
    }
    if (['/','/index.html','/workspace','/workspace/','/workspace/index.html'].includes(url.pathname)&&!acknowledgment.valid(req)){
      res.writeHead(303,{'Location':'/acknowledgment','Cache-Control':'no-store'});return res.end();
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return sendText(res, 405, 'Method not allowed');
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return await sendFile(res, path.join(UI_DIR, 'index.html'));
    }
    if (url.pathname === '/workspace/' || url.pathname === '/workspace') {
      return await sendFile(res, path.join(UI_DIR, 'workspace', 'index.html'));
    }
    if (/^\/workspace\/assets\/[A-Za-z0-9_.-]+\.(js|css)$/u.test(url.pathname)) {
      return await sendFile(res, path.join(UI_DIR, 'workspace', 'assets', path.basename(url.pathname)));
    }
    if (/^\/workspace\/hero\/[A-Za-z0-9_-]+\.(?:png|webp|jpe?g)$/u.test(url.pathname)) {
      try { return await sendFile(res,path.join(UI_DIR,'workspace','hero',path.basename(url.pathname))); }
      catch (err) { if(err.code==='ENOENT')return sendText(res,404,'Hero asset not installed');throw err; }
    }
    if (url.pathname === '/desktop-fit.js') return sendFile(res, path.join(UI_DIR, 'desktop-fit.js'));
    if (url.pathname === '/app.js') return sendFile(res, path.join(UI_DIR, 'app.js'));
    if (url.pathname === '/styles.css') return sendFile(res, path.join(UI_DIR, 'styles.css'));
    if (url.pathname === '/favicon.ico') {
      res.writeHead(204);
      return res.end();
    }
    return sendText(res, 404, 'Not found');
  } catch (err) {
    console.error(err);
    return sendJson(res, 500, { error: 'Internal server error' });
  }
}

export async function boot() {
  const root = corpusPath();
  console.log(`Corpus root: ${root}`);
  console.log(`Cache directory: ${CACHE_DIR}`);
  try {
    const stat = await fs.stat(root);
    if (!stat.isDirectory()) throw new Error('Not a directory');
  } catch {
    state.status = 'error';
    state.error = CORPUS_DIR
      ? `Corpus directory not found: ${root} — mount the S1000D dump at ${CORPUS_DIR} and restart the container`
      : `Corpus directory not found: ${root}`;
    console.error(state.error);
    return;
  }
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    const probe = path.join(CACHE_DIR, `.write-test-${process.pid}`);
    await fs.writeFile(probe, '');
    await fs.rm(probe, { force: true });
  } catch {
    console.warn(`Cache directory is not writable: ${CACHE_DIR} — the index will be rebuilt on every start.`);
  }
  state.status = 'indexing';
  const idx = new CorpusIndex({
    root,
    name: state.corpus,
    cacheDir: CACHE_DIR,
    onProgress: (progress) => { state.progress = progress; },
  });
  try {
    const result = await idx.ensure({ force: FORCE_REINDEX });
    index = idx;
    state.status = 'ready';
    state.progress = { phase: 'ready', done: 1, total: 1 };
    console.log(`Index ${result.cached ? 'loaded from cache' : 'built'} for ${state.corpus}: `
      + `${idx.stats().dataModules} data modules, ${idx.stats().publications} publications, ${idx.assetCount} graphics.`);
    console.log(`Fingerprint ${result.fingerprint.slice(0, 12)} over ${result.fileCount} files in ${result.fingerprintMs} ms.`);
    if (result.unreadable) console.warn(`${result.unreadable} unreadable XML file(s) skipped.`);
    if (FORCE_REINDEX) console.log('FORCE_REINDEX set: cache bypassed.');
  } catch (err) {
    state.status = 'error';
    state.error = err.message || String(err);
    console.error('Indexing failed:', err);
  }
}

console.log('AFRL / 711 HPW / RHW');
console.log('November 2026');
console.log('Distribution C: U.S. Government Agencies and their Contractors');
console.log('');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const server = http.createServer(handleRequest);
server.listen(PORT, () => {
  console.log(`S1000D viewer listening on http://localhost:${PORT}`);
  console.log(`Corpus: ${state.corpus}`);
  boot();
});
}
