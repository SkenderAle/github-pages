// Standalone family projection: published graph identities take precedence.
// Local family-only entries do not become global search entities or author bindings.
export const workId=w=>w.graphId||"m46:"+w.author+":"+w.key;
export function projectWorkFamily(graph,bindings,records,localRecords,selected,additionalCredits=[]){
 const existing=new Map(graph.nodes.map(n=>[n.id,n]));
 const owner=new Map([...bindings].map(([id,k])=>[k,id]));
 const nodes=new Map(),edges=new Map(),derivations=[],rows=new Set();
 const put=(id,name,category)=>{if(!nodes.has(id))nodes.set(id,{id,name:existing.get(id)?.name||name,category});return id};
 const add=(id,source,target,label,sources=[],description="",kind="genealogy")=>{
  if(source===target)return;
  if(!edges.has(id))edges.set(id,{id,source,target,kind,label,sources,description,uncertain:false,...(kind==="genealogy"?{direction:"original_to_derived"}:{})});
 };
 function work(w){
  const a=owner.get(w.author);
  if(!a||!existing.has(a)||existing.get(a).hold)throw Error("Autore non disponibile: "+w.author);
  const id=workId(w);
  if(w.graphId&&(!existing.has(id)||existing.get(id).hold))throw Error("Opera storica non disponibile: "+id);
  put(a,existing.get(a).name,"persona");put(id,w.label,"opera musicale");
  add("family:credit:"+a+":"+id,a,id,"Autore",[],"","relations");
  return id;
 }
 for(const r of records){
  const source=work(r.source),target=work(r.target);
  if(source===target)continue;
  const key=source+"|"+target+"|"+r.predicate;
  if(rows.has(key))continue;rows.add(key);
  add(r.id,source,target,r.predicate,r.sources,r.description||"");
  derivations.push({id:r.id,source,target,authorId:owner.get(r.target.author)});
 }
 // Only local records whose parent is an already registered work are admitted.
 for(const r of localRecords){
  if(!nodes.has(r.sourceId)||!r.sources?.length)throw Error("Fonte o genitore assente: "+r.id);
  if(nodes.has(r.targetId)||existing.has(r.targetId)||existing.has(r.authorId))throw Error("Collisione identità locale: "+r.id);
  const known=nodes.get(r.authorId);
  if(known&&(!r.reusesArtist||known.name!==r.authorName||known.category!==r.authorCategory))throw Error("Riuso identità locale ambiguo: "+r.id);
  if(!known&&r.reusesArtist)throw Error("Riuso identità locale mancante: "+r.id);
  put(r.authorId,r.authorName,r.authorCategory);
  put(r.targetId,r.label,"opera musicale");
  add("family:credit:"+r.authorId+":"+r.targetId,r.authorId,r.targetId,"Autore",[],"","relations");
  add(r.id,r.sourceId,r.targetId,r.predicate,r.sources,r.description||"");
  derivations.push({id:r.id,source:r.sourceId,target:r.targetId,authorId:r.authorId});
 }
 for(const c of additionalCredits){
  if(!nodes.has(c.targetId)||!c.sources?.length||existing.has(c.authorId)||nodes.has(c.authorId))throw Error("Credito da riconciliare: "+c.id);
  put(c.authorId,c.authorName,c.authorCategory);
  add("family:credit:"+c.authorId+":"+c.targetId,c.authorId,c.targetId,c.role,c.sources,"","relations");
 }
 if(!derivations.some(r=>r.source===selected||r.target===selected))return null;
 const ancestors=new Set([selected]),pending=[selected];
 while(pending.length){const id=pending.pop();for(const r of derivations)if(r.target===id&&!ancestors.has(r.source)){ancestors.add(r.source);pending.push(r.source)}}
 const roots=[...ancestors].filter(id=>!derivations.some(r=>r.target===id));
 if(!roots.length)throw Error("Ciclo genealogico");
 const workIds=new Set(roots),queue=[...roots];
 while(queue.length){const id=queue.shift();for(const r of derivations)if(r.source===id&&!workIds.has(r.target)){workIds.add(r.target);queue.push(r.target)}}
 const chosen=derivations.filter(r=>workIds.has(r.source)&&workIds.has(r.target));
 const chosenIds=new Set(chosen.map(r=>r.id));
 const es=[...edges.values()].filter(e=>chosenIds.has(e.id)||(e.id.startsWith("family:credit:")&&workIds.has(e.target)));
 const ids=[...new Set([...roots,...workIds,...es.flatMap(e=>[e.source,e.target])])];
 const grouped=new Map();
 for(const e of es){const k=[e.source,e.target].sort().join("|")+"|"+e.kind;if(!grouped.has(k))grouped.set(k,{key:k,source:e.source,target:e.target,kind:e.kind,evidence:[]});grouped.get(k).evidence.push(e)}
 return {roots,selected,workIds:[...workIds],records:chosen.map(r=>({...r,edge:edges.get(r.id)})),nodes:ids.map(id=>nodes.get(id)),projection:{ids,edges:[...grouped.values()],truncated:false}};
}
