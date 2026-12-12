// CONVERGENZE005 — multi-layer evidence projection, not a new historical assertion.
import {compareGraph} from './compare-core.mjs';
export const birthFacts={
 n00262:{birth:1707,death:1793,source:"https://carlogoldoni.visitmuve.it/en/il-museo/museum/carlo-goldoni/"},
 n00268:{birth:1685,death:1759,source:"https://www.treccani.it/enciclopedia/georg-friedrich-handel/"},
 n00270:{birth:1732,death:1809,source:"https://www.treccani.it/enciclopedia/franz-joseph-haydn/"},
 n00332:{birth:1756,death:1791,source:"https://www.treccani.it/enciclopedia/wolfgang-amadeus-mozart/"},
 n00187:{birth:1770,death:1827,source:"https://www.bonn.de/bonn-erleben/beethoven/beethoven-kuenstler?loc=en"}
};
export function chronology(a,b,facts=birthFacts,threshold=100){
 const x=facts[a],y=facts[b];if(!x||!y||!Number.isInteger(x.birth)||!Number.isInteger(y.birth))return null;
 const delta=Math.abs(x.birth-y.birth);if(delta>threshold)return null;
 const overlap=Number.isInteger(x.death)&&Number.isInteger(y.death)?Math.max(0,Math.min(x.death,y.death)-Math.max(x.birth,y.birth)):null;
 return {id:"chronology:"+[a,b].sort().join(":"),source:a,target:b,kind:"chronology",uncertain:false,label:"Prossimità cronologica · "+delta+" anni tra le nascite",description:x.birth+" – "+y.birth+(overlap===null?"":" · sovrapposizione delle vite: circa "+overlap+" anni"),status:"Criterio calcolato (soglia "+threshold+" anni); non attesta un rapporto personale o stilistico",sources:[x.source,y.source].filter(Boolean),origin:"Cronologia biografica"};
}
export function compareLayers(nodes,edges,a,b,{depth=1,includeUncertain=false,layers=["relations","context","documentary","chronology"],threshold=100,facts=birthFacts}={}){
 const byId=new Map(),direct=[],allowed=[];
 for(const kind of layers){
  if(kind==="chronology"){const e=chronology(a,b,facts,threshold);if(e){direct.push(e);allowed.push(e);}continue;}
  const uncertain=kind==="context"||includeUncertain;
  const r=compareGraph(nodes,edges,a,b,{mode:kind,depth:kind==="relations"?depth:1,includeUncertain:uncertain});
  direct.push(...r.direct);allowed.push(...edges.filter(e=>e.kind===kind&&(!e.uncertain||uncertain)));
  for(const c of r.common){
   const route={...c,kind};
   let row=byId.get(c.id);
   if(!row){row={...c,routes:[]};byId.set(c.id,row);}
   row.routes.push(route);
   if(c.distanceA+c.distanceB<row.distanceA+row.distanceB)Object.assign(row,{distanceA:c.distanceA,distanceB:c.distanceB,pathA:c.pathA,pathB:c.pathB});
  }
 }
 const common=[...byId.values()].sort((x,y)=>x.distanceA+x.distanceB-y.distanceA-y.distanceB||x.id.localeCompare(y.id));
 return {mode:"all",layers,direct,common,shared:common.filter(c=>c.routes.some(r=>r.distanceA===1&&r.distanceB===1)),allowed};
}
export function networkProjection(result,a,b,items,max=90){
 const nodes=new Set([a,b]);
 for(const c of items){nodes.add(c.id);for(const r of c.routes||[c])for(const p of [r.pathA,r.pathB])for(const id of p.nodes)nodes.add(id);}
 const ids=[...nodes].slice(0,max),keep=new Set(ids),edges=new Map();
 for(const e of [...(result.allowed||[]),...result.direct]){if(!keep.has(e.source)||!keep.has(e.target)||e.source===e.target)continue;const key=[e.source,e.target].sort().join("|")+"|"+e.kind;let row=edges.get(key);if(!row){row={key,source:e.source,target:e.target,kind:e.kind,evidence:[]};edges.set(key,row);}if(!row.evidence.some(x=>x.id===e.id))row.evidence.push(e);}
 return {ids,edges:[...edges.values()],truncated:nodes.size>max};
}
