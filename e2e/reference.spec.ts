import { test,expect } from '@playwright/test';
test('desktop reference journey, local owner editing and privacy',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
 await expect(page.getByRole('button',{name:'Open reference layout'})).toBeVisible();
 await page.getByRole('button',{name:'2D',exact:true}).click();await expect(page.locator('canvas.flat-map')).toBeVisible();
 await page.getByRole('button',{name:'3D',exact:true}).click();await expect(page.locator('.globe-stage canvas,canvas.flat-map')).toBeVisible();
 await page.getByRole('button',{name:'Open reference layout'}).click();await expect(page.locator('.plot-group')).toHaveCount(83);
 await page.getByRole('button',{name:/^Site 38, Irregular,/}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('heading',{name:'Site 38',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Owners off'}).click();await page.getByLabel('Market status').selectOption('Blocked/Booked');await page.getByPlaceholder('No owner recorded').fill('Test owner');await page.getByRole('button',{name:'Save record'}).click();
 await page.reload();await page.getByRole('button',{name:'Land layout',exact:true}).click();await page.getByRole('button',{name:'Site 38, Irregular, Blocked/Booked'}).focus();await page.keyboard.press('Enter');await page.getByRole('button',{name:'Owners off'}).click();await expect(page.getByPlaceholder('No owner recorded')).toHaveValue('Test owner');
 await page.getByRole('button',{name:'3D model'}).click();await expect(page.locator('.layout3d canvas,.webgl-fallback')).toBeVisible({timeout:15000});
 await page.getByRole('button',{name:'Analysis report',exact:true}).click();await expect(page.getByRole('heading',{name:'Analytical report'})).toBeVisible();
 await page.getByRole('button',{name:'Plot registry',exact:true}).click();await page.getByPlaceholder('Search site number, type or block').fill('38');await expect(page.locator('tbody tr')).toHaveCount(1);await page.getByRole('button',{name:'Owners on'}).click();await expect(page.getByText('Test owner',{exact:true})).toHaveCount(0);
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV'}).click();const file=await (await download).path();const csv=(await import('node:fs')).readFileSync(file!,'utf8');expect(csv).not.toContain('Test owner');expect(csv.split('\r\n')[0]).not.toContain('owner');expect(errors).toEqual([]);
});
test('mobile layout opens all sites',async({page})=>{await page.setViewportSize({width:390,height:844});await page.goto('/');await page.getByRole('button',{name:'Open reference layout'}).click();await expect(page.locator('.plot-group')).toHaveCount(83);});
test('structured import, unknown statuses and invalid-data rejection',async({page})=>{
 await page.goto('/');const raw=JSON.parse((await import('node:fs')).readFileSync('data/reference.json','utf8'));raw.id='import-test';raw.title='Imported test layout';raw.private=true;
 await page.locator('input[type=file]').nth(0).setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))});await expect(page.getByRole('heading',{name:'Imported test layout'})).toBeVisible();await expect(page.locator('.plot-group')).toHaveCount(83);await page.getByRole('button',{name:'Plot registry',exact:true}).click();await expect(page.getByRole('button',{name:'Not specified 83'})).toBeVisible();
 raw.landUse[0].area=0;await page.locator('input[type=file]').nth(0).setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))});await expect(page.getByRole('status')).toContainText('Inconsistent land totals');
});

test('ownership document upload maps all 83 sites, preserves geometry, supports privacy and reload', async({page})=>{
 await page.goto('/');
 await page.getByRole('button',{name:'Plot registry',exact:true}).click();
 await page.getByRole('button',{name:'Load sample register'}).click();
 await expect(page.getByRole('dialog',{name:'Confirm plot record import'})).toContainText('83 / 83');
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await page.getByLabel('Ownership CSV').setInputFiles('public/sample-plot-records.csv');
 await expect(page.getByRole('dialog',{name:'Confirm plot record import'})).toContainText('83 / 83');
 await page.getByRole('button',{name:'Apply import'}).click();
 await expect(page.locator('.plot-group')).toHaveCount(83);
 await expect(page.getByRole('heading',{name:'Site 1',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:/^Site 1, Irregular, Sold/})).toBeVisible();
 await expect(page.getByRole('button',{name:/^Site 2, 12 × 18 m, Available/})).toBeVisible();
 await expect(page.getByText('Imported CSV',{exact:true})).toBeVisible();
 await expect(page.getByPlaceholder('No owner recorded')).toHaveCount(0);
 await page.getByRole('button',{name:'Owners off'}).click();
 await expect(page.getByPlaceholder('No owner recorded')).toHaveValue('Fictional Owner 001');
 await expect(page.getByText('sample-plot-records.csv',{exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Land layout',exact:true}).click();
 await page.getByRole('button',{name:/^Site 1,/}).focus(); await page.keyboard.press('Enter');
 await page.getByRole('button',{name:'Owners off'}).click();
 await expect(page.getByPlaceholder('No owner recorded')).toHaveValue('Fictional Owner 001');
 await page.getByLabel('Ownership CSV').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('site,status\n1,Sold\n1,Available')});
 await expect(page.getByRole('status')).toContainText('more than once');
 await expect(page.getByPlaceholder('No owner recorded')).toHaveValue('Fictional Owner 001');
});

test('release metadata matches footer and public sample remains available', async({page,request})=>{
 const metaResponse=await request.get('/version.json');
 expect(metaResponse.ok()).toBeTruthy();
 const meta=await metaResponse.json();
 await page.goto('/');
 await expect(page.locator('footer')).toContainText('v'+meta.version);
 await expect(page.locator('footer')).toContainText(meta.commit?.slice(0,12)||'local');
 const csv=await request.get('/sample-plot-records.csv');
 expect(csv.ok()).toBeTruthy();
});
