import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
const controller=await fs.readFile(new URL('../ui/desktop-fit.js',import.meta.url));
const html='<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><script src="/desktop-fit.js"></script><style>*{box-sizing:border-box}body{margin:0}header{height:80px}main{display:grid;grid-template-columns:300px minmax(0,1fr) 360px}main>*{min-height:300px}</style></head><body><header>Desktop Fit fixture</header><main><aside>Explorer</aside><article>Content</article><aside>Wingman</aside></main></body></html>';
const server=http.createServer((req,res)=>{res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'");if(req.url==='/desktop-fit.js'){res.setHeader('Content-Type','application/javascript');res.end(controller)}else{res.setHeader('Content-Type','text/html');res.end(html)}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
await fs.mkdir('screenshots',{recursive:true});
try {
 for(const [name,engine] of Object.entries({chromium,webkit})){
  const browser=await engine.launch();
  try{
   for(const [orientation,viewport] of Object.entries({portrait:{width:390,height:844},landscape:{width:844,height:390}})){
    const context=await browser.newContext({viewport,screen:viewport,isMobile:true,hasTouch:true,deviceScaleFactor:3});
    try{
     const page=await context.newPage();
     await page.goto(url);
     const g=await page.evaluate(()=>({layout:document.documentElement.clientWidth,visible:visualViewport.width,scale:visualViewport.scale,screen:screen.width,meta:document.querySelector('meta').content,overflow:document.documentElement.scrollWidth,columns:[...document.querySelector('main').children].map(e=>e.getBoundingClientRect().x)}));
     console.log(name,orientation,JSON.stringify(g));
     await page.screenshot({path:'screenshots/desktop-fit-fixture-'+name+'-'+orientation+'.png'});
     assert.ok(g.layout>=1919&&g.layout<=1922,'Desktop canvas');
     assert.ok(g.visible>=g.layout*.99,'Full initial width');
     assert.ok(g.scale<1&&g.overflow<=g.layout+2,'Scaled without horizontal overflow');
     assert.ok(g.columns[0]<g.columns[1]&&g.columns[1]<g.columns[2],'Three columns');
     assert.match(g.meta,/user-scalable=yes/);
    }finally{await context.close()}
   }
   const desktop=await browser.newPage({viewport:{width:3440,height:1440}});
   await desktop.goto(url);
   assert.equal(await desktop.evaluate(()=>document.documentElement.clientWidth),3440);
   assert.equal(await desktop.locator('meta[name=viewport]').getAttribute('content'),'width=device-width, initial-scale=1');
   await desktop.close();
  }finally{await browser.close()}
 }
}finally{server.close()}
