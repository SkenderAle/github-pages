// GENEALOGIA003 — pair-local work genealogy, independent of generic graph depth.
// All historical direction is original -> derivative, regardless of query order.
export function projectGenealogy(graph, authorKeys, a, b, records){
 const empty={nodes:[],edges:[],common:[],direct:[],count:0};
 if(a===b||!authorKeys.has(a)||!authorKeys.has(b))return empty;
 const existing=new Map(graph.nodes.map(n=>[n.id,n]));
 if(!existing.has(a)||!existing.has(b)||existing.get(a).hold||existing.get(b).hold)return empty;
 const ka=authorKeys.get(a),kb=authorKeys.get(b),out={...empty,nodes:[],edges:[],common:[],direct:[]};
 const seen=new Set(),edgeMap=new Map(),nodeMap=new Map(),commonMap=new Map(),groups=new Map();
 const ensure=(w,owner)=>{
  const id=w.graphId||"m46:"+w.author+":"+w.key;
  if(w.graphId&&!existing.has(id))throw Error("Identità storica non disponibile: "+id);
  if(!existing.has(id))nodeMap.set(id,{id,name:w.label+" ("+existing.get(owner).name+")",category:"opera musicale",layer:"genealogy"});
  return id;
 };
 const add=e=>{if(!edgeMap.has(e.id))edgeMap.set(e.id,e);return edgeMap.get(e.id)};
 const step=(e,from,to)=>({from,to,edge:e,againstOriginal:e.source!==from});
 for(const r of records){
  if(!((r.source.author===ka&&r.target.author===kb)||(r.source.author===kb&&r.target.author===ka)))continue;
  const forward=r.source.author===ka,original=forward?a:b,derived=forward?b:a;
  const u=ensure(r.source,original),v=ensure(r.target,derived);
  if(u===v||seen.has(u+"|"+v+"|"+r.predicate))continue;
  seen.add(u+"|"+v+"|"+r.predicate);
  const props={kind:"genealogy",uncertain:false,status:"",sources:r.sources,origin:"Genealogia delle opere"};
  const e1=add({...props,id:"genealogy:author:"+u,source:original,target:u,label:"Compositore dell'originale"});
  const e2=add({...props,id:"genealogy:author:"+v,source:derived,target:v,label:"Autore della derivazione"});
  const e3=add({...props,id:r.id,source:u,target:v,label:r.predicate,description:r.description||"",reverseLabel:"Deriva da",direction:"original_to_derived"});
  if(r.preserveEdge){
   const historical=graph.edges.filter(e=>(e.originalId===r.preserveEdge||e.id==="graph:"+r.preserveEdge)&&((e.source===u&&e.target===v)||(e.source===v&&e.target===u)));
   if(historical.length>1)throw Error("Attestazione storica ambigua: "+r.preserveEdge);
   if(historical.length){
    e3.reconciledEdgeIds=historical.map(e=>e.id);
    e3.historicalAttestations=historical;
    e3.sources=[...new Set([...(e3.sources||[]),...historical.flatMap(e=>e.sources||[])])];
   }
  }
  const pa={nodes:[original,u],steps:[step(e1,original,u)]},pb={nodes:[derived,v,u],steps:[step(e2,derived,v),step(e3,v,u)]};
  const route={id:u,kind:"genealogy",distanceA:forward?1:2,distanceB:forward?2:1,pathA:forward?pa:pb,pathB:forward?pb:pa};
  const prior=commonMap.get(u);if(prior)prior.routes.push(route);else commonMap.set(u,{...route,routes:[route]});
  const groupKey=original+"|"+derived; if(!groups.has(groupKey))groups.set(groupKey,{original,derived,records:[]});groups.get(groupKey).records.push(r);
 }
 for(const g of groups.values()){
  const sources=[...new Set(g.records.flatMap(r=>r.sources))];
  out.direct.push({id:"genealogy:summary:"+g.original+":"+g.derived,source:g.original,target:g.derived,kind:"genealogy",label:"Derivazioni musicali · "+g.records.length+" coppie",description:g.records.map(r=>r.source.label+" → "+r.target.label+" ("+r.predicate+")").join("\n"),sources,origin:"Sintesi delle opere documentate",uncertain:false,status:"",direction:"original_to_derived"});
 }
 return {...out,nodes:[...nodeMap.values()],edges:[...edgeMap.values()],common:[...commonMap.values()],count:seen.size};
}
export function attachGenealogy(result,p){
 if(!p.count)return result;
 const map=new Map(result.common.map(c=>[c.id,c]));
 for(const c of p.common){const old=map.get(c.id);if(old)map.set(c.id,{...old,routes:[...old.routes,...c.routes]});else map.set(c.id,c);}
 const unique=arr=>[...new Map(arr.map(e=>[e.id,e])).values()];
 const reconciled=new Map(p.edges.flatMap(e=>(e.reconciledEdgeIds||[]).map(id=>[id,e])));
 const replacePath=path=>path?{...path,steps:path.steps.map(s=>{
  const e=reconciled.get(s.edge.id);return e?{...s,edge:e,againstOriginal:e.source!==s.from}:s;
 })}:path;
 const replaceRoute=r=>({...r,pathA:replacePath(r.pathA),pathB:replacePath(r.pathB)});
 const common=[...map.values()].map(c=>({...replaceRoute(c),routes:c.routes.map(replaceRoute)}));
 const replaceEdge=e=>reconciled.get(e.id)||e;
 return {...result,common,direct:unique([...result.direct.map(replaceEdge),...p.direct]),allowed:unique([...(result.allowed||[]).map(replaceEdge),...p.edges]),genealogyCount:p.count};
}
