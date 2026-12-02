import fs from 'node:fs/promises';
import path from 'node:path';
export function inside(root,target){const rel=path.relative(root,target);return rel!==''&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel)}
export async function sourceFile(root,relative,maxBytes=32*1024*1024){
 if(typeof relative!=='string'||!relative||relative.includes('\0')||path.isAbsolute(relative))throw Error('Invalid source path');
 const base=await fs.realpath(root), candidate=path.resolve(base,relative);
 if(!inside(base,candidate))throw Error('Source outside corpus');
 const actual=await fs.realpath(candidate);
 if(!inside(base,actual))throw Error('Source outside corpus');
 const stat=await fs.stat(actual);
 if(!stat.isFile()||stat.size>maxBytes)throw Error('Source unavailable or exceeds limit');
 return actual;
}
export function securityHeaders(res){
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
}
export function sameOrigin(req,appUrl=process.env.DATABRICKS_APP_URL){
 if(req.headers['sec-fetch-site']==='cross-site')return false;
 if(appUrl){
  // Use the platform-provided canonical public URL, never a client-controlled forwarded header.
  try{const expected=new URL(appUrl);return expected.protocol==='https:'&&typeof req.headers.origin==='string'&&req.headers.origin===expected.origin}catch{return false}
 }
 if(!req.headers.origin)return true;
 try{return new URL(req.headers.origin).host===req.headers.host}catch{return false}
}
