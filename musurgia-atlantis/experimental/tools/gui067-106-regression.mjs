import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {buildArtistRegistry} from '../convergenze/artist-registry.mjs';
import {projectReceptionPair} from '../convergenze/reception-pair.mjs';
// GUI161000 BRGC: the historical GUI105 card is enriched by exactly three documentary references.
function exactCardRecord(c,actual){
 const legacy=JSON.stringify(c.record)===JSON.stringify(actual);
 if(c.owner!=="historical-n01309"||c.record.key!=="repcross1597:galilei:ultimi")return legacy;
 const original={"key":"repcross1597:galilei:ultimi","kind":"candidate","label":"Ultimi miei sospiri — intavolatura per liuto (1568, 1584)","identifier":"Fronimo 1568, pp.158–159 · 1584, pp.164–165","links":["https://www.examenapium.it/cs/biblio/Galilei1568.pdf#page=80","https://storage.googleapis.com/lsa-files/wp-content/uploads/tree-files/Galilei-Vicenzo_Fronimo-Part-II.pdf#page=94","https://catalogue.bnf.fr/ark:/12148/cb43317570v","https://imslp.eu/files/imglnks/euimg/2/25/IMSLP597776-PMLP820717-lassoSWNR1720.ultimimielsospiri%28zumagnificat58%29verdelot.pdf#page=1"],"state":"Intavolatura per liuto del madrigale a sei di Philippe Verdelot. Due testimoni della stessa elaborazione, non due opere. La monodia Kapsperger 1612 con lo stesso testo non è una derivazione dimostrata."};
 const expected={...original,links:[...original.links,"https://rism.online/sources/990019410","https://rism.online/sources/990019411","https://www2.museogalileo.it/en/library-and-research-institute/projects/scienza-e-musica-en/2156-omaggio-a-vincenzo-galilei-en.html"],scope:"documentary_catalogue_entry",guiAuthorityRecord:true};
 // Frozen legacy manifest, full exact canonical record; don't accept lost enrichment or changes in prior fields.
 return JSON.stringify(c.record)===JSON.stringify(original)&&JSON.stringify(actual)===JSON.stringify(expected);
}
function integrate(taxonomies,index,registry,manifest){
 const before=JSON.stringify({taxonomies,index,registry});
 const join=(a,b)=>[...new Set([...(a||[]),...(b||[])])];
 const countLeaves=t=>{let keys=new Set(),n=0;function walk(x){if(keys.has(x.key))throw Error("Duplicate key "+x.key);keys.add(x.key);if(x.kind==="branch"){if(/REPCROSS|GUI\d+/i.test(x.label))throw Error("Workflow branch");for(const c of x.children||[])walk(c);}else n++}walk(t.tree);return n};
 function addCard(c){
  const t=taxonomies[c.owner];if(!t||t.author!==c.owner||t.schema!=="atlantis-m046-display-v1")throw Error("Taxonomy owner");
  const map=new Map();function walk(n,p=[]){map.set(n.key,{n,p});for(const child of n.children||[])walk(child,[...p,n.label]);}walk(t.tree);
  let parent=t.tree;for(const label of c.path){let b=parent.children.find(n=>n.kind==="branch"&&n.label===label);if(!b){b={key:parent.key.replace(/:genres$/,"")+":"+label,kind:"branch",label,children:[]};parent.children.push(b)}parent=b}
  const prior=map.get(c.record.key);if(prior){if(!exactCardRecord(c,prior.n)||prior.p.at(-1)!==c.path.at(-1))throw Error("Card conflict "+c.record.key);}
  else{if([...map.values()].some(x=>x.n.kind!=="branch"&&x.n.label===c.record.label))throw Error("Duplicate title "+c.record.label);parent.children.push(c.record);}
 }
 function insert(list,obj,key="id"){
  const old=list.find(x=>x[key]===obj[key]);
  if(old){if(JSON.stringify(old)!==JSON.stringify(obj))throw Error("Record conflict "+obj[key]);}else list.push(obj);
 }
 for(const op of manifest.operations){
  if(op.card)addCard(op.card);
  const familyId="renaissance:"+op.model.id;
  let f=registry.families.find(x=>x.id===familyId);
  if(!f){f={id:familyId,root:op.model.id,people:[],objects:[],relations:[]};registry.families.push(f);}
  if(f.root!==op.model.id)throw Error("Family root");
  insert(f.people,manifest.people[op.from]);insert(f.people,manifest.people[op.to]);
  insert(f.objects,op.model);insert(f.objects,op.version);
  for(const e of op.relations)insert(f.relations,e);
 }
 for(const [owner,t] of Object.entries(taxonomies)){const a=index.authors.find(x=>x.key===owner);if(!a)throw Error("Unknown author "+owner);a.count=countLeaves(t);}
 return {changed:before!==JSON.stringify({taxonomies,index,registry}),counts:Object.fromEntries(Object.entries(taxonomies).map(([k,t])=>[k,countLeaves(t)])),families:registry.families.filter(x=>x.id.startsWith("renaissance:")).length};
}
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const manifest=read('tools/gui067-106-manifest.json');
assert.equal(manifest.operations.length,40);
assert.deepEqual(manifest.operations.map(x=>x.id),Array.from({length:40},(_,i)=>'GUI'+String(i+67).padStart(3,'0')));
const gui105=manifest.operations.find(x=>x.id==="GUI105").card;
assert.equal(gui105.owner,"historical-n01309");assert.deepEqual(gui105.path,["Musica strumentale","Intavolature per liuto"]);
const canonical={"key":"repcross1597:galilei:ultimi","kind":"candidate","label":"Ultimi miei sospiri — intavolatura per liuto (1568, 1584)","identifier":"Fronimo 1568, pp.158–159 · 1584, pp.164–165","links":["https://www.examenapium.it/cs/biblio/Galilei1568.pdf#page=80","https://storage.googleapis.com/lsa-files/wp-content/uploads/tree-files/Galilei-Vicenzo_Fronimo-Part-II.pdf#page=94","https://catalogue.bnf.fr/ark:/12148/cb43317570v","https://imslp.eu/files/imglnks/euimg/2/25/IMSLP597776-PMLP820717-lassoSWNR1720.ultimimielsospiri%28zumagnificat58%29verdelot.pdf#page=1","https://rism.online/sources/990019410","https://rism.online/sources/990019411","https://www2.museogalileo.it/en/library-and-research-institute/projects/scienza-e-musica-en/2156-omaggio-a-vincenzo-galilei-en.html"],"state":"Intavolatura per liuto del madrigale a sei di Philippe Verdelot. Due testimoni della stessa elaborazione, non due opere. La monodia Kapsperger 1612 con lo stesso testo non è una derivazione dimostrata.","scope":"documentary_catalogue_entry","guiAuthorityRecord":true};
assert(exactCardRecord(gui105,canonical));assert(!exactCardRecord(gui105,gui105.record));
for(const bad of [{...canonical,label:canonical.label+"!"},{...canonical,links:canonical.links.slice(0,-1)},{...canonical,links:[...canonical.links,"https://example.invalid/"]},{...canonical,scope:"work"},{...canonical,guiAuthorityRecord:false},{...canonical,state:"different"},{...canonical,identifier:"different"}])assert(!exactCardRecord(gui105,bad));
assert(!exactCardRecord({...gui105,record:{...gui105.record,kind:"work"}},canonical));
console.log("PASS GUI161000 exact GUI105 enrichment and 9 negative guards");
const owners=['historical-n00166','historical-n00344','historical-n01309'];
const taxonomies=Object.fromEntries(owners.map(k=>[k,read('taxonomy-m046-'+k+'.json')]));
const index=read('index-m059.json'),reg=read('convergenze/artist-registry.json');
assert.equal(integrate(taxonomies,index,reg,manifest).changed,false,'Candidate integration is incomplete');
const preview=path.join(root,'../preview');
const b64=fs.readdirSync(preview).filter(x=>/^data-\d+\.js$/.test(x)).sort().map(f=>{const m=fs.readFileSync(path.join(preview,f),'utf8').match(/push\("([A-Za-z0-9+/=]+)"\)/);assert.ok(m);return m[1]}).join('');
const graph=JSON.parse(gunzipSync(Buffer.from(b64,'base64')).toString('utf8'));
const catalogue=read('index-m044/manifest.json').groups.map(g=>({label:g.label,key:g.key}));
// Historical IDs already present take precedence; check against the actual public graph.
const idx=buildArtistRegistry(reg,graph.nodes,[],catalogue);
assert.equal(manifest.operations.filter(x=>x.card).length,25);
assert.equal(new Set(manifest.operations.map(x=>x.version.id)).size,40);
for(const op of manifest.operations){
  const forward=projectReceptionPair(idx,op.from,op.to),reverse=projectReceptionPair(idx,op.to,op.from);
  const rid=op.relations.find(x=>x.kind==='derives').id;
  const edge=forward.edges.find(x=>x.id===rid), reversed=reverse.edges.find(x=>x.id===rid);
  assert.ok(edge&&reversed,op.id+' missing relation');
  assert.equal(edge.source,op.model.id);assert.equal(edge.target,op.version.id);assert.equal(edge.direction,'original_to_derived');
  assert.equal(edge.uncertain,!!op.relations.find(x=>x.kind==='derives').uncertain);
  assert.equal(reversed.source,edge.source);assert.equal(reversed.target,edge.target);
  assert.ok(edge.sources.length&&edge.description,op.id+' lost documentation');
  assert.ok(forward.common.some(c=>c.id===op.model.id),op.id+' missing common model');
  console.log(op.id,'PASS',op.version.title);
}
assert.equal(projectReceptionPair(idx,'artist:reception:verdelot','n00166').common.filter(c=>c.id.startsWith('reception:verdelot:madrigal:1536-')).length,22);
assert.equal(projectReceptionPair(idx,'artist:reception:verdelot','n00344').common.filter(c=>c.id==='reception:verdelot:model:ultimi-sospiri-a6').length,1);
assert.equal(projectReceptionPair(idx,'n00166','n00166').count,0);
assert.ok(!reg.families.filter(f=>f.id.startsWith('renaissance:')).flatMap(f=>f.objects).some(o=>/la rose|kapsperger/i.test(o.title)),'HOLD or poetic-only model incorrectly promoted');
console.log('PASS: 40 derivations, 25 taxonomy entries, direction, documentary confidence and negative controls');
