import countrySource from './countries.json';
import { cities, visitedCodes } from './types';
import type { Country } from './types';
import { basePath } from '../routes';

export const countries = countrySource as Country[];
export const criteria = ['Architecture', 'Food', 'Safety', 'Culture', 'Nature', 'Value'] as const;
export type Criterion = typeof criteria[number];
export type Scores = Partial<Record<Criterion, number>>;
export interface Photo { id:string; alt:string; src?:string; blob?:Blob }
export interface Visit {
  id:string; name:string; country:string; start:string; end:string;
  scores:Scores; notes:string; moment:string; point:[number,number]; photos:Photo[];
}
export interface CountryGroup { id:string; name:string; codes:string[] }
export interface Diary {
  version:1; visits:Visit[]; visited:string[]; groups:CountryGroup[]; pinSize:number; pinColor:string;
}
export function newId():string {
  const bytes=new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
}
const sampleScores:number[][] = [[10,9,8,10,7,7],[10,9,7,10,6,7],[8,9,8,8,8,8],[9,9,7,9,7,7],[10,9,7,10,6,8],[9,8,9,9,6,8],[10,9,10,10,8,7],[8,10,7,9,6,6],[9,9,7,9,6,6]];
const dates = [['2026-06-12','2026-06-15'],['2026-06-08','2026-06-11'],['2026-03-18','2026-03-21'],['2026-03-23','2026-03-26'],['2026-05-02','2026-05-05'],['2026-02-08','2026-02-10'],['2026-04-03','2026-04-07'],['2026-01-10','2026-01-13'],['2026-09-17','2026-09-21']];
export function sampleDiary():Diary {
  return {version:1, visited:[...visitedCodes], pinSize:8, pinColor:'#2468A0',
    groups:[{id:'med',name:'Mediterranean loop',codes:['FR','IT','ES','PT']}],
    visits:cities.map((c,i)=>({id:c.name.toLowerCase().replaceAll(' ','-'),name:c.name,country:c.country,
      start:dates[i][0],end:dates[i][1],point:c.point,
      scores:Object.fromEntries(criteria.map((k,j)=>[k,sampleScores[i][j]])),
      notes:i===0?'Four days of getting happily lost. The first glimpse of the Duomo stopped me in my tracks, but the quieter streets across the Arno are what I keep thinking about.\n\nBest little discovery: pappardelle in a tiny trattoria in Santo Spirito. I’d go back just for that.':'', 
      moment:i===0?'Watching the city turn gold from Piazzale Michelangelo.':'',
      photos:i===0?['generated-2','generated-3','generated','generated-1'].map((n,j)=>({id:'sample-'+j,src:basePath+'photos/'+n+'.webp',alt:['Florence skyline','Arno river at sunset','Pappardelle at a trattoria','A quiet street in Florence'][j]})):[]
    }))};
}
export function average(v:Visit, selected:readonly Criterion[]=criteria):number|null {
  const scores=selected.map(k=>v.scores[k]).filter((n):n is number=>typeof n==='number'&&n>=1&&n<=10);
  return scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null;
}
export function scoreText(n:number|null){return n===null?'—':n.toFixed(1);}
export function dateText(start:string,end:string){
  if(!start)return 'Date not recorded';
  const fmt=(s:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));
  return !end||end===start?fmt(start):fmt(start)+' – '+fmt(end);
}
// Natural Earth 1 projection, using the same scale and translation as the map.
export function project(lng:number,lat:number):[number,number]{
  const p=lat*Math.PI/180, p2=p*p, p4=p2*p2;
  const x=lng*Math.PI/180*(0.8707-0.131979*p2+p4*(-0.013791+p4*(0.003971*p2-0.001529*p4)));
  const y=p*(1.007226+p2*(0.015085+p4*(-0.044475+0.028874*p2-0.005916*p4)));
  return [480+168.16647254455464*x,282.5-168.16647254455464*y];
}
export const countryName=(code:string)=>countries.find(c=>c.code===code)?.name||code;

function database():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('wayfarer-private-diary',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('diary');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
export async function readDiary():Promise<Diary|undefined>{
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('diary','readonly'), req=tx.objectStore('diary').get('current');
    req.onsuccess=()=>resolve(req.result as Diary|undefined);
    req.onerror=()=>reject(req.error); tx.oncomplete=()=>db.close(); tx.onabort=()=>{db.close();reject(tx.error);};
  });
}
export async function writeDiary(data:Diary):Promise<void>{
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('diary','readwrite');
    tx.objectStore('diary').put(data,'current');
    tx.oncomplete=()=>{db.close();resolve();};
    tx.onerror=tx.onabort=()=>{db.close();reject(tx.error);};
  });
}
