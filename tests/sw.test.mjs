import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
const scope='https://example.test/ivyord-open-travel/';
function fixture({failInstall=false}={}){
  const stores=new Map([['unrelated-cache',new Map()],['ivyord-open-travel-v1.0.0',new Map()]]), events={};
  const entry='ivyord-open-travel-v1.0.2';let claimed=false,skipped=false,fetches=0;
  const caches={async open(name){if(!stores.has(name))stores.set(name,new Map());const cache=stores.get(name);return {async addAll(reqs){for(const req of reqs){if(failInstall&&req.url.endsWith('app.mjs'))throw new Error('network');cache.set(req.url,req.url)}},async match(url){return cache.get(url)}}},async keys(){return [...stores.keys()]},async delete(key){return stores.delete(key)}};
  const c={URL,Request,caches,self:{registration:{scope},clients:{async claim(){claimed=true}},async skipWaiting(){skipped=true},addEventListener(key,handler){events[key]=handler}},fetch:async()=>{fetches++;throw new Error('offline')}};
  vm.runInNewContext(source,c);
  async function lifecycle(key){let p;events[key]({waitUntil(value){p=value}});await p}
  async function fetch(url,mode='cors',method='GET'){let p;events.fetch({request:{url,mode,method},respondWith(value){p=value}});return p?await p:undefined}
  return {stores,entry,lifecycle,fetch,get claimed(){return claimed},get skipped(){return skipped},get fetches(){return fetches}};
}
test('complete app-shell install, stale-cache cleanup scoped to app',async()=>{const f=fixture();await f.lifecycle('install');assert.equal(f.stores.get(f.entry).size,11);assert.ok(f.skipped);await f.lifecycle('activate');assert.ok(f.claimed);assert.deepEqual([...f.stores.keys()],['unrelated-cache',f.entry])});
test('failed precache leaves previous version intact and does not activate',async()=>{const f=fixture({failInstall:true});await assert.rejects(f.lifecycle('install'));assert.ok(f.stores.has('ivyord-open-travel-v1.0.0'));assert.equal(f.stores.has(f.entry),false);assert.equal(f.skipped,false)});
test('offline navigation and all assets, query URLs, no origin fetch',async()=>{const f=fixture();await f.lifecycle('install');await f.lifecycle('activate');for(const url of [scope,scope+'?offline=1',scope+'index.html?x=1'])assert.equal(await f.fetch(url,'navigate'),scope+'index.html');for(const file of ['styles.css','app.mjs','data.mjs','planner.mjs','i18n.mjs','locales/en.json','locales/bg.json','locales/de.json','manifest.webmanifest','icon.png'])assert.equal(await f.fetch(scope+file+'?v=1'),scope+file);assert.equal(f.fetches,0)});
test('external, non-GET and unrelated navigation bypass app cache',async()=>{const f=fixture();await f.lifecycle('install');for(const url of ['https://elsewhere.test/','https://example.test/other/','https://example.test/ivyord-open-travel/unknown'])assert.equal(await f.fetch(url,'navigate'),undefined);assert.equal(await f.fetch(scope+'app.mjs','cors','POST'),undefined)});
