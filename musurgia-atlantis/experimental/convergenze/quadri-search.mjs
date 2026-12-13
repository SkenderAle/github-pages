// GENEALOGIA009: query-scoped family projection; no invented personal relationships or repertoire bindings.
const ROOT='n00130';
const keyOf=w=>w.graphId||'m46:'+w.author+':'+w.key;
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const spellings={tushmalov:['Mikhail Tushmalov','Mikhail Touschmaloff','Michail Tusmalov'],gorchakov:['Sergei Gorchakov','Sergey Gorchakov','Sergej Gortschakow'],elp:['ELP','Emerson Lake and Palmer'],ashkenazy:['Vladimir Ashkenazi','Vladimir Aschkenasi'],horowitz:['Vladimir Horovitz']};
export function buildQuadriIndex(graph,bindings,globalRecords,scope){
 if(scope.schema!=='atlantis-family-scope-v1'||scope.root!==ROOT||!Array.isArray(scope.records)||scope.records.length<15)throw Error('Registro Quadri inatteso');
 const byId=new Map(graph.nodes.map(n=>[n.id,n])),owner=new Map([...bindings].map(([id,k])=>[k,id]));
 const works=new Map(),credits=new Map(),parent=new Map(),newNodes=[],roles=new Map(),searchAliases=new Map(),globalPairs=new Set();
 const global=globalRecords.filter(r=>r.source.graphId===ROOT);
 if(global.length!==2)throw Error('Genealogie globali Quadri inattese');
 function work(id,name){if(!works.has(id))works.set(id,{id,name:byId.get(id)?.name||name,category:'opera musicale',layer:'genealogy'});}
 function credit(id,w,role,sources=[]){
  if(!byId.has(id)||byId.get(id).hold)throw Error('Credito privo di identità '+id);
  if(!credits.has(id))credits.set(id,[]);
  if(credits.get(id).some(e=>e.target===w))throw Error('Credito duplicato '+w);
  credits.get(id).push({id:'quadri:credit:'+id+':'+w,source:id,target:w,label:role,kind:'genealogy',sources,origin:'Crediti della famiglia dei Quadri',uncertain:false});
 }
 function derive(r,u,v){
  if(parent.has(v)||!works.has(u)||!works.has(v)||u===v||!r.sources?.length)throw Error('Derivazione non valida '+r.id);
  parent.set(v,{id:r.id,source:u,target:v,label:r.predicate,description:r.description||'',sources:r.sources,kind:'genealogy',origin:'Genealogia delle opere',uncertain:false,direction:'original_to_derived',reverseLabel:'Deriva da'});
 }
 const original=global[0].source,originalOwner=owner.get(original.author);
 work(ROOT,original.label);credit(originalOwner,ROOT,'Compositore dell’originale');
 for(const r of global){
  const id=keyOf(r.target),person=owner.get(r.target.author);
  if(r.target.graphId&&!byId.has(id))throw Error('Opera storica assente '+id);
  work(id,r.target.label);credit(person,id,r.predicate,r.sources);derive(r,ROOT,id);
  globalPairs.add([originalOwner,person].sort().join('|'));
 }
 for(const r of scope.records){
  const k=r.authorId.split(':').at(-1),variants=[r.authorName,...(spellings[k]||[])],signature=x=>norm(x).split(' ').sort().join(' '),signatures=new Set(variants.map(signature));
  const collision=graph.nodes.find(n=>/person|gruppo|compositor/i.test(n.category||'')&&signatures.has(signature(n.name)));
  if(collision||byId.has(r.targetId)||works.has(r.targetId))throw Error('Identità da riconciliare '+r.authorId);
  let n=byId.get(r.authorId);
  if(n){
   if(!r.reusesArtist||!roles.has(r.authorId)||n.name!==r.authorName||n.category!==r.authorCategory)throw Error('Identità da riconciliare '+r.authorId);
  }else{
   if(r.reusesArtist)throw Error('Riuso privo di identità '+r.authorId);
   n={id:r.authorId,name:r.authorName,category:r.authorCategory,layer:'genealogy-family'};
   byId.set(n.id,n);newNodes.push(n);roles.set(n.id,r.predicate);searchAliases.set(n.id,variants.join(' '));
  }
  work(r.targetId,r.label);credit(n.id,r.targetId,r.predicate,r.sources);derive(r,r.sourceId,r.targetId);
 }
 for(const c of scope.additionalCredits||[]){
  const signature=x=>norm(x).split(' ').sort().join(' ');
  const collision=graph.nodes.find(n=>/person|gruppo|compositor/i.test(n.category||'')&&signature(n.name)===signature(c.authorName));
  if(collision||byId.has(c.authorId)||!works.has(c.targetId)||!c.sources?.length)throw Error('Credito da riconciliare '+c.authorId);
  const n={id:c.authorId,name:c.authorName,category:c.authorCategory,layer:'genealogy-family'};
  byId.set(n.id,n);newNodes.push(n);roles.set(n.id,c.role);searchAliases.set(n.id,c.authorName);
  credit(n.id,c.targetId,c.role,c.sources);
 }
 const extras=(scope.additionalCredits||[]).length,uniqueArtists=new Set(scope.records.map(r=>r.authorId)).size;
 if(newNodes.length!==uniqueArtists+extras||works.size!==scope.records.length+3||parent.size!==scope.records.length+2||credits.size!==uniqueArtists+3+extras)throw Error('Cardinalità famiglia Quadri inattesa');
 return {newNodes,works,credits,parent,roles,searchAliases,globalPairs};
}
const step=(edge,from,to)=>({edge,from,to,againstOriginal:edge.source!==from});
function ancestry(index,credit){
 const nodes=[credit.source,credit.target],steps=[step(credit,credit.source,credit.target)],visited=new Set(nodes);
 while(index.parent.has(nodes.at(-1))){
  const e=index.parent.get(nodes.at(-1)),from=nodes.at(-1),to=e.source;
  if(visited.has(to))throw Error('Ciclo genealogico');
  visited.add(to);nodes.push(to);steps.push(step(e,from,to));
 }
 return {nodes,steps};
}
export function projectQuadriPair(index,a,b){
 const empty={nodes:[],edges:[],common:[],direct:[],count:0};
 if(!index||a===b||!index.credits.has(a)||!index.credits.has(b)||index.globalPairs.has([a,b].sort().join('|')))return empty;
 const pathsA=index.credits.get(a).map(c=>ancestry(index,c)),pathsB=index.credits.get(b).map(c=>ancestry(index,c));
 const nodes=new Map(),edges=new Map(),common=new Map(),derivations=new Set();
 for(const pa of pathsA)for(const pb of pathsB){
  const id=pa.nodes.slice(1).find(n=>pb.nodes.slice(1).includes(n));
  if(!id)continue;
  const cut=(p)=>{const i=p.nodes.indexOf(id);return {nodes:p.nodes.slice(0,i+1),steps:p.steps.slice(0,i)};};
  const pathA=cut(pa),pathB=cut(pb);
  for(const p of [pathA,pathB]){
   for(const n of p.nodes)if(index.works.has(n))nodes.set(n,index.works.get(n));
   for(const s of p.steps){edges.set(s.edge.id,s.edge);if(s.edge.direction==='original_to_derived')derivations.add(s.edge.id);}
  }
  const route={id,kind:'genealogy',distanceA:pathA.steps.length,distanceB:pathB.steps.length,pathA,pathB};
  if(common.has(id))common.get(id).routes.push(route);else common.set(id,{...route,routes:[route]});
 }
 return {nodes:[...nodes.values()],edges:[...edges.values()],common:[...common.values()],direct:[],count:derivations.size};
}
