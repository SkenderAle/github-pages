// Shared, family-independent identity and reception index. Existing IDs win.
export const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const signature=s=>normalize(s).split(' ').sort().join(' ');
export function buildArtistRegistry(reg,graph=[],local=[],catalogue=[]){
 if(reg.schema!=='atlantis-reception-registry-v1')throw Error('Registry schema');
 const entities=new Map(),artists=new Map(),families=new Map(),edges=new Map(),adj=new Map(),aliases=new Map();
 const graphById=new Map(graph.map(n=>[n.id,n]));
 const localById=new Map(local.map(n=>[n.id,n]));
 const historical=[...graph,...local,...catalogue];
 const historicalSignatures=new Map();
 for(const n of historical){const k=signature(n.name||n.label);if(!k)continue;if(!historicalSignatures.has(k))historicalSignatures.set(k,[]);historicalSignatures.get(k).push(n);}
 for(const f of reg.families){
  if(families.has(f.id))throw Error('Duplicate family '+f.id);families.set(f.id,f);
  for(const n of [...f.people,...f.objects]){
   if(!n.id||!n.sources?.length)throw Error('Missing source or id '+n.id);
   const p=entities.get(n.id);if(p&&(p.kind!==n.kind||normalize(p.name||p.title)!==normalize(n.name||n.title)))throw Error('Entity collision '+n.id);
   if(!p)entities.set(n.id,n);
   if(!['person','ensemble'].includes(n.kind))continue;
   if(graphById.get(n.id)?.hold)throw Error('Held identity '+n.id);
   if(!p)artists.set(n.id,n);
   for(const name of [n.name,...(n.aliases||[])]){
    const k=normalize(name);if(!k)continue;
    if(!aliases.has(k))aliases.set(k,new Set());aliases.get(k).add(n.id);
    if(n.id.startsWith('artist:reception:')){
     const collisions=(historicalSignatures.get(signature(name))||[]).filter(m=>m.id!==n.id);
     if(collisions.length)throw Error('New identity conflicts with '+name+': '+collisions.map(m=>m.id||m.key).join(','));
    }
   }
   if(n.id.startsWith('n')&&graph.length&&!graphById.has(n.id))throw Error('Missing historical identity '+n.id);
   if(n.id.startsWith('family:person:')&&local.length&&!localById.has(n.id))throw Error('Missing published family identity '+n.id);
  }
 }
 for(const [k,v] of aliases)if(v.size>1)throw Error('Ambiguous alias '+k);
 const types={credit:[['person','ensemble'],['work','version','witness']],membership:[['person'],['ensemble']],contains:[['work','version'],['work','version']],derives:[['work','version'],['version']],witness_of:[['witness'],['work','version']]};
 for(const f of reg.families){
  if(!entities.has(f.root))throw Error('Missing root');
  for(const e of f.relations){
   const a=entities.get(e.from),b=entities.get(e.to),t=types[e.kind];
   if(!a||!b||!t||!t[0].includes(a.kind)||!t[1].includes(b.kind)||e.from===e.to||!e.sources?.length)throw Error('Invalid relation '+e.id);
   if(edges.has(e.id)){const x=edges.get(e.id);if(x.from!==e.from||x.to!==e.to||x.kind!==e.kind||x.role!==e.role)throw Error('Relation collision '+e.id);continue;}
   edges.set(e.id,e);for(const id of [e.from,e.to]){if(!adj.has(id))adj.set(id,[]);adj.get(id).push(e);}
  }
 }
 const visited=new Set(),active=new Set();
 const walk=id=>{if(active.has(id))throw Error('Genealogy cycle '+id);if(visited.has(id))return;active.add(id);for(const e of adj.get(id)||[])if(e.from===id&&['contains','derives'].includes(e.kind))walk(e.to);active.delete(id);visited.add(id);};
 for(const id of entities.keys())walk(id);
 function search(q,scope='all'){const k=normalize(q);if(!k)return [];return [...entities.values()].filter(n=>(scope==='all'||(scope==='people'?artists.has(n.id):scope==='works'?!artists.has(n.id):false))&&[n.name,n.title,...(n.aliases||[])].some(s=>normalize(s).includes(k))).sort((a,b)=>Number([b.name,b.title,...(b.aliases||[])].some(s=>normalize(s)===k))-Number([a.name,a.title,...(a.aliases||[])].some(s=>normalize(s)===k)));}
 function neighbors(id){return (adj.get(id)||[]).map(edge=>({id:edge.from===id?edge.to:edge.from,edge,reverse:edge.to===id}));}
 return {entities,artists,edges,adj,families,aliases,search,neighbors};
}
