import { createContext, useContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Diary } from './data/diary';
export interface DiaryContextValue {
  diary:Diary;
  update:Dispatch<SetStateAction<Diary>>;
  openVisit:(id:string)=>void;
  editVisit:(id?:string,country?:string)=>void;
}
export const DiaryContext=createContext<DiaryContextValue|null>(null);
export function useDiary(){
  const value=useContext(DiaryContext);
  if(!value)throw new Error('Diary context unavailable');
  return value;
}
