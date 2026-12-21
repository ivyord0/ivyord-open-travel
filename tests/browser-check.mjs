// Run with `npm install --no-save --package-lock=false playwright@1.58.2`
// and `npx playwright install --with-deps chromium firefox webkit`.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,firefox,webkit} from 'playwright';
import {translations} from '../i18n.mjs';
import {newTrip,budget} from '../planner.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const prefix='/ivyord-open-travel/';
const engine=process.env.BROWSER||'chromium';
const browsers={chromium,firefox,webkit};
assert.ok(browsers[engine],`Unknown browser ${engine}`);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.json':'application/json; charset=utf-8'};
let requests=0,blocked=false;
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1');
  if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  if(!url.pathname.endsWith('/sw.js'))requests++;
  if(blocked){res.writeHead(503).end('Simulated unavailable server');return}
  const rel=url.pathname.slice(prefix.length)||'index.html';
  if(!/^[a-zA-Z0-9._-]+$/.test(rel)&&!/^locales\/(en|bg|de)\.json$/.test(rel)){res.writeHead(404).end();return}
  try {const bytes=await readFile(path.join(root,rel));res.writeHead(200,{'Content-Type':types[path.extname(rel)]||'application/octet-stream','Cache-Control':'no-store'}).end(bytes)}
  catch {res.writeHead(404).end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=`http://127.0.0.1:${server.address().port}${prefix}`;
let browser;
const out=path.join(root,'browser-results',engine);
await mkdir(out,{recursive:true});
try {
  browser=await browsers[engine].launch({headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,colorScheme:'light'});
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const txt=async(s)=>await page.locator(s).innerText();
  const fill=async(s,value)=>{await page.locator(s).fill(String(value));await page.locator(s).press('Tab')};
  const language=async(l)=>{await page.locator('#language').selectOption(l);assert.equal(await page.locator('html').getAttribute('lang'),l)};
  const expectText=async(s,value)=>{try{await page.waitForFunction(({s,value})=>document.querySelector(s)?.innerText.trim()===value,{s,value})}catch(err){throw new Error(`${s}: expected ${JSON.stringify(value)}, got ${JSON.stringify(await txt(s).catch(()=>null))}`,{cause:err})}assert.equal((await txt(s)).trim(),value,s)};
  const waitReady=()=>page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:25000});
  const checkLayout=async(w,l,t)=>{
    const issues=await page.evaluate(()=>{
      const limit=document.documentElement.clientWidth, result=[];
      if(document.documentElement.scrollWidth>limit+1)result.push(`document (${document.documentElement.scrollWidth}>${limit})`);
      for(const el of document.querySelectorAll('.panel,.hero,.hero-summary,.destination-card,.day-card,.day-title,.day-body, h1,h2,h3,.button,.pill,input:not([type=hidden]),select,textarea,.preferences,.actions,.budget-summary,.check')){
        if(!el.getClientRects().length)continue;const r=el.getBoundingClientRect();
        if(r.left< -1||r.right>limit+1)result.push(`${el.id||el.className||el.tagName}: ${Math.round(r.left)}..${Math.round(r.right)}`);
        if(!el.matches('input,select,textarea')&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+2)result.push(`${el.id||el.className||el.tagName} internal overflow (${el.scrollWidth}>${el.clientWidth})`);
      }return result.slice(0,20);
    });
    assert.deepEqual(issues,[],`${engine}: ${w}px, ${l}, ${t}`);
  };
  await page.goto(url);await page.locator('#cityName').waitFor({state:'visible'});await expectText('#cityName','Варна');await waitReady();
  await page.waitForFunction(()=>document.querySelector('#offlineStatus').textContent.includes('Достъпно офлайн'));
  await fill('#query','zzzzzz');await expectText('#results','0 дестинации');
  await page.locator('#region').selectOption('asia');await fill('#query','Paris');await expectText('#results','0 дестинации');
  await page.locator('#region').selectOption('all');await expectText('#results','1 дестинация');await page.locator('[data-destination=paris]').click();await expectText('#cityName','Париж');
  await fill('#query','');await page.locator('#more').click();assert.equal(await page.locator('.destination-card').count(),20);
  await fill('#query','Abu Dhabi');await page.locator('[data-destination=abu-dhabi]').click();
  for(const days of [1,3,7,14,30]){await page.locator(`#durations button:nth-child(${[1,3,7,14,30].indexOf(days)+1})`).click();assert.equal(await page.locator('.day-card').count(),days)}
  await fill('#start','2027-01-15');await fill('#people',20);await fill('#stay',100000);await fill('#food',100000);await fill('#activities',100000);await fill('#localTransport',100000);await fill('#travel',100000);
  await page.locator('textarea[data-day="1"]').fill('First note\nSecond line – офлайн');await page.locator('.day-card input[type=checkbox]').first().check();await page.locator('[data-check=documents]').check();
  for(const l of ['bg','en','de']){
    await language(l);
    await fill('#query','');
    for(const w of [320,360,375,390,430,768,1024,1280,1440]){
      await page.setViewportSize({width:w,height:844});
      for(const theme of ['light','dark']){
        await page.locator('#theme').selectOption(theme);await checkLayout(w,l,theme);
        if(theme==='light'&&[320,390,1440].includes(w)){await page.locator('h1').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,`${l}-${w}.png`)});}
      }
      console.log(`PASS ${engine}: ${w}px ${l} light/dark`);
    }
  }
  await page.locator('#theme').selectOption('system');assert.equal(await page.locator('html').getAttribute('data-theme'),'system');
  await page.emulateMedia({colorScheme:'dark'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'dark');await page.emulateMedia({colorScheme:'light'});
  await language('en');await page.setViewportSize({width:390,height:844});
  await fill('#people',2);await fill('#stay',60);await fill('#food',25);await fill('#activities',10);await fill('#localTransport',5);await fill('#travel',200);
  await fill('#days',4);assert.equal(await page.locator('.day-card').count(),4);await expectText('#total',new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR'}).format(700));
  await page.locator('#durations button').first().click();assert.ok((await txt('#heroDates')).includes('1 day / 0 nights'));await expectText('#total','€280.00');
  await page.locator('#durations button:nth-child(3)').click();
  let original=JSON.parse(await page.evaluate(()=>localStorage.getItem('ivyord-open-travel-v1')));
  assert.equal(original.notes[1],'First note\nSecond line – офлайн');assert.deepEqual(original.completed,[1]);assert.deepEqual(original.checked,['documents']);
  // All engines verify the app shell while the origin refuses every request. Chromium and Firefox also emulate offline navigation.
  // Playwright's Linux WebKit offline emulation returned an internal error on reload; test the actual cache against an unavailable origin instead.
  if(engine==='webkit'){await context.setOffline(true);await expectText('#network',translations.en.offline);await context.setOffline(false);await expectText('#network',translations.en.online);console.log('WebKit: offline/online indicator verified; offline shell tested with unavailable origin, not setOffline navigation.')}
  const before=requests;blocked=true;if(engine!=='webkit')await context.setOffline(true);
  const expectedNetwork=()=>translations.en[engine==='webkit'?'online':'offline'];
  await page.reload({waitUntil:'load'});await expectText('#network',expectedNetwork());await expectText('#cityName','Abu Dhabi');
  assert.equal(await page.locator('textarea[data-day="1"]').inputValue(),original.notes[1]);assert.ok(await page.locator('[data-check=documents]').isChecked());
  await page.goto(`${url}?offline=1`,{waitUntil:'load'});await expectText('#network',expectedNetwork());await waitReady();
  await language('bg');await page.locator('#region').selectOption('europe');await fill('#query','Рим');await page.locator('[data-destination=rome]').click();await expectText('#cityName','Рим');
  await fill('#start','2027-02-01');await fill('#days',30);assert.equal(await page.locator('.day-card').count(),30);
  await fill('#people',3);await fill('#food',20);await page.locator('textarea[data-day="30"]').fill('Offline note\nЗапазено');await page.locator('.day-card input[type=checkbox]').last().check();await page.locator('[data-check=insurance]').check();
  await language('de');await page.locator('#theme').selectOption('dark');
  original=JSON.parse(await page.evaluate(()=>localStorage.getItem('ivyord-open-travel-v1')));
  assert.equal(original.days,30);assert.equal(original.notes[30],'Offline note\nЗапазено');assert.ok(original.checked.includes('insurance'));assert.ok(original.completed.includes(30));
  const expected=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(budget(original).total);await expectText('#total',expected);
  const download=page.waitForEvent('download');await page.locator('#export').click();const saved=await download;const exported=JSON.parse(await readFile(await saved.path(),'utf8'));assert.deepEqual(exported,original);
  page.once('dialog',d=>d.accept());await page.locator('#reset').click();await expectText('#cityName','Warna');
  page.once('dialog',d=>d.accept());await page.locator('#file').setInputFiles({name:'trip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});await expectText('#status',translations.de.imported);
  assert.deepEqual(JSON.parse(await page.evaluate(()=>localStorage.getItem('ivyord-open-travel-v1'))),original);
  await page.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{not JSON')});await expectText('#status',translations.de.importError);
  await page.locator('#file').setInputFiles({name:'large.json',mimeType:'application/json',buffer:Buffer.alloc(1000001,'x')});await expectText('#status',translations.de.importError);
  await page.reload();await expectText('#cityName','Rom');assert.equal(await page.locator('textarea[data-day="30"]').inputValue(),'Offline note\nЗапазено');
  await page.emulateMedia({media:'print'});assert.equal(await page.locator('.print-note').last().innerText(),'Offline note\nЗапазено');assert.equal(await page.locator('textarea[data-day="30"]').isVisible(),false);await page.emulateMedia({media:'screen'});
  assert.equal(requests,before,'App shell must not make origin requests while offline');
  blocked=false;if(engine!=='webkit')await context.setOffline(false);await page.waitForFunction(()=>navigator.onLine);await expectText('#network',translations.de.online);
  assert.deepEqual(errors,[],'No uncaught JavaScript errors');
  console.log(`PASS ${engine}: 54 viewport/language/theme combinations; ${engine==='webkit'?'unavailable-origin':'true offline'} reload, query URL, edit, search, 30 days, budget, checklist, export/import/reset, print styles and reconnection.`);
  await context.close();
} finally {if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
