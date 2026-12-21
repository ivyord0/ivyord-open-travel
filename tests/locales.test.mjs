import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {translations} from '../i18n.mjs';

test('locale JSON files have the same complete keys and nonempty string values',async()=>{
  const keys=Object.keys(translations.en).sort();
  assert.ok(keys.length>=107,'The English interface must retain its existing keys');
  for(const lang of ['en','bg','de']){
    const dictionary=JSON.parse(await readFile(new URL(`../locales/${lang}.json`,import.meta.url),'utf8'));
    assert.deepEqual(Object.keys(dictionary).sort(),keys,lang);
    assert.deepEqual(translations[lang],dictionary,lang);
    for(const [key,value] of Object.entries(dictionary)){
      assert.equal(typeof value,'string',`${lang}.${key}`);
      assert.notEqual(value.trim(),'');
    }
  }
});
