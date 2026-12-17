import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { countries, criteria, newId, project } from '../data/diary';
import type { Photo, Scores, Visit } from '../data/diary';
import { Modal } from './Modal';
import { preparePhoto } from './PhotoImage';
export function VisitEditor({id,country,onClose}:{id?:string;country?:string;onClose:()=>void}){
  const {diary,update,openVisit}=useDiary();
  const existing=diary.visits.find(v=>v.id===id);
  const [name,setName]=useState(existing?.name||''),[code,setCode]=useState(existing?.country||country||'');
  const [start,setStart]=useState(existing?.start||''),[end,setEnd]=useState(existing?.end||'');
  const [notes,setNotes]=useState(existing?.notes||''),[moment,setMoment]=useState(existing?.moment||'');
  const [scores,setScores]=useState<Scores>(existing?.scores||{}),[photos,setPhotos]=useState<Photo[]>(existing?.photos||[]);
  const [lat,setLat]=useState(''),[lng,setLng]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  async function addFiles(files:FileList|null){
    if(!files)return;setBusy(true);setError('');
    try{if(files.length+photos.length>20)throw new Error('A visit can hold up to 20 photos.');
      const added=await Promise.all(Array.from(files).map(preparePhoto));setPhotos(p=>[...p,...added]);
    }catch(e){setError(e instanceof Error?e.message:'Could not process photos.');}finally{setBusy(false);}
  }
  function save(){
    const c=countries.find(c=>c.code===code);
    if(!name.trim()||!c){setError('Enter a city and select a country.');return;}
    if(end&&start&&end<start){setError('End date must be on or after the start date.');return;}
    if((lat&&!lng)||(!lat&&lng)||lat&&(!Number.isFinite(+lat)||+lat < -90||+lat>90)||lng&&(!Number.isFinite(+lng)||+lng < -180||+lng>180)){setError('Enter both valid latitude and longitude, or leave both empty.');return;}
    const point:[number,number]=lat&&lng?project(+lng,+lat):existing?.country===code?existing.point:[c.point[0],c.point[1]];
    const visit:Visit={id:existing?.id||newId(),name:name.trim(),country:code,start,end,scores,notes,moment,point,photos};
    update(d=>({...d,visited:[...new Set([...d.visited,code])],visits:existing?d.visits.map(v=>v.id===id?visit:v):[...d.visits,visit]}));
    onClose();openVisit(visit.id);
  }
  return <Modal title={existing?'Edit visit':'Add a visit'} onClose={onClose}><form onSubmit={e=>{e.preventDefault();save();}} className="editor-form">
    <p className="text-sm text-[var(--muted)]">Record a city memory and your personal ratings.</p>
    <label>City<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Florence"/></label>
    <label>Country<select required value={code} onChange={e=>setCode(e.target.value)}><option value="">Select a country</option>{countries.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
    <div className="grid grid-cols-2 gap-3"><label>Start date<input type="date" value={start} onChange={e=>setStart(e.target.value)}/></label><label>End date<input type="date" min={start||undefined} value={end} onChange={e=>setEnd(e.target.value)}/></label></div>
    <details><summary className="cursor-pointer text-sm font-semibold">Map coordinates (optional)</summary><p className="my-2 text-xs text-[var(--muted)]">Without coordinates, a new city is placed at the country centre.</p><div className="grid grid-cols-2 gap-3"><label>Latitude<input type="number" step="any" min="-90" max="90" value={lat} onChange={e=>setLat(e.target.value)}/></label><label>Longitude<input type="number" step="any" min="-180" max="180" value={lng} onChange={e=>setLng(e.target.value)}/></label></div></details>
    <fieldset><legend className="mb-2 font-semibold">Ratings · 1 to 10</legend><div className="grid grid-cols-2 gap-3">{criteria.map(k=><label key={k}>{k}<select value={scores[k]||''} onChange={e=>setScores(s=>({...s,[k]:e.target.value?+e.target.value:undefined}))}><option value="">Unrated</option>{Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>)}</div></fieldset>
    <label>Moment to remember<input maxLength={240} value={moment} onChange={e=>setMoment(e.target.value)}/></label>
    <label>Story<textarea rows={4} maxLength={20000} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
    <label className="button-secondary cursor-pointer"><ImagePlus size={17}/>Add photos<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={busy} onChange={e=>{void addFiles(e.target.files);e.target.value='';}}/></label>
    {photos.map(p=><div key={p.id} className="flex items-center justify-between gap-2 text-sm"><span>{p.alt}</span><button type="button" className="icon-button" aria-label={'Remove '+p.alt} onClick={()=>setPhotos(s=>s.filter(x=>x.id!==p.id))}><X size={16}/></button></div>)}
    {error&&<p className="error-text" role="alert">{error}</p>}
    <div className="flex justify-end gap-3"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button type="submit" disabled={busy} className="button-primary">{busy?'Processing…':'Save visit'}</button></div>
  </form></Modal>;
}
