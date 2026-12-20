import test from 'node:test';
import assert from 'node:assert/strict';
import {destinations,checklistIds} from '../data.mjs';
import {translations} from '../i18n.mjs';
import {searchDestinations,validateTrip,newTrip,budget,buildItinerary,isDate,dateAt} from '../planner.mjs';

test('56 unique destinations, 168 attraction suggestions, three languages',()=>{assert.equal(destinations.length,56);assert.equal(new Set(destinations.map(d=>d.id)).size,56);assert.equal(destinations.flatMap(d=>d.sights).length,168);for(const d of destinations)for(const l of ['en','bg','de'])assert.ok(d.name[l]&&d.country[l]);for(const l of ['en','bg','de'])assert.deepEqual(Object.keys(translations[l]).sort(),Object.keys(translations.en).sort())});

test('multilingual and accent-insensitive search',()=>{
  assert.ok(searchDestinations('Варна').some(d=>d.id==='varna'));
  assert.ok(searchDestinations('munchen').some(d=>d.id==='munich'));
  assert.ok(searchDestinations('France').some(d=>d.id==='paris'));

  // Kraków should be found when searching without the accent.
  assert.ok(searchDestinations('krakow').some(d=>d.id==='krakow'));

  // Belém Tower should match a search without the accent.
  assert.ok(searchDestinations('Belem Tower').some(d=>d.id==='lisbon'));

  // A diacritic search must still respect the selected region.
  assert.equal(searchDestinations('Kraków','asia').length,0);

  assert.equal(searchDestinations('zzzzz').length,0);
});

test('region filter',()=>{const a=searchDestinations('','asia');assert.ok(a.length>0&&a.every(d=>d.region==='asia'));assert.equal(searchDestinations('Varna','asia').length,0)});

test('budget: accommodation per group/night, daily costs per person',()=>{const b=budget({...newTrip(),days:4,people:2,stay:60,food:25,activities:10,localTransport:5,travel:200});assert.deepEqual(b,{stay:180,food:200,activities:80,localTransport:40,travel:200,total:700,perPerson:350})});

test('one-day trips have no overnight cost',()=>{assert.equal(budget({...newTrip(),days:1}).stay,0)});

test('date validation, leap year and DST-independent dates',()=>{assert.ok(isDate('2028-02-29'));assert.equal(isDate('2027-02-29'),false);assert.equal(dateAt('2026-03-28',2),'2026-03-30');assert.equal(dateAt('2026-12-31',1),'2027-01-01')});

test('one through thirty day itineraries',()=>{for(const d of destinations)for(let days=1;days<=30;days++){const t={...newTrip(),destination:d.id,start:'2026-12-20',days};const a=buildItinerary(t);assert.equal(a.length,days);assert.equal(a[0].sight,d.sights[0]);assert.equal(a.at(-1).date,dateAt(t.start,days-1))}});

test('import validation bounds and strips unexpected fields',()=>{const t=validateTrip({...newTrip(),days:999,people:0,stay:-5,checked:['documents','bad'],completed:[1,1,39],notes:{1:'x'.repeat(1700),bad:'x'},unexpected:'secret'});assert.equal(t.days,30);assert.equal(t.people,1);assert.equal(t.stay,0);assert.deepEqual(t.checked,['documents']);assert.deepEqual(t.completed,[1]);assert.equal(t.notes[1].length,1500);assert.equal(t.unexpected,undefined)});

test('invalid trip and dates rejected',()=>{assert.throws(()=>validateTrip({destination:'unknown',start:'2026-12-20'}));assert.throws(()=>validateTrip({...newTrip(),start:'2026-02-30'}));assert.throws(()=>validateTrip(null))});

test('JSON round trip and checklist/notes retained',()=>{const t={...newTrip(),checked:checklistIds,notes:{1:'custom plan'},completed:[1]};assert.deepEqual(validateTrip(JSON.parse(JSON.stringify(t))),t)});