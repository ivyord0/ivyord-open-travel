import {destinations,languages,checklistIds} from './data.mjs';
export const VERSION='1.0.0';
export function normalize(value){return String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim()}
export function searchDestinations(query='',region='all'){
  const q=normalize(query);
  return destinations.filter(d=>(region==='all'||d.region===region)&&normalize([d.id,...Object.values(d.name),...Object.values(d.country),...d.sights].join(' ')).includes(q));
}
export function localDate(value=new Date()){return [value.getFullYear(),String(value.getMonth()+1).padStart(2,'0'),String(value.getDate()).padStart(2,'0')].join('-')}
export function isDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
export function dateAt(start,index){if(!isDate(start)) return '';const d=new Date(start+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+index);return d.toISOString().slice(0,10)}
function num(x,min,max,fallback,integer=false){if(x===null||x===''||typeof x==='boolean')return fallback;const n=Number(x);if(!Number.isFinite(n))return fallback;const bounded=Math.min(max,Math.max(min,n));return integer?Math.round(bounded):bounded}
const categoryKeys=['food','activities','localTransport'];
export function newTrip(){return {version:VERSION,language:'bg',theme:'system',destination:'varna',start:localDate(),days:3,people:1,stay:60,food:25,activities:15,localTransport:10,travel:0,notes:{},checked:[],completed:[]}}
export function validateTrip(value){
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid trip');
  const defaults=newTrip();
  if(!destinations.some(d=>d.id===value.destination))throw new Error('Unknown destination');
  if(!isDate(value.start)||Number(value.start.slice(0,4))<1900||Number(value.start.slice(0,4))>2200)throw new Error('Invalid date');
  const t={...defaults,destination:value.destination,start:value.start,language:languages.includes(value.language)?value.language:defaults.language,theme:['light','dark','system'].includes(value.theme)?value.theme:defaults.theme};
  t.days=num(value.days,1,30,defaults.days,true); t.people=num(value.people,1,20,defaults.people,true);
  for(const key of ['stay',...categoryKeys,'travel'])t[key]=num(value[key],0,100000,defaults[key]);
  t.notes={};
  if(value.notes&&typeof value.notes==='object')for(let i=1;i<=30;i++){const note=value.notes[i];if(typeof note==='string')t.notes[i]=note.slice(0,1500)}
  t.checked=checklistIds.filter(id=>Array.isArray(value.checked)&&value.checked.includes(id));
  t.completed=Array.from({length:t.days},(_,i)=>i+1).filter(id=>Array.isArray(value.completed)&&value.completed.includes(id));
  return t;
}
export function budget(t){
  const stay=(t.days-1)*t.stay,food=t.days*t.people*t.food,activities=t.days*t.people*t.activities,localTransport=t.days*t.people*t.localTransport,travel=t.travel;
  const total=stay+food+activities+localTransport+travel;
  return {stay,food,activities,localTransport,travel,total,perPerson:total/t.people};
}
export function buildItinerary(t){
  const d=destinations.find(d=>d.id===t.destination);if(!d)throw new Error('Unknown destination');
  const extra=['neighborhood','culture','nature','food','free','daytrip','rest'];
  return Array.from({length:t.days},(_,i)=>({day:i+1,date:dateAt(t.start,i),kind:i<d.sights.length?'sight':i===t.days-1?'departure':extra[(i-d.sights.length)%extra.length],sight:d.sights[i]??null,note:t.notes[i+1]??'',complete:t.completed.includes(i+1)}));
}
