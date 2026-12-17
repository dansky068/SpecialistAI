// Static hosts serve the journal and rankings from their own directories.
const path=location.pathname;
export const basePath=path.replace(/(?:journal|rankings)\/(?:index\.html)?$|index\.html$/,'').replace(/\/?$/,'/');
export function routeHref(page:'atlas'|'journal'|'rankings'){
  return basePath+(page==='atlas'?'':page+'/');
}
export function currentRoute(){
  const hash=location.hash.match(/^#\/(.+)$/)?.[1];
  if(hash)return hash;
  const match=location.pathname.match(/\/(journal|rankings)\/(?:index\.html)?$/);
  return match?.[1]||'atlas';
}
