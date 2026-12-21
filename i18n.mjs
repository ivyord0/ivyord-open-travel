// Interface dictionaries are maintained as flat JSON files. Load all supported
// languages before rendering so switching languages works even while offline.
const languages=['en','bg','de'];

async function readLocale(language){
  const url=new URL(`./locales/${language}.json`,import.meta.url);
  // Node's test runner reads checked-in files directly; the browser reads the
  // same-origin URLs, which the service worker precaches with the app shell.
  if(url.protocol==='file:'&&typeof process!=='undefined'&&process.versions?.node){
    const {readFile}=await import('node:fs/promises');
    return JSON.parse(await readFile(url,'utf8'));
  }
  const response=await fetch(url);
  if(!response.ok)throw new Error(`Could not load locale ${language}: ${response.status}`);
  return response.json();
}

export const translations=Object.fromEntries(
  await Promise.all(languages.map(async language=>[language,await readLocale(language)]))
);
