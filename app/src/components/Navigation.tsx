import { BookOpen, Compass, LockKeyhole, Map, Plus, Trophy } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { routeHref } from '../routes';
import { lazy, Suspense, useState } from 'react';
const AccountDialog=lazy(()=>import('./AccountDialog').then(m=>({default:m.AccountDialog})));
export function Navigation({route}:{route:string}){
 const {editVisit}=useDiary();
 const [account,setAccount]=useState(false);
 const items=[{path:'atlas',label:'My atlas',Icon:Map},{path:'journal',label:'My journal',Icon:BookOpen},{path:'rankings',label:'City rankings',Icon:Trophy}];
 return <><header className="bg-white"><div className="mx-auto grid min-h-20 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-10 max-[1100px]:gap-4 max-[1100px]:px-6 max-[760px]:grid-cols-[1fr_auto] max-[760px]:gap-y-0 max-[760px]:px-5">
 <a href={routeHref('atlas')} aria-label="Wayfarer home" className="inline-flex w-fit items-center gap-2.5"><Compass className="size-[30px] text-[var(--action)]" strokeWidth={1.8}/><span className="font-heading text-[27px] leading-none font-extrabold tracking-[-.7px]">wayfarer.</span></a>
 <nav aria-label="Main navigation" className="flex items-center gap-10 max-[1100px]:gap-5 max-[760px]:order-3 max-[760px]:col-span-2 max-[760px]:justify-between max-[760px]:gap-3">{items.map(({path,label,Icon})=>{const active=route===path||(path==='journal'&&route==='city');return <a key={path} href={routeHref(path as 'atlas'|'journal'|'rankings')} aria-current={active?'page':undefined} className={'nav-item max-[760px]:h-12 max-[760px]:text-[13px] '+(active?'nav-item-active':'')}><Icon size={18}/>{label}</a>;})}</nav>
 <div className="flex items-center justify-end gap-[50px] max-[1100px]:gap-4"><button onClick={()=>setAccount(true)} aria-label="Diary storage and account" className="inline-flex items-center gap-2 whitespace-nowrap text-[13px] text-[var(--muted)]"><LockKeyhole size={16}/><span className="max-[1250px]:hidden">Diary storage</span></button><button onClick={()=>editVisit()} className="button-primary w-[158px] max-[760px]:h-10 max-[760px]:w-auto max-[760px]:px-3 max-[760px]:text-xs"><Plus size={17}/>Add a visit</button></div>
 </div></header>{account&&<Suspense fallback={null}><AccountDialog onClose={()=>setAccount(false)}/></Suspense>}</>;
}
