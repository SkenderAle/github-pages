// Pair-local reception: keep document, credit, membership and derivation semantics distinct.
export function projectReceptionPair(index,a,b){
 const empty={nodes:[],edges:[],common:[],direct:[],count:0};
 if(!index||a===b||!index.artists.has(a)||!index.artists.has(b))return empty;
 const nodes=new Map(),edges=new Map(),common=new Map(),direct=new Map(),relations=new Set();
 const entity=id=>index.entities.get(id);
 function edge(e){
  const witness=[e.from,e.to].map(entity).find(n=>n.kind==='witness');
  const description=witness?[witness.witnessType,witness.recorded?'Registrazione: '+witness.recorded:'',witness.event?'Evento: '+witness.event:'',witness.venue,witness.release?'Pubblicazione: '+witness.release:'',witness.release_date||witness.release_year].filter(Boolean).join(' · '):(e.description||'');
  return {id:e.id,source:e.from,target:e.to,label:e.kind==='membership'?'Componente del gruppo — '+e.role:e.role,kind:'genealogy',receptionKind:e.kind,description,sources:[...new Set([...e.sources,...(witness?.media||[]).map(m=>m.url)])],origin:'Genealogia e ricezione musicale',uncertain:!!e.uncertain,status:e.status||'',...(e.kind==='derives'?{direction:'original_to_derived'}:{})};
 }
 const step=(e,from,to)=>({edge:e,from,to,againstOriginal:e.source!==from});
 function recordPath(p){for(const id of p.nodes){const n=entity(id);if(n&&!index.artists.has(id))nodes.set(id,{id,name:n.title,category:n.kind==='witness'?'testimonianza musicale':'opera musicale',layer:'genealogy'});}for(const s of p.steps){edges.set(s.edge.id,s.edge);relations.add(s.edge.id);}}
 for(const f of index.families.values()){
  const ids=new Set(f.people.map(p=>p.id));if(!ids.has(a)||!ids.has(b))continue;
  // Quadri already has a verified derivation projection. Add only its membership relations.
  const allowed=f.id==='quadri'?f.relations.filter(e=>e.kind==='membership'):f.relations;
  const adjacency=new Map();
  for(const raw of allowed){const e=edge(raw);for(const id of [e.source,e.target]){if(!adjacency.has(id))adjacency.set(id,[]);adjacency.get(id).push(e);}}
  const directEdges=(adjacency.get(a)||[]).filter(e=>[e.source,e.target].includes(b));
  for(const e of directEdges){direct.set(e.id,e);edges.set(e.id,e);relations.add(e.id);}
  if(f.id==='quadri')continue;
  function reach(start, firstEdge=null){
   const paths=new Map([[start,{nodes:[start],steps:[]}]]),queue=[start];
   while(queue.length){const id=queue.shift(),p=paths.get(id);
    for(const e of adjacency.get(id)||[]){
     if(id===start&&firstEdge&&e.id!==firstEdge.id)continue;
     const to=e.source===id?e.target:e.source;
     if(paths.has(to)||to===a&&start!==a||to===b&&start!==b)continue;
     // No traversal through unrelated credited artists. Membership is the only artist-to-artist hop.
     if(index.artists.has(to)&&e.receptionKind!=='membership')continue;
     if(e.receptionKind==='contains')continue;
     // Move from the testimony to its own work, then from version to antecedent, never to a sibling version.
     if(e.receptionKind==='witness_of'&&e.source!==id||e.receptionKind==='derives'&&e.target!==id)continue;
     paths.set(to,{nodes:[...p.nodes,to],steps:[...p.steps,step(e,id,to)]});queue.push(to);
    }
   }return paths;
  }
  // Preserve separate arrangements of the same model, rather than only the first BFS route.
  const pathsFor=start=>f.id.startsWith('renaissance:')?(adjacency.get(start)||[]).filter(e=>e.receptionKind==='credit').map(e=>reach(start,e)):[reach(start)];
  for(const pa of pathsFor(a))for(const pb of pathsFor(b)){
  // A shared original, version or witness is the convergence; a shared artist is not a musical work.
  for(const [id,p] of pa){const q=pb.get(id);if(!q||index.artists.has(id))continue;
   if(p.nodes.slice(0,-1).some(n=>q.nodes.slice(0,-1).includes(n)))continue;
   recordPath(p);recordPath(q);
   const route={id,kind:'genealogy',distanceA:p.steps.length,distanceB:q.steps.length,pathA:p,pathB:q};
   if(common.has(id))common.get(id).routes.push(route);else common.set(id,{...route,routes:[route]});
  }
  }
 }
 return {nodes:[...nodes.values()],edges:[...edges.values()],common:[...common.values()],direct:[...direct.values()],count:relations.size};
}
