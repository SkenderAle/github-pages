// SEMANTICA004: scope personal relations by documented geographic/historical incidence.
// A common context is not evidence that a collaboration happened there.
const isPerson=n=>['persona','persone'].includes(n?.category);
const isContext=n=>n&&(n.layer==='geo'||n.layer==='epoch'||/^(luoghi|area geografica|epoca|epoca \/ contesto|periodi storici|contesti storici)$/i.test(n.category||''));
export function contextPair(nodes,a,b,edges=[]){
 const by=new Map(nodes.map(n=>[n.id,n]));const contextIds=new Set(edges.filter(e=>e.kind==='context'&&['epoche','geografia'].includes(e.origin)).map(e=>e.target));const valid=id=>isContext(by.get(id))||(!isPerson(by.get(id))&&contextIds.has(id));
 if(isPerson(by.get(a))&&valid(b))return {author:a,context:b,label:by.get(b).name};
 if(isPerson(by.get(b))&&valid(a))return {author:b,context:a,label:by.get(a).name};
 return null;
}
export function contextProjection({pair,data,a,b}){
 const {author,context,label}=pair,by=new Map(data.nodes.map(n=>[n.id,n])),other=(e,id)=>e.source===id?e.target:e.source;
 const touches=(e,id)=>e.source===id||e.target===id;
 const direct=data.edges.filter(e=>e.kind==='context'&&touches(e,author)&&touches(e,context));
 const contextEdges=new Map(),relEdges=new Map();
 for(const e of data.edges){
  if(e.kind==='context'&&touches(e,context)&&isPerson(by.get(other(e,context)))){const p=other(e,context);if(!contextEdges.has(p))contextEdges.set(p,[]);contextEdges.get(p).push(e);}
  if(e.kind==='relations'&&touches(e,author)&&isPerson(by.get(other(e,author)))){const p=other(e,author);if(!relEdges.has(p))relEdges.set(p,[]);relEdges.get(p).push(e);}
 }
 const allowed=new Map(direct.map(e=>[e.id,e])),common=[];
 const path=(start,e)=>({nodes:[start,other(e,start)],steps:[{from:start,to:other(e,start),edge:e,againstOriginal:e.source!==start}]});
 for(const [id,rels] of relEdges){
  if(id===author||!contextEdges.has(id))continue;
  const ce=contextEdges.get(id);for(const e of [...rels,...ce])allowed.set(e.id,e);
  const pa=path(author,rels[0]),pb=path(context,ce[0]);const row={id,distanceA:1,distanceB:1,pathA:a===author?pa:pb,pathB:a===author?pb:pa,kind:'context'};
  common.push({...row,routes:[row]});
 }
 common.sort((x,y)=>by.get(x.id).name.localeCompare(by.get(y.id).name,'it'));
 return {nodes:[],edges:[],result:{mode:'theme',direct,common,shared:common,allowed:[...allowed.values()],theme:{kind:'context',label,records:0,people:common.length,incidences:direct.length}}};
}
