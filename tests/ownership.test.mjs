import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseCsv,parseOwnershipCsv} from '../lib/ownership.ts';
const plots=JSON.parse(fs.readFileSync(new URL('../data/reference.json',import.meta.url),'utf8')).plots;
import {migrateRecords, statuses, statusColors} from '../lib/model.ts';
const sample=fs.readFileSync(new URL('../public/sample-plot-records.csv',import.meta.url),'utf8');
test('sample document contains all 83 fictional records, mapped by site',()=>{
 const r=parseOwnershipCsv(sample,plots,'sample-plot-records.csv');
 assert.equal(Object.keys(r).length,83);
 assert.equal(r[1].owner,'Fictional Owner 001');
 assert.equal(r[2].status,'Available');
 assert.equal(r[6].status,'Sold');
 assert.ok(Object.values(r).every(v=>v.synthetic&&v.sourceFile==='sample-plot-records.csv'));
});
test('CSV BOM, mixed newlines, quoting and independent partial imports',()=>{
 const r=parseOwnershipCsv('\uFEFFsite,status,owner,notes\r\n03,Sold,"Sample, Person","note ""quoted""\nnext"\r\n',plots,'test.csv');
 assert.equal(r[3].owner,'Sample, Person');
 assert.equal(r[3].notes,'note "quoted"\nnext');
 assert.equal(r[3].synthetic,false);
 assert.equal(Object.keys(r).length,1);
});
test('rejects invalid, duplicate, foreign and malformed data atomically',()=>{
 for (const csv of ['site,status\n1,Available\n1,Sold','site,status\n84,Sold','site,status\n1,Invalid','site,status\n1,"Sold','site,status\n1','site,site,status\n1,2,Sold','site,status,record_basis\n1,Sold,certified']) assert.throws(()=>parseOwnershipCsv(csv,plots,'test.csv'));
});

test('metadata in full sample exactly matches the layout, source fields cannot be edited by ownership import',()=>{
 const [header,...rows]=parseCsv(sample);assert.equal(rows.length,83);assert.ok(header.includes('polygon_local'));
 assert.equal(rows.filter(r=>r[header.indexOf('area_m2')]==='').length,35);
 for(const [key,wrong] of [['category','Other'],['area_m2','999'],['geometry','Official'],['polygon_local','[]'],['dimensions_m','100 x 100']]){const row=rows[0].slice();row[header.indexOf(key)]=wrong;const quote=v=>'"'+v.replaceAll('"','""')+'"';const csv=header.join(',')+'\n'+row.map(quote).join(',');assert.throws(()=>parseOwnershipCsv(csv,plots,'bad.csv'),/does not match/);}
});
test('all five market statuses have distinct colours and v0.2 records migrate without claiming real sales',()=>{
 assert.deepEqual(statuses,['Available','Sold','Resale','Blocked/Booked','Not for Sale']);assert.equal(new Set(statuses.map(s=>statusColors[s])).size,5);
 const r=migrateRecords({1:{status:'Owned',owner:'Example',notes:'Keep this',synthetic:false},2:{status:'Reserved',owner:'Applicant'},3:{status:'Disputed',notes:'Check claim'},4:{status:'Owned',synthetic:true},5:{status:'Sold',synthetic:true}});
 assert.equal(r[1].status,'Not specified');assert.equal(r[1].legacyStatus,'Owned');assert.equal(r[1].owner,'Example');assert.equal(r[1].notes,'Keep this');assert.equal(r[2].status,'Blocked/Booked');assert.equal(r[3].legacyStatus,'Disputed');assert.equal(r[4].status,'Sold');assert.equal(r[5].status,'Sold');
});
