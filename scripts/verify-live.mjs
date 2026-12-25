import { readFileSync } from 'node:fs';
const expected = JSON.parse(readFileSync('out/version.json','utf8'));
const base = process.argv[2] || 'https://land-layout-record.prabhudev-kp74.workers.dev/';
const url = new URL('version.json', base);
url.searchParams.set('verify', String(Date.now()));
const resp = await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000)});
if (!resp.ok) throw new Error('Live version endpoint returned HTTP ' + resp.status);
const actual = await resp.json();
if (actual.version !== expected.version || actual.commit !== expected.commit || actual.builtAt !== expected.builtAt) {
  // Independent builds of the same commit have different timestamps: accept same commit, but not a missing one.
  if (!expected.commit || actual.version !== expected.version || actual.commit !== expected.commit) throw new Error('Live version/commit differs from expected build');
}
const home = new URL(base); home.searchParams.set('verify', String(Date.now()));
const page = await fetch(home,{cache:'no-store',signal:AbortSignal.timeout(20000)});
const html = await page.text();
if (!page.ok || !html.includes('v' + expected.version) || !html.includes(expected.commit?.slice(0,12) || 'local')) throw new Error('Live footer verification failed');
console.log('Live version and footer verified:', actual.version, actual.commit);
