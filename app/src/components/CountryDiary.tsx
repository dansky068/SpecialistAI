import { Building2, Check, Landmark, Plus, X } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { average, dateText, scoreText } from '../data/diary';
import type { Country } from '../data/types';
export function CountryDiary({country,onClose}:{country:Country;onClose:()=>void}){
 const {diary,update,openVisit,editVisit}=useDiary();
 const visits=diary.visits.filter(v=>v.country===country.code), visited=diary.visited.includes(country.code);
 return <aside aria-label={'Travel diary for '+country.name} className="flex min-h-[654px] flex-col rounded-xl border border-[var(--line)] bg-white p-6 max-[900px]:min-h-0">
 <div className="relative flex h-5 items-start justify-between"><p className="text-[11px] leading-5 font-semibold text-[var(--subtle)]">SELECTED COUNTRY</p><button onClick={onClose} aria-label="Close country panel" className="icon-button absolute -top-2 -right-2"><X size={18}/></button></div>
 <h2 className="font-heading mt-[14px] text-[32px] leading-[44px] font-bold">{country.name}</h2><p className="mt-1 text-sm text-[var(--muted)]">{country.continent} · {visits.length} city memories</p>
 <button aria-pressed={visited} disabled={visits.length>0} onClick={()=>update(d=>({...d,visited:visited?d.visited.filter(c=>c!==country.code):[...d.visited,country.code]}))} className={'mt-5 flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-semibold '+(visited?'border-[var(--visited-border)] bg-[var(--visited-bg)] text-[var(--visited-text)]':'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]')}>
 {visited?<Check size={17}/>:<Plus size={17}/>} {visited?(visits.length?'Visited':'Visited · click to unmark'):'Mark as visited'}</button>
 <div className="mt-7 border-t border-[var(--soft-line)] pt-5"><h3 className="font-semibold">Your city memories</h3><div className="mt-4 flex flex-col gap-3">{visits.map(v=>{const Icon=visits.indexOf(v)%2?Landmark:Building2;return <button key={v.id} onClick={()=>openVisit(v.id)} className="group flex min-h-[75px] items-start gap-3 rounded-lg text-left"><span className="mt-1 flex size-[55px] shrink-0 items-center justify-center rounded-lg bg-[var(--thumb)] text-[var(--icon)]"><Icon size={22}/></span><span className="mt-1.5 min-w-0"><strong className="block group-hover:text-[var(--action)]">{v.name}</strong><small className="mt-2 block text-[var(--muted)]">{dateText(v.start,v.end)}</small></span><strong className="mt-4 ml-auto text-[var(--action)]">{scoreText(average(v))}</strong></button>;})}{!visits.length&&<p className="py-5 text-sm text-[var(--muted)]">No city memories here yet.</p>}</div></div>
 <p className="mt-auto pt-8 text-sm text-[var(--muted)]">A country becomes a memory one city at a time.</p><button onClick={()=>editVisit(undefined,country.code)} className="button-primary mt-7 w-full"><Plus size={17}/>Add a city in {country.name}</button><p className="mt-4 text-center text-xs text-[var(--muted)]">Stored on this device</p>
 </aside>;
}
