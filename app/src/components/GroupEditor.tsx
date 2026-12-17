import { useState } from 'react';
import { useDiary } from '../DiaryContext';
import { countries, newId } from '../data/diary';
import { Modal } from './Modal';
export function GroupEditor({onClose}:{onClose:()=>void}){
  const {diary,update}=useDiary();
  const [id,setId]=useState(''),[name,setName]=useState(''),[codes,setCodes]=useState<string[]>([]),[query,setQuery]=useState('');
  function reset(){setId('');setName('');setCodes([]);setQuery('');}
  return <Modal title="Country groups" onClose={onClose}><div className="editor-form">
    <p className="text-sm text-[var(--muted)]">Create a custom region to focus your map and rankings.</p>
    <div className="flex flex-wrap gap-2">{diary.groups.map(g=><button key={g.id} className="button-secondary" onClick={()=>{setId(g.id);setName(g.name);setCodes(g.codes);}}>{g.name}</button>)}<button className="button-secondary" onClick={reset}>New group</button></div>
    <form className="editor-form" onSubmit={e=>{e.preventDefault();if(!name.trim()||!codes.length)return;const group={id:id||newId(),name:name.trim(),codes};update(d=>({...d,groups:id?d.groups.map(g=>g.id===id?group:g):[...d.groups,group]}));onClose();}}>
      <label>Group name<input required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>Find countries<input value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <fieldset><legend className="mb-2 text-sm">{codes.length} countries selected</legend><div className="max-h-56 overflow-y-auto rounded-lg border border-[var(--border)] p-2">{countries.filter(c=>c.name.toLowerCase().includes(query.toLowerCase())).map(c=><label key={c.code} className="flex items-center gap-3 p-2 text-sm"><input type="checkbox" checked={codes.includes(c.code)} onChange={()=>setCodes(s=>s.includes(c.code)?s.filter(x=>x!==c.code):[...s,c.code])}/>{c.name}</label>)}</div></fieldset>
      <div className="flex justify-end gap-3">{id&&<button type="button" className="button-secondary" onClick={()=>{update(d=>({...d,groups:d.groups.filter(g=>g.id!==id)}));onClose();}}>Delete group</button>}<button className="button-primary" disabled={!codes.length}>Save group</button></div>
    </form>
  </div></Modal>;
}
