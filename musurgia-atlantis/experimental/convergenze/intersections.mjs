// SEMANTICA005-006: intersect actual genre attestations with genre/context incidence.
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const theater=new Set(['opera','opere','opera lirica','melodramma','melodrammi','teatro musicale','musica teatrale']);
const key=s=>theater.has(norm(s))?'opera':norm(s);
const person=n=>['persone','persona'].includes(n?.category);
export function intersectionPair(data,crosswalk,a,b){
 const by=new Map(data.nodes.map(n=>[n.id,n]));
 const genre=id=>{const n=by.get(id);return n&&!person(n)&&!['opere','documentazione'].includes(n.category)?(crosswalk?.shared||[]).find(g=>key(g.label)===key(n.name)):null;};
 const contextIds=new Set(data.edges.filter(e=>e.kind==='context'&&['geografia','epoche'].includes(e.origin)).map(e=>e.target));
 const context=id=>{const n=by.get(id);return n&&!person(n)&&(contextIds.has(id)||n.layer==='geo'||n.layer==='epoch'||n.category==='luoghi');};
 const ga=genre(a),gb=genre(b);
 if(ga&&gb)return {kind:'genre_genre',a,b,ga,gb,label:by.get(a).name+' / '+by.get(b).name};
 if(ga&&context(b))return {kind:'genre_context',a,b,ga,context:b,genre:a,label:by.get(a).name+' / '+by.get(b).name};
 if(gb&&context(a))return {kind:'genre_context',a,b,ga:gb,context:a,genre:b,label:by.get(a).name+' / '+by.get(b).name};
 return null;
}
export function intersectionProjection(data,crosswalk,authorKeys,pair){
 const {a,b,ga,gb,kind,label}=pair;
 const by=new Map(data.nodes.map(n=>[n.id,n])), ids=new Map();
 for(const [id,k] of authorKeys){if(!person(by.get(id)))continue;if(!ids.has(k))ids.set(k,[]);ids.get(k).push(id);}
 const allowed=new Map(),groups=new Map();
 const put=(root,id,e)=>{allowed.set(e.id,e);if(!groups.has(id))groups.set(id,{a:[],b:[]});groups.get(id)[root===a?'a':'b'].push(e);};
 const attest=(g,root)=>{for(const r of g.attestations||[]){const matches=ids.get(r.author)||[];if(matches.length!==1)continue;const id=matches[0];
 put(root,id,{id:'sem:genre:'+root+':'+id+':'+r.branch_key,source:id,target:root,kind:g.kind,label:'Repertorio · '+g.label,description:r.path.join(' → ')+' · '+r.catalogue_rows+' record catalografici',origin:'M046 · '+r.branch_key,sources:['https://github.com/SkenderAle/github-pages/blob/'+crosswalk.baseline+'/musurgia-atlantis/experimental/taxonomy-m046-'+r.author+'.json'],uncertain:false,status:''});}};
 attest(ga,kind==='genre_genre'?a:pair.genre);
 if(kind==='genre_genre')attest(gb,b);
 else for(const e of data.edges){if(e.kind!=='context'||![e.source,e.target].includes(pair.context))continue;const id=e.source===pair.context?e.target:e.source;if(person(by.get(id)))put(pair.context,id,e);}
 const common=[],keep=new Map();
 const path=(root,id,e)=>({nodes:[root,id],steps:[{from:root,to:id,edge:e,againstOriginal:e.source!==root}]});
 for(const [id,g] of groups){if(!g.a.length||!g.b.length)continue;for(const e of [...g.a,...g.b])keep.set(e.id,e);const row={id,distanceA:1,distanceB:1,pathA:path(a,id,g.a[0]),pathB:path(b,id,g.b[0]),kind:'genre'};common.push({...row,routes:[row]});}
 common.sort((x,y)=>by.get(x.id).name.localeCompare(by.get(y.id).name,'it'));
 const direct=data.edges.filter(e=>[a,b].includes(e.source)&&[a,b].includes(e.target)&&e.source!==e.target&&['context','genre','genre_ensemble'].includes(e.kind));
 for(const e of direct)keep.set(e.id,e);
 return {nodes:[],edges:[],result:{mode:'theme',direct,common,shared:common,allowed:[...keep.values()],theme:{kind,label,records:0,people:common.length,incidences:direct.length,scope:'Raccordo tassonomico disponibile; non prova collaborazione, influenza o luogo di composizione.'}}};
}
