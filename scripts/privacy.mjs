import { readdirSync, lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// Explicitly reviewed public fixture hashes. A fixture change requires deliberate review.
const fixtures = {
  'data/reference.json': 'd8af2e49384964ae4a070bb023c6509058980a75',
  'public/sample-plot-records.csv': '538c1de1777a4b7620beaddb0fd937145a1ca472',
};
export function checkPrivacy() {
  for (const [path, expected] of Object.entries(fixtures)) {
    if (!lstatSync(path).isFile()) throw new Error('Public fixture must be a regular file: ' + path);
    const data = readFileSync(path);
    const hash = createHash('sha1').update('blob ' + data.length + '\0').update(data).digest('hex');
    if (hash !== expected) throw new Error('Public fixture changed; review before publishing: ' + path);
  }
  if (readdirSync('.').some(p => /^\.env(?:$|\.)/.test(p) && p !== '.env.example')) throw new Error('Remove local environment files before public static builds.');
  const expected = ['sample-plot-records.csv'];
  const entries = readdirSync('public').sort();
  if (JSON.stringify(entries) !== JSON.stringify(expected)) throw new Error('Unexpected public/ files. Keep private imports outside public/ before building.');
}
