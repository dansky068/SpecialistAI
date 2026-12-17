import { useState } from 'react';
import { useDiary } from '../DiaryContext';
import { basePath } from '../routes';
import type { Diary } from '../data/diary';
import { Modal } from './Modal';

async function encodeDiary(diary:Diary){
  return {...diary,visits:await Promise.all(diary.visits.map(async v=>({...v,photos:await Promise.all(v.photos.map(async p=>{
    if(!p.blob)return p;
    const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(p.blob!);});
    return {id:p.id,alt:p.alt,data};
  }))})))};
}
function decodeDiary(raw:unknown):Diary{
  const d=raw as Omit<Diary,'visits'> & {visits:Array<Omit<Diary['visits'][number],'photos'>&{photos:Array<Diary['visits'][number]['photos'][number]&{data?:string}>}>};
  if(d?.version!==1||!Array.isArray(d.visits)||!Array.isArray(d.visited)||!Array.isArray(d.groups))throw new Error('Invalid diary data.');
  return {...d,visits:d.visits.map(v=>({...v,photos:v.photos.map(p=>{
    if(!p.data)return p;
    if(!/^data:image\/(webp|jpeg|png|avif);base64,/.test(p.data))throw new Error('Invalid photo data.');
    const [header,body]=p.data.split(','),bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0));
    return {id:p.id,alt:p.alt,blob:new Blob([bytes],{type:header.slice(5,header.indexOf(';'))})};
  })}))};
}
export function AccountDialog({onClose}:{onClose:()=>void}){
  const {diary,update}=useDiary();
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[invite,setInvite]=useState('');
  const [session,setSession]=useState<{email:string;csrf:string;revision:number}|null>(null);
  const [register,setRegister]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const [connected,setConnected]=useState(false),[checked,setChecked]=useState(false);
  async function request(action:string,body:Record<string,unknown>={},csrf=session?.csrf){
    const response=await fetch(basePath+'api.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...(csrf?{'X-CSRF-Token':csrf}:{})},body:JSON.stringify({action,...body})});
    if(!response.ok){const result=await response.json().catch(()=>({error:'Online sync is unavailable.'}));throw new Error(result.error||'Request failed.');}
    return response.json();
  }
  async function check(){
    setBusy(true);setMessage('');
    try{const r=await request('status');setConnected(true);setSession(r.email?{email:r.email,csrf:r.csrf,revision:r.revision}:null);}
    catch(e){setMessage(e instanceof Error?e.message:'Online sync is unavailable.');}finally{setChecked(true);setBusy(false);}
  }
  async function signIn(){
    setBusy(true);setMessage('');
    try{const status=await request('status');const r=await request(register?'register':'login',{email,password,invite},status.csrf);setSession({email:r.email,csrf:r.csrf,revision:r.revision});setPassword('');setInvite('');}
    catch(e){setMessage(e instanceof Error?e.message:'Sign-in failed.');}finally{setBusy(false);}
  }
  async function sync(direction:'push'|'pull'){
    if(!session)return;
    if(!confirm(direction==='push'?'Upload this device’s diary to your online account?':'Replace this device’s diary with the online copy?'))return;
    setBusy(true);setMessage('');
    try{
      if(direction==='push'){const r=await request('save',{revision:session.revision,diary:await encodeDiary(diary)});setSession({...session,revision:r.revision});}
      else {const r=await request('load');if(!r.diary)throw new Error('No online diary exists yet.');update(decodeDiary(r.diary));setSession({...session,revision:r.revision});}
      setMessage(direction==='push'?'Online copy saved.':'Online copy restored.');
    }catch(e){setMessage(e instanceof Error?e.message:'Sync failed.');}finally{setBusy(false);}
  }
  async function exportDiary(){
    try{const blob=new Blob([JSON.stringify(await encodeDiary(diary))],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='wayfarer-diary.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
    catch{setMessage('Could not export the diary.');}
  }
  async function importDiary(file?:File){
    if(!file||!confirm('Replace this device’s diary with the selected backup?'))return;
    try{if(file.size>32*1024*1024)throw new Error('Backup is too large.');update(decodeDiary(JSON.parse(await file.text())));setMessage('Backup restored.');}
    catch(e){setMessage(e instanceof Error?e.message:'Invalid backup.');}
  }
  return <Modal title="Your diary storage" onClose={onClose}><div className="editor-form">
    <p className="text-sm leading-6 text-[var(--muted)]">Your diary is stored in this browser. Download a backup to move it to another device.</p>
    <div className="flex flex-wrap gap-3"><button className="button-secondary" onClick={()=>void exportDiary()}>Download backup</button><label className="button-secondary cursor-pointer">Restore backup<input type="file" accept="application/json,.json" className="sr-only" onChange={e=>{void importDiary(e.target.files?.[0]);e.target.value='';}}/></label></div>
    <div className="border-t border-[var(--line)] pt-4"><h3 className="font-semibold">Online account</h3>
    {location.protocol!=='https:'?<p className="mt-2 text-sm text-[var(--muted)]">Online sign-in requires HTTPS. Local storage and backups remain available.</p>:
      !checked?<button className="button-secondary mt-3" disabled={busy} onClick={()=>void check()}>Check online availability</button>:
      connected&&session?<div className="editor-form mt-3"><p className="text-sm">Signed in as {session.email}</p><div className="flex flex-wrap gap-2"><button className="button-primary" disabled={busy} onClick={()=>void sync('push')}>Save online</button><button className="button-secondary" disabled={busy} onClick={()=>void sync('pull')}>Restore online</button><button className="button-secondary" disabled={busy} onClick={()=>{void request('logout').then(()=>{setSession(null);setChecked(false);}).catch(()=>setMessage('Sign-out failed.'));}}>Sign out</button></div></div>:
      connected?<form className="editor-form mt-3" onSubmit={e=>{e.preventDefault();void signIn();}}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete={register?'new-password':'current-password'} minLength={12} required value={password} onChange={e=>setPassword(e.target.value)}/></label>{register&&<label>Invitation token<input type="password" autoComplete="off" required value={invite} onChange={e=>setInvite(e.target.value)}/></label>}<div className="flex gap-3"><button className="button-primary" disabled={busy}>{register?'Create account':'Sign in'}</button><button type="button" className="button-secondary" onClick={()=>setRegister(!register)}>{register?'Sign in instead':'Create account'}</button></div></form>:null}
    </div>{message&&<p role="status" className="text-sm text-[var(--muted)]">{message}</p>}
  </div></Modal>;
}
