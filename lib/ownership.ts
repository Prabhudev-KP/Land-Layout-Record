import type { Plot, PlotRecord, Records, Status } from './model';

const allowedStatuses: readonly Status[] = ['Available','Sold','Resale','Blocked/Booked','Not for Sale','Not specified'];

/** CSV reader supporting Excel BOM, quoted commas, escaped quotes and multiline fields. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false, closed = false;
  const endField = () => { row.push(field); field = ''; closed = false; };
  const endRow = () => { endField(); if (row.some(v => v.trim())) rows.push(row); row = []; };
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i+1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === ',' ) endField();
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i+1] === '\n') i++;
      endRow();
    } else if (c === '"' && !field && !closed) quoted = true;
    else if (closed || c === '"') throw Error('Malformed CSV quotation.');
    else field += c;
  }
  if (quoted) throw Error('Unclosed quoted CSV field.');
  if (field || row.length || closed) endRow();
  return rows;
}

export function parseOwnershipCsv(text: string, plots: Plot[], filename: string, timestamp = new Date().toISOString()): Records {
  const [header, ...rows] = parseCsv(text);
  if (!header || !rows.length) throw Error('The ownership register is empty.');
  const keys = header.map(v => v.trim().toLowerCase());
  if (new Set(keys).size !== keys.length || !keys.includes('site') || !keys.includes('status')) throw Error('CSV needs unique columns named site and status; optional owner, notes and record_basis.');
  const valid = new Map(plots.map(p=>[p.id,p]));
  const records: Records = {};
  for (const [i, row] of rows.entries()) {
    if (row.length !== keys.length) throw Error(`Data row ${i+1}: incorrect column count.`);
    const get = (key: string) => (row[keys.indexOf(key)] || '').trim();
    const rawSite = get('site');
    const site = Number(rawSite);
    if (!/^\d+$/.test(rawSite) || !Number.isSafeInteger(site) || !valid.has(site)) throw Error(`Data row ${i+1}: site ${rawSite || '(blank)'} is not in the active layout.`);
    if (Object.hasOwn(records, site)) throw Error(`Site ${site} occurs more than once in the register.`);
    const status = allowedStatuses.find(s => s.toLowerCase() === get('status').toLowerCase());
    if (!status) throw Error(`Site ${site}: invalid status. Use Available, Sold, Resale, Blocked/Booked or Not for Sale.`);
    // Optional layout metadata must match the source, never overwrite surveyed/trace values.
    const plot=valid.get(site)!;
    const check=(key:string,expected:string)=>{if(keys.includes(key)&&get(key)!==expected)throw Error(`Site ${site}: ${key} does not match the active layout. Use the correct layout or remove that optional column.`);};
    check('block',plot.block);check('category',plot.category);check('frontage',plot.frontage);
    const area=get('area_m2');
    if(keys.includes('area_m2')&&(plot.areaSqM===null?area!=='':area===''||!Number.isFinite(Number(area))||Math.abs(Number(area)-plot.areaSqM)>0.000001))throw Error(`Site ${site}: area_m2 does not match the active layout.`);
    check('dimensions_m',plot.dimensions?plot.dimensions.join(' x '):'');
    check('geometry','Approximate local schematic');
    if(keys.includes('polygon_local')){
      let polygon:unknown;try{polygon=JSON.parse(get('polygon_local'))}catch{throw Error(`Site ${site}: invalid polygon_local JSON.`);}
      if(JSON.stringify(polygon)!==JSON.stringify(plot.polygon))throw Error(`Site ${site}: polygon_local does not match the active layout.`);
    }
    const owner = get('owner'), notes = get('notes'), basis = get('record_basis').toLowerCase();
    if (owner.length > 100 || notes.length > 600) throw Error(`Site ${site}: owner or notes exceed the permitted length.`);
    if (basis && !['fictional demo','user supplied / unverified','user supplied'].includes(basis)) throw Error(`Site ${site}: unsupported record basis.`);
    const record: PlotRecord = {status, owner, notes, synthetic: basis === 'fictional demo', updatedAt: timestamp, sourceFile: filename.slice(0,150)};
    records[site] = record;
  }
  return records;
}
