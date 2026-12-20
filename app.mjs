import {destinations,checklistIds} from './data.mjs';
import {translations} from './i18n.mjs';
import {newTrip,validateTrip,searchDestinations,budget,buildItinerary,isDate,dateAt} from './planner.mjs';
const $=id=>document.getElementById(id);
const storageKey='ivyord-open-travel-v1';
let trip=newTrip(),visible=10,storageAvailable=true,offlineState='offlinePreparing',lastOnline;
try{const saved=localStorage.getItem(storageKey);if(saved)trip=validateTrip(JSON.parse(saved))}catch{storageAvailable=false}
const tr=key=>translations[trip.language][key]??key;
const counted=(n,singular,plural)=>`${n} ${tr(n===1?singular:plural)}`;
const locale=()=>({bg:'bg-BG',de:'de-DE',en:'en-GB'})[trip.language];
const money=amount=>new Intl.NumberFormat(locale(),{style:'currency',currency:'EUR'}).format(amount);
const formatted=date=>new Intl.DateTimeFormat(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
function make(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function status(key){$('status').textContent=tr(key)}
function save(announce=false){try{localStorage.setItem(storageKey,JSON.stringify(trip));storageAvailable=true;if(announce)status('saved')}catch{storageAvailable=false;status('storageError')}}
function mapUrl(query){return 'https://www.openstreetmap.org/search?query='+encodeURIComponent(query)}
function city(){return destinations.find(d=>d.id===trip.destination)}
function applyTranslations(){
  document.documentElement.lang=trip.language;
  document.documentElement.dataset.theme=trip.theme;
  document.querySelectorAll('[data-t]').forEach(n=>n.textContent=tr(n.dataset.t));
  document.querySelectorAll('[data-placeholder]').forEach(n=>n.placeholder=tr(n.dataset.placeholder));
  $('language').value=trip.language;$('theme').value=trip.theme;
  $('navigation').setAttribute('aria-label',tr('navigation'));
  $('durations').setAttribute('aria-label',tr('duration'));
  $('progressBar').setAttribute('aria-label',tr('checklist'));
  $('destinationList').setAttribute('aria-label',tr('destinationList'));
}
function updateNetwork(){const online=navigator.onLine;lastOnline=online;$('network').textContent=tr(online?'online':'offline');$('network').classList.toggle('is-offline',!online);$('offlineStatus').textContent=tr(offlineState)}
function renderDestinations(){
  const found=searchDestinations($('query').value,$('region').value);
  $('results').textContent=counted(found.length,'oneDestination','results');$('destinationList').replaceChildren();$('more').hidden=found.length<=visible;
  if(!found.length){$('destinationList').append(make('p','muted small',tr('noResults')));return}
  for(const d of found.slice(0,visible)){
    const card=make('div','destination-card'+(d.id===trip.destination?' active':''));card.setAttribute('role','listitem');
    const info=make('div');info.append(make('div','city',d.name[trip.language]),make('div','country',d.country[trip.language]));
    const button=make('button','button '+(d.id===trip.destination?'gold':'subtle'),tr(d.id===trip.destination?'selected':'choose'));button.type='button';button.dataset.destination=d.id;
    button.setAttribute('aria-label',tr('choose')+' — '+d.name[trip.language]);button.setAttribute('aria-pressed',String(d.id===trip.destination));
    button.onclick=()=>{
      if(d.id!==trip.destination){trip.destination=d.id;trip.completed=[];save(true);renderAll()}
      $('planner').scrollIntoView({block:'start'});$('cityName').setAttribute('tabindex','-1');$('cityName').focus({preventScroll:true});
    };
    card.append(info,button);$('destinationList').append(card)
  }
}
function renderTrip(){
  const d=city();$('cityName').textContent=d.name[trip.language];$('cityCountry').textContent=d.country[trip.language];
  $('cityMap').href=mapUrl(d.name.en+', '+d.country.en);
  for(const key of ['start','days','people','stay','food','activities','localTransport','travel'])$(key).value=trip[key];
  $('durations').replaceChildren();
  for(const n of [1,3,7,14,30]){const btn=make('button','pill',counted(n,'oneDay','daysLabel'));btn.type='button';btn.setAttribute('aria-pressed',String(trip.days===n));btn.onclick=()=>{trip.days=n;trip=validateTrip(trip);save(true);renderAll();const current=[...$('durations').children].find(x=>x.textContent===btn.textContent);current?.focus()};$('durations').append(btn)}
  renderItinerary();
}
function renderItinerary(){
  const list=$('itinerary');list.replaceChildren();const d=city();
  for(const item of buildItinerary(trip)){
    const article=make('article','day-card'+(item.complete?' complete':''));const index=make('div','day-index');
    const time=make('time','',formatted(item.date));time.dateTime=item.date;index.append(make('strong','',tr('day')+' '+item.day),time);
    const body=make('div','day-body');const title=make('div','day-title');
    const heading=make('div');heading.append(make('h3','',item.kind==='sight'?item.sight:tr(item.kind)));
    if(item.sight){const link=make('a','',tr('map')+' ↗');link.href=mapUrl(item.sight+', '+d.name.en+', '+d.country.en);link.target='_blank';link.rel='noopener noreferrer';heading.append(link)}
    const done=make('label','complete-label'),c=make('input');c.type='checkbox';c.checked=item.complete;c.setAttribute('aria-label',tr('day')+' '+item.day+' — '+tr('done'));done.append(c,document.createTextNode(tr('done')));
    c.onchange=()=>{trip.completed=c.checked?[...new Set([...trip.completed,item.day])]:trip.completed.filter(n=>n!==item.day);article.classList.toggle('complete',c.checked);save(true);renderMetrics()};
    title.append(heading,done);
    const label=make('label');label.append(make('span','sr-only',tr('day')+' '+item.day+' — '+tr('note')));const note=make('textarea');note.rows=2;note.maxLength=1500;note.placeholder=tr('note');note.value=item.note;note.dataset.day=item.day;
    const printable=make('p','print-note',note.value);note.oninput=()=>{trip.notes[item.day]=note.value;printable.textContent=note.value;save(true)};label.append(note);body.append(title,label,printable);article.append(index,body);list.append(article)
  }
}
function renderBudget(){
  const b=budget(trip);$('total').textContent=money(b.total);$('perPerson').textContent=money(b.perPerson);$('breakdown').replaceChildren();
  for(const key of ['stay','food','activities','localTransport','travel']){
    const row=make('div','cost-row');const label=make('div','cost-label');label.append(make('span','',tr(key+'Short')),make('strong','',money(b[key])));const bar=make('div','cost-bar');bar.setAttribute('aria-hidden','true');const fill=make('div');fill.style.width=(b.total?Math.min(100,b[key]/b.total*100):0)+'%';bar.append(fill);row.append(label,bar);$('breakdown').append(row)
  }
}
function renderChecks(){
  $('checks').replaceChildren();
  for(const key of checklistIds){const label=make('label','check');const c=make('input');c.type='checkbox';c.checked=trip.checked.includes(key);c.dataset.check=key;label.append(c,make('span','',tr(key==='stay'?'stayCheck':key)));c.onchange=()=>{trip.checked=c.checked?[...new Set([...trip.checked,key])]:trip.checked.filter(x=>x!==key);save(true);renderMetrics()};$('checks').append(label)}
}
function renderMetrics(){
  const d=city();$('heroDestination').textContent=d.name[trip.language]+', '+d.country[trip.language];$('heroDates').textContent=formatted(trip.start)+' – '+formatted(dateAt(trip.start,trip.days-1))+' · '+counted(trip.days,'oneDay','daysLabel')+' / '+counted(trip.days-1,'oneNight','nights');
  $('heroTotal').textContent=money(budget(trip).total);$('heroCheck').textContent=trip.checked.length+'/'+checklistIds.length;$('checkProgress').textContent=trip.checked.length+'/'+checklistIds.length;$('progressBar').value=trip.checked.length;$('tripProgress').textContent=trip.completed.length+'/'+trip.days+' '+tr('countDone')
}
function renderAll(){applyTranslations();renderDestinations();renderTrip();renderBudget();renderChecks();renderMetrics();updateNetwork();status(storageAvailable?'saved':'storageError')}
$('language').onchange=()=>{trip.language=$('language').value;save();renderAll()};
$('theme').onchange=()=>{trip.theme=$('theme').value;document.documentElement.dataset.theme=trip.theme;save(true)};
$('query').oninput=()=>{visible=10;renderDestinations()};$('region').onchange=()=>{visible=10;renderDestinations()};$('more').onclick=()=>{visible+=10;renderDestinations()};
$('start').onchange=()=>{const v=$('start').value;if(!isDate(v)||v<'1900-01-01'||v>'2200-12-31'){$('start').value=trip.start;status('dateError');return}if(v!==trip.start){trip.start=v;trip.completed=[]}save(true);renderItinerary();renderMetrics()};
for(const key of ['days','people','stay','food','activities','localTransport','travel']){
  $(key).onchange=()=>{const value=$(key).value;if(value!==''){trip=validateTrip({...trip,[key]:value});save(true)}$(key).value=trip[key];if(key==='days')renderTrip();renderBudget();renderMetrics()};
}
$('export').onclick=()=>{const raw=JSON.stringify(trip,null,2);const blob=new Blob([raw],{type:'application/json'});const url=URL.createObjectURL(blob);const a=make('a');a.href=url;a.download='ivyord-trip-'+trip.destination+'-'+trip.start+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status('exported')};
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;try{if(f.size>1000000)throw new Error('size');const next=validateTrip(JSON.parse(await f.text()));if(confirm(tr('importConfirm'))){trip=next;save();renderAll();status(storageAvailable?'imported':'storageError')}}catch{status('importError')}finally{$('file').value=''}};
$('reset').onclick=()=>{if(confirm(tr('resetConfirm'))){trip={...newTrip(),language:trip.language,theme:trip.theme};$('query').value='';$('region').value='all';visible=10;save();renderAll()}};
$('print').onclick=()=>window.print();
window.addEventListener('online',updateNetwork);window.addEventListener('offline',updateNetwork);
// Some browsers miss connectivity events while a tab is suspended or returning online.
window.addEventListener('focus',updateNetwork);window.addEventListener('pageshow',updateNetwork);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateNetwork()});
setInterval(()=>{if(navigator.onLine!==lastOnline)updateNetwork()},2000);
save();renderAll();
if ('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:') {
  const refreshOffline=()=>{offlineState=navigator.serviceWorker.controller?'offlineReady':'offlinePreparing';updateNetwork()};
  navigator.serviceWorker.addEventListener('controllerchange',refreshOffline);
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(refreshOffline).catch(()=>{offlineState='offlineUnavailable';updateNetwork()});
  // Failed installs may not reject the registration promise; never report ready unless this page is controlled.
  setTimeout(()=>{if(!navigator.serviceWorker.controller){offlineState='offlineUnavailable';updateNetwork()}},15000);
} else {offlineState='offlineUnavailable';updateNetwork()}
