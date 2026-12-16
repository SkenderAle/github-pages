import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {buildArtistRegistry} from '../convergenze/artist-registry.mjs';
import {projectReceptionPair} from '../convergenze/reception-pair.mjs';
function integrate(taxonomies,index,registry,manifest){
 const before=JSON.stringify({taxonomies,index,registry});
 const join=(a,b)=>[...new Set([...(a||[]),...(b||[])])];
 const countLeaves=t=>{let keys=new Set(),n=0;function walk(x){if(keys.has(x.key))throw Error("Duplicate key "+x.key);keys.add(x.key);if(x.kind==="branch"){if(/REPCROSS|GUI\d+/i.test(x.label))throw Error("Workflow branch");for(const c of x.children||[])walk(c);}else n++}walk(t.tree);return n};
 function addCard(c){
  const t=taxonomies[c.owner];if(!t||t.author!==c.owner||t.schema!=="atlantis-m046-display-v1")throw Error("Taxonomy owner");
  const map=new Map();function walk(n,p=[]){map.set(n.key,{n,p});for(const child of n.children||[])walk(child,[...p,n.label]);}walk(t.tree);
  let parent=t.tree;for(const label of c.path){let b=parent.children.find(n=>n.kind==="branch"&&n.label===label);if(!b){b={key:parent.key.replace(/:genres$/,"")+":"+label,kind:"branch",label,children:[]};parent.children.push(b)}parent=b}
  const prior=map.get(c.record.key);if(prior){if(JSON.stringify(prior.n)!==JSON.stringify(c.record)||prior.p.at(-1)!==c.path.at(-1))throw Error("Card conflict "+c.record.key);}
  else{if([...map.values()].some(x=>x.n.kind!=="branch"&&x.n.label===c.record.label))throw Error("Duplicate title "+c.record.label);parent.children.push(c.record);}
 }
 function insert(list,obj,key="id"){
  const old=list.find(x=>x[key]===obj[key]);
  if(old){if(JSON.stringify(old)!==JSON.stringify(obj))throw Error("Record conflict "+obj[key]);}else list.push(obj);
 }
 for(const op of manifest.operations){
  if(op.card)addCard(op.card);
  if(!op.model)continue;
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
const manifest=read('tools/gui107-166-manifest.json');
assert.equal(manifest.operations.length,60);
assert.deepEqual(manifest.operations.map(x=>x.id),Array.from({length:60},(_,i)=>'GUI'+String(i+107).padStart(3,'0')));
const tax=read('taxonomy-m046-historical-n00166.json'),index=read('index-m059.json'),reg=read('convergenze/artist-registry.json');
assert.equal(integrate({'historical-n00166':tax},index,reg,manifest).changed,false,'Candidate integration incomplete');
const leaves=new Map();
function walk(n,route=[]){assert.ok(!leaves.has(n.key),'Duplicate taxonomy key');leaves.set(n.key,{n,route});if(n.kind==='branch')for(const c of n.children||[])walk(c,[...route,n.label]);}
walk(tax.tree);
const mus=manifest.operations.filter(x=>x.dossier===1541);
assert.equal(mus.length,52);assert.equal(new Set(mus.map(x=>x.position)).size,52);
assert.equal(mus.filter(x=>x.card.path[1]==='Mottetti').length,27);
assert.equal(mus.filter(x=>x.card.path[1]==='Madrigali').length,25);
assert.equal(mus.filter(x=>x.dialogue).length,4);
assert.equal(mus.reduce((a,x)=>a+x.internal.length,0),107);
assert.equal([...leaves.keys()].filter(k=>k.startsWith('repcross1541:')).length,52);
assert.equal(mus[4].internal.length,7);
assert.ok(![...leaves.values()].filter(x=>x.n.key.startsWith('repcross1541:')).some(x=>/^Magnum hereditatis mysterium/i.test(x.n.label)));
assert.ok(leaves.has('repcross1563:willaert:993100447'),'Independent setting a 4 preserved');
const preview=path.join(root,'../preview');
const b64=fs.readdirSync(preview).filter(x=>/^data-\d+\.js$/.test(x)).sort().map(f=>{const m=fs.readFileSync(path.join(preview,f),'utf8').match(/push\("([A-Za-z0-9+/=]+)"\)/);assert.ok(m);return m[1]}).join('');
const graph=JSON.parse(gunzipSync(Buffer.from(b64,'base64')).toString('utf8'));
const catalogue=read('index-m044/manifest.json').groups.map(g=>({label:g.label,key:g.key}));
const idx=buildArtistRegistry(reg,graph.nodes,[],catalogue);
for(const op of manifest.operations){
 if(op.card){
  const found=leaves.get(op.card.record.key);
  assert.deepEqual(found.n,op.card.record);assert.deepEqual(found.route.slice(1),op.card.path);
  assert.ok(found.n.links.length>=3&&found.n.links.every(x=>x.startsWith('https://')));
  for(const inc of op.internal||[])assert.ok(found.n.links.includes(inc.source));
 }
 if(op.model){
  const forward=projectReceptionPair(idx,op.from,op.to),reverse=projectReceptionPair(idx,op.to,op.from),rel=op.relations.find(x=>x.kind==='derives');
  const edge=forward.edges.find(x=>x.id===rel.id),rev=reverse.edges.find(x=>x.id===rel.id);
  assert.ok(edge&&rev,op.id+' missing relation');
  assert.equal(edge.source,op.model.id);assert.equal(edge.target,op.version.id);assert.equal(edge.direction,'original_to_derived');
  assert.equal(edge.uncertain,!!rel.uncertain);assert.equal(rev.source,edge.source);assert.equal(rev.target,edge.target);
  assert.ok(edge.description&&edge.sources.length);assert.ok(forward.common.some(c=>c.id===op.model.id));
 }
 console.log(op.id,'PASS',op.card?.record.label||op.version.title);
}
assert.equal(manifest.operations.filter(x=>x.model).length,8);
const pair=(a,b)=>projectReceptionPair(idx,a,b);
assert.ok(!pair('n00166','artist:reception:cabezon').edges.some(e=>e.target==='version:renaissance:cabezon-je-file'),'Wrong attribution Villarte resurrected');
assert.ok(!pair('artist:reception:berchem','artist:reception:pisador').edges.some(e=>e.source.includes('arcadelt')));
assert.ok(!pair('artist:reception:verdelot','artist:reception:valderrabano').edges.some(e=>e.source.includes('si-bona-a5')),'Unrelated va011 merged');
assert.equal(pair('artist:reception:giovanni-domenico-da-nola','n00166').common.filter(c=>c.id.startsWith('reception:nola:model:')).length,2);
assert.equal(index.authors.find(x=>x.key==='historical-n00166').count,[...leaves.values()].filter(x=>x.n.kind!=='branch').length);
console.log('PASS 52 Musica nova access cards, 55 internal parts, 8 document-based derivations, 2 additional Willaert cards and negative controls');
