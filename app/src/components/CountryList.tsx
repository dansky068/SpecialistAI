import { useEffect, useRef } from 'react';
import { Check, Search, X } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import type { Country } from '../data/types';
interface Props {countries:Country[];query:string;onQuery:(query:string)=>void;onSelect:(country:Country)=>void;onClose:()=>void;}
export function CountryList({countries,query,onQuery,onSelect,onClose}:Props){
 const {diary}=useDiary();const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current!;el.showModal();return()=>el.close();},[]);
 const filtered=countries.filter(c=>c.name.toLowerCase().includes(query.toLowerCase()));
 return <dialog ref={ref} onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}} aria-labelledby="country-list-title" className="app-dialog">
 <div className="flex items-center justify-between gap-4"><h2 id="country-list-title" className="font-heading text-2xl font-bold">Your country collection</h2><button onClick={onClose} className="icon-button" aria-label="Close country list"><X size={20}/></button></div>
 <p className="mt-3 text-sm text-[var(--muted)]">{diary.visited.length} visited · {195-diary.visited.length} still to explore</p>
 <label className="search-field mt-5"><Search size={18}/><span className="sr-only">Search countries</span><input autoFocus value={query} onChange={e=>onQuery(e.target.value)} placeholder="Search all 195 countries…"/></label>
 <div className="mt-5 max-h-[48dvh] overflow-y-auto border-y border-[var(--soft-line)] py-2">{filtered.map(c=><button onClick={()=>onSelect(c)} key={c.code} className="flex min-h-[52px] w-full items-center justify-between gap-4 rounded-md px-3 text-left hover:bg-[var(--selected)]"><span><strong className="text-sm font-medium">{c.name}</strong><small className="block text-xs text-[var(--muted)]">{c.continent}</small></span>{diary.visited.includes(c.code)&&<Check size={17} className="text-[var(--action)]"/>}</button>)}{!filtered.length&&<p className="p-4 text-sm">No matching countries.</p>}</div>
 <p className="mt-4 text-xs text-[var(--muted)]">193 UN members + Holy See and Palestine.</p></dialog>;
}
