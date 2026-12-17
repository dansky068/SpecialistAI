import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search, SlidersHorizontal } from 'lucide-react';
import { useDiary } from '../DiaryContext';
import { average, countryName, criteria, scoreText } from '../data/diary';
import type { Criterion, Scores, Visit } from '../data/diary';
import { continents } from '../data/types';
export default function RankingsPage(){
  const {diary,openVisit}=useDiary();
  const [selected,setSelected]=useState<Criterion[]>([...criteria]),[columns,setColumns]=useState<Criterion[]>([...criteria]);
  const [sort,setSort]=useState<Criterion|'Average'>('Average'),[high,setHigh]=useState(true);
  const [query,setQuery]=useState(''),[scope,setScope]=useState('Whole world'),[showColumns,setShowColumns]=useState(false);
  const cities=useMemo(()=>{
    const groups=new Map<string,Visit[]>();
    for(const visit of diary.visits){
      const key=visit.country+'|'+visit.name.trim().toLocaleLowerCase();
      groups.set(key,[...(groups.get(key)||[]),visit]);
    }
    return [...groups.values()].map(visits=>{
      const latest=[...visits].sort((a,b)=>b.start.localeCompare(a.start))[0];
      const scores:Scores={};
      for(const k of criteria){const values=visits.map(v=>v.scores[k]).filter((n):n is number=>typeof n==='number'&&n>=1&&n<=10);
        if(values.length)scores[k]=values.reduce((a,b)=>a+b,0)/values.length;}
      return {...latest,scores};
    });
  },[diary.visits]);
  const rows=useMemo(()=>{
    const value=(v:Visit)=>sort==='Average'?average(v,selected):v.scores[sort]??null;
    return cities.filter(v=>(v.name+' '+countryName(v.country)).toLowerCase().includes(query.toLowerCase())&&
      (scope==='Whole world'||continents.includes(scope)&&scope!=='Whole world'&&countryContinent(v.country)===scope||scope.startsWith('group:')&&diary.groups.find(g=>g.id===scope.slice(6))?.codes.includes(v.country)))
      .sort((a,b)=>{const x=value(a),y=value(b);return x===null&&y===null?a.name.localeCompare(b.name):x===null?1:y===null?-1:(high?y-x:x-y)||a.name.localeCompare(b.name);});
  },[cities,diary.groups,query,scope,sort,high,selected]);
  function toggle(k:Criterion){setSelected(s=>s.includes(k)?s.filter(x=>x!==k):[...s,k]);}
  return <main className="page-shell"><p className="eyebrow">YOUR PERSONAL CITY LEADERBOARD</p><h1 className="page-title">The places that stayed with you.</h1><p className="page-intro">Compare your cities by what matters to you. Find your favourites, one rating at a time.</p>
    <div className="filter-bar"><label className="search-field"><Search size={18}/><span className="sr-only">Search rankings</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a city or country…"/></label>
      <label className="sr-only" htmlFor="ranking-scope">Geographic scope</label><select id="ranking-scope" className="field-control" value={scope} onChange={e=>setScope(e.target.value)}>{continents.map(c=><option key={c}>{c}</option>)}{diary.groups.map(g=><option key={g.id} value={'group:'+g.id}>{g.name}</option>)}</select>
      <label className="ml-auto flex items-center gap-2 text-sm text-[var(--muted)]">Sort by<select className="field-control" value={sort} onChange={e=>setSort(e.target.value as Criterion|'Average')}><option>Average</option>{criteria.map(k=><option key={k}>{k}</option>)}</select></label>
      <button className="button-secondary" onClick={()=>setHigh(!high)}>{high?<ArrowDown size={16}/>:<ArrowUp size={16}/>} {high?'High to low':'Low to high'}</button>
      <button className="button-secondary" aria-expanded={showColumns} onClick={()=>setShowColumns(!showColumns)}><SlidersHorizontal size={16}/>Columns</button>
    </div>
    {showColumns&&<fieldset className="mb-4 flex flex-wrap gap-3"><legend className="mb-2 text-sm font-semibold">Visible columns</legend>{criteria.map(k=><label key={k} className="check-chip"><input type="checkbox" checked={columns.includes(k)} onChange={()=>setColumns(s=>s.includes(k)?s.filter(x=>x!==k):[...s,k])}/>{k}</label>)}</fieldset>}
    <fieldset className="mb-6 flex flex-wrap items-center gap-2"><legend className="mb-2 text-sm font-semibold">Include in average</legend>{criteria.map(k=><label key={k} className="check-chip"><input type="checkbox" checked={selected.includes(k)} onChange={()=>toggle(k)}/>{k}</label>)}</fieldset>
    <p className="mb-4 text-sm text-[var(--muted)]">{rows.length} cities · {selected.length} criteria selected</p>
    <div className="table-scroll"><table className="ranking-table"><caption className="sr-only">City rankings. Select a city to open its diary.</caption><thead><tr><th scope="col">Rank</th><th scope="col">City</th>{criteria.filter(k=>columns.includes(k)).map(k=><th key={k} scope="col" aria-sort={sort===k?(high?'descending':'ascending'):undefined}><button onClick={()=>{if(sort===k)setHigh(!high);else{setSort(k);setHigh(true);}}}>{k}</button></th>)}<th scope="col" aria-sort={sort==='Average'?(high?'descending':'ascending'):undefined}><button onClick={()=>{if(sort==='Average')setHigh(!high);else{setSort('Average');setHigh(true);}}}>Average {sort==='Average'&&(high?'↓':'↑')}</button></th></tr></thead>
      <tbody>{rows.map((v,i)=><tr key={v.id}><td>{i+1}</td><th scope="row"><button className="text-left font-semibold text-[var(--action)]" onClick={()=>openVisit(v.id)}>{v.name}<small className="mt-1 block font-normal text-[var(--muted)]">{countryName(v.country)}</small></button></th>{criteria.filter(k=>columns.includes(k)).map(k=><td key={k}>{v.scores[k]===undefined?'—':Number(v.scores[k]!.toFixed(1))}</td>)}<td className="font-bold text-[var(--action)]">{scoreText(average(v,selected))}</td></tr>)}</tbody></table></div>
    {!rows.length&&<p className="mt-4 text-sm">No matching visits.</p>}<p className="mt-4 text-xs leading-6 text-[var(--muted)]">Repeated visits are averaged per criterion. Unrated criteria are skipped. Ties are sorted by city name.</p>
  </main>;
}
import countrySource from '../data/countries.json';
const countryContinents=new Map(countrySource.map(c=>[c.code,c.continent]));
function countryContinent(code:string){return countryContinents.get(code);}
