import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMetadata } from '../scripts/version.mjs';
import { checkPrivacy } from '../scripts/privacy.mjs';
import { readFileSync } from 'node:fs';
test('version metadata uses Workers commit ahead of GitHub and rejects arbitrary strings',()=>{
 const version=JSON.parse(readFileSync('package.json')).version;
 const sha='a'.repeat(40);
 assert.equal(buildMetadata({WORKERS_CI_COMMIT_SHA:sha,GITHUB_SHA:'b'.repeat(40)}).commit,sha);
 assert.equal(buildMetadata({WORKERS_CI_COMMIT_SHA:'not-a-commit'}).commit,null);
 assert.equal(buildMetadata({GITHUB_SHA:sha}).version,version);
});
test('reviewed public fixtures and public directory are unchanged',()=>checkPrivacy());
