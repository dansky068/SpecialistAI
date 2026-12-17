import { useEffect, useState } from 'react';
import { newId } from '../data/diary';
import type { Photo } from '../data/diary';
export function PhotoImage({photo,className='',priority=false}:{photo:Photo;className?:string;priority?:boolean}){
  const [url,setUrl]=useState(photo.src||'');
  useEffect(()=>{
    if(!photo.blob){setUrl(photo.src||'');return;}
    const objectUrl=URL.createObjectURL(photo.blob);setUrl(objectUrl);
    return()=>URL.revokeObjectURL(objectUrl);
  },[photo.blob,photo.src]);
  return url?<img src={url} alt={photo.alt} className={className} loading={priority?'eager':'lazy'} decoding="async"/>:null;
}
export async function preparePhoto(file:File):Promise<Photo>{
  if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type))throw new Error('Choose a JPEG, PNG, WebP or AVIF image.');
  if(file.size>15*1024*1024)throw new Error('Each image must be smaller than 15 MB.');
  const bitmap=await createImageBitmap(file);
  try{
    const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image processing is unavailable.');
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Could not process image.')),'image/webp',0.82));
    return {id:newId(),alt:file.name.replace(/\.[^.]+$/,''),blob};
  }finally{bitmap.close();}
}
