export interface Country { code:string; id:string; name:string; lat:number; lng:number; region:string; continent:string; point:number[]; }
export interface MapNode { id:string; type:string; name:string; x?:number; y?:number; width?:number; height?:number; geometry?:string; viewBox?:number[]; fill?:string; stroke?:string; strokeWidth?:number; content?:string; fontSize?:number; }
export interface Viewport { x:number; y:number; k:number; }
export interface City { name:string; country:string; date:string; score:string; point:[number,number]; icon:'building'|'landmark'; }
export const cities:City[]=[
 {name:'Florence',country:'IT',date:'12–15 Jun 2026',score:'8.5',point:[506.0585839628553,152.73002495009513],icon:'building'},
 {name:'Rome',country:'IT',date:'08–11 Jun 2026',score:'8.2',point:[509.1919353084292,158.21822243364375],icon:'landmark'},
 {name:'Lisbon',country:'PT',date:'18–21 Mar 2026',score:'8.2',point:[458.33457864124546,167.60245193418143],icon:'building'},
 {name:'Barcelona',country:'ES',date:'23–26 Mar 2026',score:'8.0',point:[485.08375868281433,159.71928121108624],icon:'landmark'},
 {name:'Paris',country:'FR',date:'02–05 May 2026',score:'8.3',point:[485.2975771186529,137.9797173999865],icon:'landmark'},
 {name:'Prague',country:'CZ',date:'08–10 Feb 2026',score:'8.2',point:[512.2738396085824,134.4516793296487],icon:'building'},
 {name:'Kyoto',country:'JP',date:'03–07 Apr 2026',score:'9.0',point:[806.5749795605611,178.60694892200894],icon:'landmark'},
 {name:'Bangkok',country:'TH',date:'10–13 Jan 2026',score:'7.7',point:[734.5777783740979,241.81659278808638],icon:'building'},
 {name:'New York',country:'US',date:'17–21 Sep 2026',score:'7.7',point:[306.10090473565606,161.72323676530232],icon:'building'},
];
export const visitedCodes=['FR','IT','ES','PT','CZ','DE','AT','NL','GB','JP','TH','US'];
export const continents=['Whole world','Africa','Asia','Europe','North America','South America','Oceania','Antarctica'];
export const continentBounds:Record<string,[number,number,number,number]>={
 'Whole world':[0,0,960,560],Europe:[380,65,300,175],Asia:[550,65,400,320],Africa:[440,205,220,245],
 'North America':[125,55,320,290],'South America':[270,280,190,250],Oceania:[750,290,210,240],Antarctica:[0,0,960,560],
};
