const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const gd='musurgia-atlantis/preview',D=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readdirSync(gd).filter(f=>/^data-\d+.js$/.test(f)).sort().map(f=>fs.readFileSync(gd+'/'+f,'utf8').match(/push\("([^"]+)"\)/)[1]).join(''),'base64')));
const removed=D.links.findIndex(e=>e.id==='e01769');assert.equal(removed,1768);const original=D.links;D.links=D.links.filter(e=>e.id!=='e01769');assert.equal(original.length-D.links.length,1);
const owners={gounod:'n00263',cherubini:'n00829',bizet:'n00192',rossini:'n00373',ponchielli:'n01044',wagner:'n00398',debussy:'n00218',massenet:'n00319'};
const N=new Map(D.nodes.map(x=>[x.id,x])),R=new Map(D.records.map(x=>[x.id,x])),m44GraphGroup=new Map(Object.entries(owners).map(([k,v])=>[v,k])),m44GroupGraph=new Map(Object.entries(owners)),m47Authors=new Set(Object.keys(owners)),m44Groups=new Map(Object.keys(owners).map(k=>[k,{key:k}])),m44Data=new Map();
function ctx(h){const a=h.indexOf('const rep042Rows=new Map('),b=h.indexOf('    const rep054ExactBridges=',a);assert(a>=0&&b>a);const c=vm.createContext({D,N,R,m44GraphGroup,m44GroupGraph,m47Authors,m44Groups,m44Data});vm.runInContext(h.slice(a,b)+';globalThis.ref=rep042WorkRef;globalThis.rows=[...rep042Rows.values()];',c);return c}
const h=fs.readFileSync('musurgia-atlantis/experimental/index.html','utf8');
assert(h.includes("D.links=D.links.filter(e=>e.id!=='e01769');"));
let raw=h;
for(const g of ['gui44000GraphEdgeIndices','gui45000GraphEdgeIndices','gui46000GraphEdgeIndices']){
 const changed='const e='+g+'.has(x.id)?gui47000DocumentaryEdgesById.get(x.id):null;return e&&';
 assert.equal(raw.split(changed).length,2);raw=raw.replace(changed,'const e=D.links['+g+'.get(x.id)];return e&&');
}
const broken=ctx(raw),fixed=ctx(h);
const result={removedIndex:removed,groups:{},preRepairFail:0,postRepairPass:0,negative:0,edgeMutationNegative:0};
function leaf(n){return n.kind==='branch'?(n.children||[]).flatMap(leaf):[n]}
for(const owner of Object.keys(owners)){
 const x=leaf(JSON.parse(fs.readFileSync('musurgia-atlantis/experimental/taxonomy-m046-'+owner+'.json','utf8')).tree).filter(n=>n.key.startsWith(owner+':route:existing-graph:'));
 let before=0,after=0;
 for(const r of x){
  if(broken.ref(owner,r))before++;else result.preRepairFail++;
  const val=fixed.ref(owner,r);assert(val,owner+' '+r.key);after++;result.postRepairPass++;
  for(const patch of [{label:'wrong'},{identifier:'wrong'},{scope:'wrong'},{links:[]},{kind:'branch'},{guiAuthorityRecord:true},{shared_identity:true},{graph_ref:{id:'wrong',row:r.graph_ref.row}}]){assert.equal(fixed.ref(owner,{...r,...patch}),null);result.negative++}
  for(const e of val.documentaryExisting.edges){const i=D.links.findIndex(x=>x.id===e.id),old=D.links[i];for(const patch of [{active:true},{source:old.target,target:old.source}]){
  // The stable index map points to the original object: mutate the observed edge in place, not its array slot.
  const save={...old};Object.assign(old,patch);assert.equal(fixed.ref(owner,r),null);Object.assign(old,save);result.edgeMutationNegative++;
  }}
 }
 result.groups[owner]={expected:x.length,before,after};
}
assert.equal(result.postRepairPass,159);assert.equal(result.preRepairFail,150);assert.equal(result.negative,159*8);assert.equal(result.edgeMutationNegative,159*4);
console.log('PASS GUI47000 actual bootstrap exact documentary graph paths: 159/159, old displaced positions 150, 1272 leaf negatives, 636 edge negatives');
console.log(JSON.stringify(result,null,2));

// RELEASE024–43: exercise the exact early bridge bootstrap before late Elgar/Sullivan pin declarations.
const early=ctx(h),bridgeRows=early.rows.filter(x=>x.bridge);
assert(bridgeRows.length>0);
assert.doesNotThrow(()=>bridgeRows.filter(x=>early.ref(x.owner,{kind:'candidate',key:x.key,identifier:x.identifier,graph_ref:{id:x.id,row:x.row}})));
const calls=[];early.guiELGGraphRef=(owner,r)=>{calls.push(['ELG',owner,r.key]);return null};
early.guiSULGraphRef=(owner,r)=>{calls.push(['SUL',owner,r.key]);return null};
for(const [kind,key,tag] of [['candidate','elgar-graph:n11612','ELG'],['candidate','elgar-graph:wrong','ELG'],['candidate','sullivan:route:existing-graph:n00112','SUL'],['candidate','sullivan:route:existing-graph:wrong','SUL']]){
 assert.equal(early.ref('wrong',{kind,key}),null);
 assert.deepEqual(calls.pop(),[tag,'wrong',key]);
}
for(const [kind,key] of [['branch','elgar-graph:n11612'],['branch','sullivan:route:existing-graph:n00112'],['candidate','other:elgar-graph:n11612'],['candidate','other:sullivan:route:existing-graph:n00112']]){
 assert.equal(early.ref('wrong',{kind,key}),null);assert.equal(calls.length,0);
}
console.log('PASS RELEASE024–43 early bridge bootstrap and 8 exact namespace dispatch probes; strict target validation unchanged');
