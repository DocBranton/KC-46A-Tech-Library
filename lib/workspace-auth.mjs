// Server-only OAuth M2M. Credentials never enter browser responses.
export function workspaceTokenProvider({host='',clientId='',clientSecret='',token='',fetcher=fetch}={}){
 let origin;try{const u=new URL(host);if(u.protocol==='https:'&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash)origin=u.origin}catch{}
 let cached='',expires=0,pending;
 return async function getToken(){
  if(clientId&&clientSecret&&origin){
   if(cached&&Date.now()<expires)return cached;
   if(!pending)pending=(async()=>{
    const response=await fetcher(origin+'/oidc/v1/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(clientId+':'+clientSecret).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'client_credentials',scope:'all-apis'}),redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error('Workspace OAuth unavailable');
    const data=await response.json();
    if(typeof data.access_token!=='string'||!data.access_token||!Number.isFinite(Number(data.expires_in)))throw Error('Invalid OAuth response');
    cached=data.access_token;expires=Date.now()+Math.max(0,Number(data.expires_in)-60)*1000;return cached;
   })().finally(()=>{pending=undefined});
   return pending;
  }
  if(token&&origin)return token;
  throw Error('Workspace authentication not configured');
 };
}
