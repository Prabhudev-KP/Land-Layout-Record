import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join } from 'node:path';
import { buildMetadata } from './version.mjs';
import { checkPrivacy } from './privacy.mjs';
import { createHash } from 'node:crypto';

checkPrivacy();
const expected = buildMetadata();
const actual = JSON.parse(readFileSync('out/version.json', 'utf8'));
if (actual.version !== expected.version || actual.sourceSha256 !== expected.sourceSha256 || (expected.commit && actual.commit !== expected.commit)) {
  throw new Error('Static build is stale: run npm run build before deployment.');
}
const html = readFileSync('out/index.html', 'utf8');
if (!html.includes('v' + actual.version) || !html.includes(actual.commit?.slice(0,12) || 'local')) throw new Error('Version missing from home page');
const sample = readFileSync('out/sample-plot-records.csv');
if (!sample.equals(readFileSync('public/sample-plot-records.csv'))) throw new Error('Public sample mismatch');
const allowedRoot = /^(?:index\.html|404\.html|404|_not-found(?:\.html|\.txt)?|_next|__next\..*\.txt|index\.txt|version\.json|sample-plot-records\.csv)$/;
function walk(dir, root = false) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (root && !allowedRoot.test(entry)) throw new Error('Unexpected export entry: ' + entry);
    const stat = lstatSync(path);
    if (stat.isDirectory()) walk(path);
    else if (!stat.isFile() || /(?:^|[\\/])(?:private|\.env[^\\/]*)(?:[\\/]|$)|\.(?:pdf|xlsx|pem|key|zip)$/i.test(path)) throw new Error('Unsafe export entry: ' + path);
    else if (entry.endsWith('.csv') && path !== join('out','sample-plot-records.csv')) throw new Error('Unexpected CSV in export');
  }
}
walk('out', true);
console.log('Verified export:', actual.version, actual.commit || 'unknown', 'HTML sha256', createHash('sha256').update(html).digest('hex').slice(0, 12));
