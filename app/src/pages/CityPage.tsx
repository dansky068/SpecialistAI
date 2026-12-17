import { useState } from 'react';
import { Building2, Camera, Heart, Landmark, Leaf, Pencil, ShieldCheck, Utensils, Wallet } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { average, countryName, criteria, dateText, scoreText } from '../data/diary';
import { PhotoImage, preparePhoto } from '../components/PhotoImage';
import { Modal } from '../components/Modal';
import { routeHref } from '../routes';
const icons=[Building2,Utensils,ShieldCheck,Landmark,Leaf,Wallet];
export default function CityPage({id}:{id:string}){
  const {diary,update,editVisit}=useDiary();
  const visit=diary.visits.find(v=>v.id===id);
  const [photoIndex,setPhotoIndex]=useState<number|null>(null);
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [confirmDelete,setConfirmDelete]=useState(false);
  if(!visit)return <main className="page-shell"><h1>Visit not found</h1><a href={routeHref('journal')}>Return to journal</a></main>;
  async function addPhotos(files:FileList|null){
    if(!files||!visit)return;
    setError('');setBusy(true);
    try{
      if(files.length+visit.photos.length>20)throw new Error('A visit can hold up to 20 photos.');
      const photos=await Promise.all(Array.from(files).map(preparePhoto));
      update(d=>({...d,visits:d.visits.map(v=>v.id===id?{...v,photos:[...v.photos,...photos]}:v)}));
    }catch(e){setError(e instanceof Error?e.message:'Could not add photos.');}finally{setBusy(false);}
  }
  return <main className="page-shell">
    <nav aria-label="Breadcrumb" className="crumbs"><a href={routeHref('atlas')}>My atlas</a><span>/</span><a href="#/journal">{countryName(visit.country)}</a><span>/</span><span aria-current="page">{visit.name}</span></nav>
    <div className="mb-6 flex items-start justify-between gap-4"><div><h1 className="page-title">{visit.name}</h1><p className="mt-2 text-sm text-[var(--muted)]">{countryName(visit.country)} · {dateText(visit.start,visit.end)}</p></div><button className="button-secondary" onClick={()=>editVisit(id)}><Pencil size={16}/>Edit visit</button></div>
    <div className="detail-grid"><div className="min-w-0">
      {visit.photos[0]?<button className="hero-photo" onClick={()=>setPhotoIndex(0)} aria-label={'View '+visit.photos[0].alt}><PhotoImage photo={visit.photos[0]} className="h-full w-full object-cover" priority/></button>:<div className="empty-photo"><Camera size={32}/><span>No photos yet</span></div>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><h2 className="section-title">Little moments</h2><label className="button-secondary cursor-pointer"><Camera size={17}/>{busy?'Adding…':'Add photos'}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={busy} onChange={e=>{void addPhotos(e.target.files);e.target.value='';}}/></label></div>
      {error&&<p role="alert" className="error-text">{error}</p>}
      <div className="mt-3 grid grid-cols-3 gap-3">{visit.photos.slice(1).map((p,i)=><button key={p.id} onClick={()=>setPhotoIndex(i+1)} className="aspect-[1.55] overflow-hidden rounded-xl" aria-label={'View '+p.alt}><PhotoImage photo={p} className="h-full w-full object-cover"/></button>)}</div>
      <h2 className="section-title mt-8">The story I want to keep</h2><p className="mt-3 whitespace-pre-wrap text-[15px] leading-7 text-[var(--muted)]">{visit.notes||'No notes recorded yet.'}</p>
    </div><aside className="space-y-5"><section className="content-card"><div className="flex items-start justify-between gap-3"><div><h2 className="section-title">How it felt</h2><p className="mt-1 text-xs text-[var(--muted)]">Your personal ratings · out of 10</p></div><strong className="score-badge">{scoreText(average(visit))}<small> /10</small></strong></div>
      <div className="mt-6 space-y-4">{criteria.map((k,i)=>{const Icon=icons[i],n=visit.scores[k];return <div key={k} className="rating-row"><span className="flex items-center gap-2"><Icon size={16}/>{k}</span><span className="rating-track"><span style={{width:(n||0)*10+'%'}}/></span><strong>{n||'—'}</strong></div>;})}</div>
    </section>{visit.moment&&<section className="moment-card"><p className="flex items-center gap-2 text-xs font-semibold"><Heart size={16}/> A MOMENT TO REMEMBER</p><p className="font-heading mt-5 text-xl leading-relaxed">{visit.moment}</p></section>}
    <p className="text-xs leading-6 text-[var(--muted)]">Photos and notes are stored in this browser on this device.</p>
    <button className="text-sm text-red-700 underline" onClick={()=>setConfirmDelete(true)}>Delete visit</button></aside></div>
    {confirmDelete&&<Modal title="Delete this visit?" onClose={()=>setConfirmDelete(false)}><p className="text-sm">This removes the visit, its photos and notes from this device.</p><div className="mt-5 flex justify-end gap-3"><button className="button-secondary" onClick={()=>setConfirmDelete(false)}>Cancel</button><button className="button-primary" onClick={()=>{update(d=>({...d,visits:d.visits.filter(v=>v.id!==id)}));location.hash='/journal';setConfirmDelete(false);}}>Delete visit</button></div></Modal>}
    {photoIndex!==null&&visit.photos[photoIndex]&&<Modal title="Visit photos" onClose={()=>setPhotoIndex(null)}><PhotoImage photo={visit.photos[photoIndex]} className="max-h-[65dvh] w-full rounded-lg object-contain"/><p className="mt-2 text-sm">{visit.photos[photoIndex].alt}</p><div className="mt-4 flex justify-between gap-2"><button className="button-secondary" disabled={photoIndex===0} onClick={()=>setPhotoIndex(photoIndex-1)}>Previous</button><button className="button-secondary" onClick={()=>{if(confirm('Remove this photo?')){const remaining=visit.photos.filter((_,i)=>i!==photoIndex);update(d=>({...d,visits:d.visits.map(v=>v.id===id?{...v,photos:remaining}:v)}));setPhotoIndex(null);}}}>Remove photo</button><button className="button-secondary" disabled={photoIndex===visit.photos.length-1} onClick={()=>setPhotoIndex(photoIndex+1)}>Next</button></div></Modal>}
  </main>;
}
