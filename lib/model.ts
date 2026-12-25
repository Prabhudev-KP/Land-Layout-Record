export type Point = [number, number];
export type Plot = {id:number;block:string;category:string;dimensions:number[]|null;areaSqM:number|null;frontage:string;polygon:Point[]};
export type Feature = {id:string;name:string;kind:string;polygon:Point[];areaSqM:number|null;detail:string;width:number|null};
export type LandDataset = {
  schemaVersion:1;id:string;title:string;location:Record<string,string>;private:boolean;source:string;geometryQuality:string;scale:string;
  grossGuntas:number;excludedGuntas:number;netGuntas:number;netSqM:number;
  landUse:{name:string;area:number;percent:number;kind:string}[];
  surveys:{number:string;gross:number;excluded:number;net:number}[];
  approvalHistory:{date:string;title:string;detail:string}[];
  boundaryMeasurements:{name:string;length:number}[];
  viewBox:[number,number,number,number];boundary:Point[];features:Feature[];plots:Plot[];notes:string[]
}
export const statuses=['Unknown','Available','Owned','Reserved','Disputed'] as const;
export type Status=typeof statuses[number];
export type PlotRecord={status:Status;owner:string;notes:string;updatedAt:string;synthetic:boolean;sourceFile?:string};
export type Records=Record<number,PlotRecord>;
export const statusColors:Record<Status,string>={Unknown:'#8b98a6',Available:'#45c59b',Owned:'#4299eb',Reserved:'#f6c66d',Disputed:'#eb827e'};
export const landColors:Record<string,string>={plot:'#dabe74',road:'#334459',park:'#548e6d',civic:'#c18ba5',kharab:'#778396',water:'#61a8db'};
export const fmt=(x:number,d=2)=>x.toLocaleString('en-IN',{maximumFractionDigits:d});
export const sqmToFt=(m:number)=>m*10.76391041671;
export const guntas=(g:number)=>`${Math.floor(g/40)}a ${g%40}g`;
export const centroid=(polygon:Point[]):Point=>[polygon.reduce((a,p)=>a+p[0],0)/polygon.length,polygon.reduce((a,p)=>a+p[1],0)/polygon.length];
export function demoRecords(plots:Plot[]):Records{ return Object.fromEntries(plots.map(p=>{const st:Status=p.id%13===0?'Disputed':p.id%7===0?'Reserved':p.id%3===0?'Available':p.id%5===0?'Unknown':'Owned';return [p.id,{status:st,owner:st==='Owned'?`Demo Owner ${String(p.id).padStart(2,'0')}`:'',notes:'Fictional demo status; not a property claim.',updatedAt:'',synthetic:true}]}));}
export function emptyRecord():PlotRecord{return {status:'Unknown',owner:'',notes:'',updatedAt:'',synthetic:false}}
const isFinitePoint=(v:unknown)=>Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e7);
export function validateDataset(raw:unknown):LandDataset{
 if(!raw||typeof raw!=='object')throw Error('Invalid dataset');const d=raw as LandDataset;
 if(d.schemaVersion!==1||typeof d.title!=='string'||typeof d.id!=='string'||!d.id.trim()||!d.location||!Array.isArray(d.plots)||d.plots.length<1||d.plots.length>5000||!Array.isArray(d.features)||!Array.isArray(d.landUse)||!Array.isArray(d.surveys)||!Array.isArray(d.approvalHistory)||!Array.isArray(d.boundaryMeasurements)||!Array.isArray(d.notes)||!Array.isArray(d.viewBox)||d.viewBox.length!==4||!d.viewBox.every(Number.isFinite)||d.viewBox[2]<=0||d.viewBox[3]<=0||!Array.isArray(d.boundary)||!d.boundary.every(isFinitePoint))throw Error('Unsupported or incomplete layout dataset.');
 const seen=new Set<number>();for(const p of d.plots){if(!Number.isSafeInteger(p.id)||p.id<1||seen.has(p.id)||!Array.isArray(p.polygon)||p.polygon.length<3||!p.polygon.every(isFinitePoint)||typeof p.category!=='string'||typeof p.block!=='string'||typeof p.frontage!=='string'||!(p.areaSqM===null||(Number.isFinite(p.areaSqM)&&p.areaSqM>=0)))throw Error('Invalid or duplicate plot.');seen.add(p.id)}
 for(const f of d.features){if(!Array.isArray(f.polygon)||f.polygon.length<3||!f.polygon.every(isFinitePoint)||typeof f.name!=='string')throw Error('Invalid feature polygon.')}
 const areas=[d.grossGuntas,d.excludedGuntas,d.netGuntas,d.netSqM];
 const text=(v:unknown)=>typeof v==='string';const nonnegative=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
 if(!areas.every(nonnegative)||d.grossGuntas<=0||d.netSqM<=0||Math.abs(d.grossGuntas-d.excludedGuntas-d.netGuntas)>.01||!d.landUse.length||!d.landUse.every(x=>x&&text(x.name)&&text(x.kind)&&nonnegative(x.area)&&nonnegative(x.percent)&&x.percent<=100)||Math.abs(d.landUse.reduce((a,v)=>a+v.area,0)-d.netSqM)>.05||Math.abs(d.landUse.reduce((a,v)=>a+v.percent,0)-100)>.05)throw Error('Inconsistent land totals.');
 if(typeof d.private!=='boolean'||![d.source,d.scale,d.geometryQuality].every(text)||!Object.values(d.location).every(text)||!d.notes.every(text)||!d.surveys.every(x=>x&&text(x.number)&&[x.gross,x.net,x.excluded].every(nonnegative)&&Math.abs(x.gross-x.net-x.excluded)<.01)||!d.approvalHistory.every(x=>x&&[x.date,x.title,x.detail].every(text))||!d.boundaryMeasurements.every(x=>x&&text(x.name)&&nonnegative(x.length))||!d.plots.every(x=>x.dimensions===null||(Array.isArray(x.dimensions)&&x.dimensions.length===2&&x.dimensions.every(nonnegative)))||!d.features.every(x=>text(x.kind)&&text(x.id)&&text(x.detail)&&(x.areaSqM===null||nonnegative(x.areaSqM))&&(x.width===null||nonnegative(x.width))))throw Error('Invalid layout metadata.');
 return d;
}
export function csvEscape(s:unknown){const v=String(s??'');return '"'+(/^[=+\-@\t\r]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'}
