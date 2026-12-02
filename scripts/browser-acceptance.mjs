import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
await fs.mkdir('screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:3440,height:1440},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8000/workspace/');
 await page.getByRole('heading',{name:'Discover. Understand. Verify.'}).waitFor();
 await page.getByText('Synthetic demonstration only', {exact:false}).waitFor();
 await page.screenshot({path:'screenshots/01-mission-overview.png',fullPage:true});
 await page.locator('main').getByRole('link',{name:'SIMR',exact:false}).click();
 await page.locator('main .result').first().waitFor();
 await page.screenshot({path:'screenshots/02-publication-search.png',fullPage:true});
 await page.locator('main .result').first().click();
 await page.locator('main article').waitFor();
 await page.locator('main article img').first().waitFor();
 await page.locator('main article img').first().evaluate(img=>img.decode());
 await page.screenshot({path:'screenshots/03-technical-document.png',fullPage:true});
 await page.getByRole('searchbox',{name:'Find evidence'}).count().then(async n=>{if(n)await page.getByRole('searchbox',{name:'Find evidence'}).fill('Fictional');else await page.getByLabel('Find evidence').fill('Fictional')});
 await page.getByRole('button',{name:'Find evidence'}).click();
 await page.locator('.evidence .result').first().waitFor();
 await page.screenshot({path:'screenshots/04-evidence-discovery.png',fullPage:true});
 assert.deepEqual(errors,[]);
} finally {await browser.close()}
