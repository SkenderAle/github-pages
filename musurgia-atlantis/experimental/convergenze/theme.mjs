// SEMANTICA001: person-to-genre projection from the public taxonomy, not inferred personal relations.
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
const opera=new Set(['opera','opere','opera lirica','melodramma','melodrammi','teatro musicale','musica teatrale']);
const instruments=new Map([['violino',new Set(['violino','violino solista','per violino','violino solo','concerto per violino','sonata per violino'])],['pianoforte',new Set(['pianoforte','pianoforte solo','concerto per pianoforte','sonata per pianoforte'])],['violoncello',new Set(['violoncello','violoncello solista','concerto per violoncello','sonata per violoncello'])],['mandolino',new Set(['mandolino','mandolino solista','concerto per mandolino'])]]);
const aliases=s=>opera.has(norm(s))?opera:instruments.get(norm(s))||new Set([norm(s)]);
export function thematicLabels(crosswalk){return [...new Set(['Opera','Melodramma','Opera lirica','Teatro musicale',...instruments.keys(),...(crosswalk?.shared||[]).filter(g=>g.kind==='genre').map(g=>g.label)])];}
export function thematicPair(nodes,keys,a,b,labels){
 const n=new Map(nodes.map(x=>[x.id,x])), valid=new Set(labels.map(norm));
 const category=id=>{const x=n.get(id);return x&&!keys.has(id)&&!['persona','persone'].includes(x.category)&&valid.has(norm(x.name));};
 if(keys.has(a)&&category(b))return {author:a,category:b,key:keys.get(a),label:n.get(b).name};
 if(keys.has(b)&&category(a))return {author:b,category:a,key:keys.get(b),label:n.get(a).name};
 return null;
}
export function thematicProjection({pair,tree,data,a,b}){
 const {author,category,key,label}=pair,match=aliases(label),names=new Map(data.nodes.map(n=>[n.id,n])),nodes=new Map(),edges=new Map(),paths=new Map();
 const root=tree.tree; if(tree.author!==key||!root)throw Error('Tassonomia non corrispondente');
 const url=new URL('../taxonomy-m046-'+key+'.json',location.href).href;
 const add=(id,source,target,kind,label,description,sources=[url])=>{const e={id,source,target,kind,label,description,sources,origin:'Tassonomia repertoriale e crediti documentati',uncertain:false,status:''};edges.set(id,e);return e;};
 const leaves=new Map();function visit(n,active=false){const included=active||(n.kind==='branch'&&match.has(norm(n.label)));if(n.kind==='branch'){for(const c of n.children||[])visit(c,included);}else if(included&&n.key)leaves.set(n.key,n);}
 visit(root);
 if(!leaves.size)return {nodes:[],edges:[],result:{mode:'theme',direct:[],shared:[],common:[],allowed:[],theme:{records:0,people:0,label}}};
 const direct=add('theme:'+author+':'+category,author,category,'genre','Repertorio · '+label,leaves.size+' record catalografici; non conteggio di opere autonome.');
 const publishedById=new Map(data.edges.filter(e=>e.kind==='works'&&e.source===author&&e.label==='Compositore').map(e=>[e.target,e]));
 const credits=new Map();for(const e of data.edges)if(e.kind==='works'&&/librettista|adattatore|compositore/i.test(e.label)&&e.source!==author){const list=credits.get(e.target)||[];list.push(e);credits.set(e.target,list);}
 const people=new Set(),rows=[];
 // Known exact RV keys: source-based credits, distinguish the original text from its adaptation.
 const pilot=key==='vivaldi'?{'vivaldi:rv:718':[['Carlo Goldoni','Adattatore del libretto','https://www.cini.it/pubblicazioni/la-griselda-rv-718-2/'],['Apostolo Zeno','Autore del libretto originario','https://www.cini.it/pubblicazioni/la-griselda-rv-718-2/']],'vivaldi:rv:725':[['Pietro Metastasio','Librettista','https://vivaldiedition.net/portfolio/vol-8-lolimpiade-2003/']],'vivaldi:rv:728':[['Grazio Braccioli','Librettista','https://www.italianopera.org/vivaldi/opere.html']],'vivaldi:rv:703':[['Agostino Piovene','Librettista del pasticcio','https://vivaldiedition.net/portfolio/vol-65-il-tamerlano-il-bajazet/']]}:{};
 function route(start,es){const ids=[start],steps=[];for(const e of es){const from=ids.at(-1),to=e.source===from?e.target:e.source;ids.push(to);steps.push({from,to,edge:e,againstOriginal:e.source!==from});}return {nodes:ids,steps};}
 function item(id,pa,pb,kind){const x={id,distanceA:pa.steps.length,distanceB:pb.steps.length,pathA:pa,pathB:pb,kind};return {...x,routes:[x]};}
 for(const [rk,n] of leaves){
  const proposed='m46:'+key+':'+rk, id=publishedById.has(proposed)||names.has(proposed)?proposed:'theme:record:'+key+':'+rk;
  if(!names.has(id))nodes.set(id,{id,name:n.label,category:'record catalografico',layer:'works'});
  const w=publishedById.get(id)||add('theme:author:'+id,author,id,'works','Record del repertorio',(n.identifier||n.label)+(rk==='vivaldi:rv:703'?' · pasticcio, musica di autori diversi':''));
  edges.set(w.id,w);const g=add('theme:genre:'+id+':'+category,category,id,'genre','Record nel ramo '+label,n.label);
  const related=[...(credits.get(id)||[])];
  for(const [person,role,source] of pilot[rk]||[]){const matches=data.nodes.filter(v=>['persona','persone'].includes(v.category)&&norm(v.name)===norm(person));if(matches.length===1||(!matches.length&&['Apostolo Zeno','Grazio Braccioli','Agostino Piovene'].includes(person))){const pid=matches[0]?.id||'theme:person:'+norm(person).replace(/[^a-z0-9]+/g,'-');if(!names.has(pid)&&!nodes.has(pid))nodes.set(pid,{id:pid,name:person,category:'persona',layer:'works',sources:[source]});if(!related.some(e=>e.source===pid))related.push(add('theme:credit:'+id+':'+pid,pid,id,'works',role,n.label,[source]));}}
  rows.push({id,w,g,related});for(const e of related){edges.set(e.id,e);people.add(e.source);if(!paths.has(e.source))paths.set(e.source,{w,g,e});}
 }
 const swapped=a!==author;const common=[];for(const [id,p] of paths){const pa=route(author,[p.w,p.e]),pb=route(category,[p.g,p.e]);common.push(item(id,swapped?pb:pa,swapped?pa:pb,'works'));}
 // Put records with documented credits first, then the remaining catalogue records.
 rows.sort((x,y)=>Number(!!y.related.length)-Number(!!x.related.length));
 for(const r of rows){const pa=route(author,[r.w]),pb=route(category,[r.g]);common.push(item(r.id,swapped?pb:pa,swapped?pa:pb,'works'));}
 return {nodes:[...nodes.values()],edges:[...edges.values()],result:{mode:'theme',direct:[direct],common,shared:common.filter(c=>c.distanceA===1&&c.distanceB===1),allowed:[...edges.values()],theme:{records:leaves.size,people:people.size,label}}};
}
