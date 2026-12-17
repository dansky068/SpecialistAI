import { Camera, Compass, Globe, MapPin } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { countries } from '../data/diary';
export function TravelTotals(){
 const {diary}=useDiary();
 const continents=new Set(countries.filter(c=>diary.visited.includes(c.code)).map(c=>c.continent)).size;
 const items=[{Icon:Globe,value:diary.visited.length,suffix:'of 195',label:'Countries visited'},{Icon:MapPin,value:diary.visits.length,label:'Cities explored'},{Icon:Camera,value:diary.visits.reduce((n,v)=>n+v.photos.length,0),label:'Photos collected'},{Icon:Compass,value:continents,suffix:'of 7',label:'Continents explored'}];
 return <section aria-label="Travel totals" className="mt-[18px] mb-3 grid grid-cols-4 gap-12 max-[1100px]:gap-8 max-[640px]:grid-cols-2 max-[640px]:gap-x-5 max-[640px]:gap-y-6 max-[640px]:mt-7 max-[640px]:mb-7">{items.map(({Icon,value,suffix,label},i)=><div key={label} className={'flex min-h-[57px] items-center gap-3.5 '+(i?'relative before:absolute before:-left-6 before:h-[49px] before:w-px before:bg-[#E0E7EE] max-[1100px]:before:-left-4 max-[640px]:before:hidden':'')}><Icon size={24} strokeWidth={1.7} className="shrink-0 text-[var(--icon)]"/><div><div className="flex items-baseline gap-3"><strong className="font-heading text-[28px] leading-[34px] font-bold">{value}</strong>{suffix&&<span className="text-xs text-[var(--muted)]">{suffix}</span>}</div><p className="text-[13px] text-[var(--muted)] max-[640px]:text-xs">{label}</p></div></div>)}</section>;
}
