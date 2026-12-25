import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseCsv,parseOwnershipCsv} from '../lib/ownership.ts';
const ids=Array.from({length:83},(_,i)=>i+1);
const sample=fs.readFileSync(new URL('../public/sample-plot-records.csv',import.meta.url),'utf8');
test('sample document contains all 83 fictional records, mapped by site',()=>{
 const r=parseOwnershipCsv(sample,ids,'sample-plot-records.csv');
 assert.equal(Object.keys(r).length,83);
 assert.equal(r[1].owner,'Fictional Owner 001');
 assert.equal(r[2].status,'Available');
 assert.equal(r[6].status,'Disputed');
 assert.ok(Object.values(r).every(v=>v.synthetic&&v.sourceFile==='sample-plot-records.csv'));
});
test('CSV BOM, mixed newlines, quoting and independent partial imports',()=>{
 const r=parseOwnershipCsv('\uFEFFsite,status,owner,notes\r\n03,Owned,"Sample, Person","note ""quoted""\nnext"\r\n',ids,'test.csv');
 assert.equal(r[3].owner,'Sample, Person');
 assert.equal(r[3].notes,'note "quoted"\nnext');
 assert.equal(r[3].synthetic,false);
 assert.equal(Object.keys(r).length,1);
});
test('rejects invalid, duplicate, foreign and malformed data atomically',()=>{
 for (const csv of ['site,status\n1,Unknown\n1,Owned','site,status\n84,Owned','site,status\n1,Invalid','site,status\n1,"Owned','site,status\n1','site,site,status\n1,2,Owned','site,status,record_basis\n1,Owned,certified']) assert.throws(()=>parseOwnershipCsv(csv,ids,'test.csv'));
});
