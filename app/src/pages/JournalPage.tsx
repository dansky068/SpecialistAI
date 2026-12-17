import { useState } from 'react';
import { Camera, MapPin, Plus, Search } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { average, countryName, dateText, scoreText } from '../data/diary';
import { PhotoImage } from '../components/PhotoImage';
import { Modal } from '../components/Modal';
export default function JournalPage(){
  const {diary,update,openVisit,editVisit}=useDiary();
  const [query,setQuery]=useState(''),[scope,setScope]=useState('Whole world'),[clear,setClear]=useState(false);
  const scopes=[...new Set(diary.visits.map(v=>countryName(v.country)))].sort();
  const visits=diary.visits.filter(v=>(v.name+' '+countryName(v.country)).toLowerCase().includes(query.toLowerCase())&&(scope==='Whole world'||countryName(v.country)===scope)).sort((a,b)=>b.start.localeCompare(a.start));
  return <main className="page-shell"><p className="eyebrow">YOUR TRAVEL DIARY</p><h1 className="page-title">The places you remember.</h1><p className="page-intro">Your city memories, photos and stories in one place.</p>
    <div className="filter-bar"><label className="search-field"><Search size={18}/><span className="sr-only">Search journal</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a city or country…"/></label><label className="sr-only" htmlFor="journal-country">Country</label><select id="journal-country" className="field-control" value={scope} onChange={e=>setScope(e.target.value)}><option>Whole world</option>{scopes.map(c=><option key={c}>{c}</option>)}</select><button className="button-primary ml-auto" onClick={()=>editVisit()}><Plus size={16}/>Add a visit</button></div>
    <p className="mb-4 text-sm text-[var(--muted)]">{visits.length} city memories</p>
    <div className="journal-grid">{visits.map(v=><button key={v.id} className="journal-card" onClick={()=>openVisit(v.id)}><div className="journal-image">{v.photos[0]?<PhotoImage photo={v.photos[0]} className="h-full w-full object-cover"/>:<Camera size={30}/>}</div><div className="p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-heading text-xl font-bold">{v.name}</h2><strong className="text-[var(--action)]">{scoreText(average(v))}</strong></div><p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--muted)]"><MapPin size={14}/>{countryName(v.country)}</p><p className="mt-2 text-xs text-[var(--muted)]">{dateText(v.start,v.end)}</p></div></button>)}</div>
    {!visits.length&&<p className="content-card">No matching memories. Add a visit or change your filters.</p>}
    <div className="mt-8 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]"><span>Stored on this device in your browser.</span><button className="underline" onClick={()=>setClear(true)}>Clear diary</button></div>
    {clear&&<Modal title="Clear your diary?" onClose={()=>setClear(false)}><p className="text-sm">This permanently removes all visits, photos and visited countries from this browser.</p><div className="mt-5 flex justify-end gap-3"><button className="button-secondary" onClick={()=>setClear(false)}>Cancel</button><button className="button-primary" onClick={()=>{update(d=>({...d,visits:[],visited:[]}));setClear(false);}}>Clear diary</button></div></Modal>}
  </main>;
}
