import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Globe, LockKeyhole } from 'lucide-react';
import { DiaryContext } from './DiaryContext';
import { Navigation } from './components/Navigation';
import { TravelTotals } from './components/TravelTotals';
import { CountryDiary } from './components/CountryDiary';
import { CountryList } from './components/CountryList';
import { currentRoute } from './routes';
const WorldMap=lazy(()=>import('./components/WorldMap').then(m=>({default:m.WorldMap})));
import { countries, readDiary, sampleDiary, writeDiary } from './data/diary';
import type { Diary } from './data/diary';
import type { Country } from './data/types';
const CityPage=lazy(()=>import('./pages/CityPage'));
const JournalPage=lazy(()=>import('./pages/JournalPage'));
const RankingsPage=lazy(()=>import('./pages/RankingsPage'));
const VisitEditor=lazy(()=>import('./components/VisitEditor').then(m=>({default:m.VisitEditor})));

export function App(){
 const [diary,setDiary]=useState<Diary>(sampleDiary);
 const [loaded,setLoaded]=useState(false),[storageError,setStorageError]=useState('');
 const queue=useRef<Promise<void>>(Promise.resolve());
 const [route,setRoute]=useState(currentRoute);
 const [country,setCountry]=useState<Country|null>(countries.find(c=>c.code==='IT')||null);
 const [listOpen,setListOpen]=useState(false),[listQuery,setListQuery]=useState('');
 const [editor,setEditor]=useState<{id?:string;country?:string}|null>(null);
 useEffect(()=>{
   let active=true;
   readDiary().then(saved=>{if(active){if(saved?.version===1)setDiary(saved);setLoaded(true);}}).catch(()=>{if(active)setStorageError('Browser storage is unavailable. Changes will only last for this session.');});
   return()=>{active=false;};
 },[]);
 useEffect(()=>{
   if(!loaded)return;
   queue.current=queue.current.catch(()=>{}).then(()=>writeDiary(diary)).then(()=>setStorageError('')).catch(()=>setStorageError('Could not save your diary. Check browser storage space.'));
 },[diary,loaded]);
 useEffect(()=>{
   const change=()=>{setRoute(currentRoute());window.scrollTo(0,0);};
   window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);
 },[]);
 const [page,id]=route.split('/');
 useEffect(()=>{document.title=(page==='journal'?'My journal':page==='rankings'?'City rankings':page==='city'?'City diary':'My atlas')+' — Wayfarer';},[page]);
 function openVisit(visitId:string){location.hash='/city/'+encodeURIComponent(visitId);}
 function editVisit(visitId?:string,code?:string){setEditor({id:visitId,country:code});}
 const atlas=!['journal','rankings','city'].includes(page);
 return <DiaryContext.Provider value={{diary,update:setDiary,openVisit,editVisit}}>
 <a href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus();}} className="skip-link">Skip to content</a>
 <Navigation route={atlas?'atlas':page}/>
 {storageError&&<p role="alert" className="storage-alert">{storageError}</p>}
 <div id="main-content" tabIndex={-1} className="outline-none"><Suspense fallback={<p className="page-shell" role="status">Loading…</p>}>
 {page==='journal'?<JournalPage/>:page==='rankings'?<RankingsPage/>:page==='city'?<CityPage id={decodeURIComponent(id||'')}/>:<main className="mx-auto max-w-[1440px] px-10 pb-[35px] max-[1100px]:px-6 max-[640px]:px-5">
 <section className="relative pt-[30px]"><p className="eyebrow">YOUR PERSONAL TRAVEL ATLAS</p><div className="mt-2.5 flex items-start justify-between gap-10"><h1 className="font-heading text-[36px] leading-[49px] font-bold tracking-[-.7px] max-[760px]:text-[30px]">The world, through your eyes.</h1><p className="mt-1 text-xs text-[var(--muted)] max-[1100px]:hidden">Personal travel diary · stored on this device</p></div><p className="mt-2 text-[15px] leading-6 text-[var(--muted)]">Every place you’ve been. Every moment you want to keep.</p></section>
 <TravelTotals/>
 <div className="grid grid-cols-[minmax(0,1fr)_344px] items-start gap-6 max-[1200px]:grid-cols-[minmax(0,1fr)_310px] max-[900px]:grid-cols-1">
 <WorldMap country={country} onCountry={setCountry} onAllCountries={()=>{setListQuery('');setListOpen(true);}} focusedCity={null}/>
 {country?<CountryDiary country={country} onClose={()=>setCountry(null)}/>:<aside className="content-card flex min-h-[240px] flex-col items-center justify-center text-center"><Globe size={36} className="text-[var(--icon)]"/><h2 className="section-title mt-5">Every place has a story.</h2><p className="mt-2 text-sm text-[var(--muted)]">Choose a country on the map.</p><button className="button-secondary mt-4" onClick={()=>setListOpen(true)}>Browse countries</button></aside>}
 </div>
 <footer className="mt-4 flex flex-wrap justify-between gap-3 text-xs text-[var(--muted)]"><p className="flex items-center gap-2"><LockKeyhole size={13}/>Stored in this browser.</p><p>{diary.visited.length} of 195 countries · {Math.round(diary.visited.length/195*100)}% explored</p><p>193 UN members + 2 observer states</p></footer>
 </main>}
 </Suspense></div>
 {listOpen&&<CountryList countries={countries} query={listQuery} onQuery={setListQuery} onClose={()=>setListOpen(false)} onSelect={c=>{setCountry(c);setListOpen(false);}}/>}
 {editor&&<Suspense fallback={null}><VisitEditor id={editor.id} country={editor.country} onClose={()=>setEditor(null)}/></Suspense>}
 </DiaryContext.Provider>;
}
