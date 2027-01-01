const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'musurgia-atlantis/experimental/index.html','utf8');
const start=html.indexOf('    function m46Node(key,r){');
const end=html.indexOf('    // MEGA009:',start);
assert(start>=0&&end>start,'exact m46Node scope');
const src=html.slice(start,end);
const f=()=>null;
const sandbox={gui275CollectionValid:f,gui275CollectionNode:f,pellegrina004ByKey:new Map(),pellegrina004Exact:f,pellegrina004Node:f,rep057Collection:f,rep057Node:f,pellegrina:null,pellegrinaNode:f,dup008Tax:f,dup010Pairs:f,rep042WorkRef:f,gui1066DocumentRef:f,guiIndyDocumentRef:f,guiAuthorityRef:(key,r)=>r.authority||null,guiCrosswalkRef:f,guiFilmScopeRef:f,m44Data:new Map(),m144Shared:new Map(),dup008Label:f,dup010Children:()=>[],m16Node:(id,label,type,other)=>({id,label,type,...other})};
vm.createContext(sandbox);vm.runInContext(src+'\nthis.route=m46Node;',sandbox);
const candidate={key:'fixture-attribution',kind:'candidate',label:'Fixture',authority:{scope:'attribution_correction'}};
for(const [owner,expected] of [
 ['historical-n01443','Attribuzione rettificata: anonimo'],
 ['historical-n00281','Rettifica bibliografica: libretti e musiche distinte'],
 ['historical-n00312','Attribuzione rettificata: Antonino Riccardo Luciani'],
 ['historical-n00001','Attribuzione rettificata: anonimo']
]){
 const result=sandbox.route(owner,candidate);
 assert.equal(result.integratedGroupKey,owner);assert.equal(result.relation,expected);assert.equal(result.id,'m46:'+owner+':'+candidate.key);
 console.log('PASS attribution owner route',owner,expected);
}
assert.equal(sandbox.route('historical-n01443',{...candidate,authority:{scope:'catalogue_position'}}).relation,'Voce catalografica documentata');
assert.equal(sandbox.route('historical-n01443',{...candidate,authority:null}).relation,'Identità e autonomia da verificare');
console.log('PASS ordinary catalogue paths unchanged');
// Strozzi: prove archival pin and display suppression simultaneously, without
// republishing the contradicted Renaissance classification.
const stStart=html.indexOf('const guiSTPins=');
const stEnd=html.indexOf(';\n    const guiSTEdgeById=',stStart);
assert(stStart>=0&&stEnd>stStart,'exact Strozzi source pins');
const pins=JSON.parse(html.slice(stStart+'const guiSTPins='.length,stEnd));
const owner='historical-n00388',p=pins[owner],legacy='e01769';
const needed=p.edges.filter(e=>e.id===legacy);
assert.equal(needed.length,1);assert.equal(needed[0].source,'n00388');assert.equal(needed[0].target,'n00756');
const filter='    D.links=D.links.filter(e=>e.id!==\'e01769\');';
const capture='    const guiSTRawSuppressedEdges=D.links.filter(e=>e.id===\'e01769\').map(e=>({...e}));\n';
assert.equal(html.split(filter).length,2,'display suppression must remain exact');
const repaired=html.includes(capture+filter);
const stFnStart=html.indexOf('function guiSTOwnerExact(owner){');
const stFnEnd=html.indexOf('    function guiSTDeriveExact',stFnStart);
assert(stFnStart>=0&&stFnEnd>stFnStart);
const stFunc=html.slice(stFnStart,stFnEnd);
function stFixture(changeRaw,changeDisplay,changeOwners){
 const D={links:JSON.parse(JSON.stringify(p.edges))};
 if(changeRaw)changeRaw(D.links);
 const nodes=new Map(p.nodes.map(n=>[n.id,{...n}]));
 const args={D,guiSTPins:pins,N:nodes,m59New:new Set([owner]),m47Authors:new Set([owner]),m44Groups:new Map([[owner,{}]]),m44GraphGroup:new Map([[p.owner.id,owner]]),m44GroupGraph:new Map([[owner,p.owner.id]])};
 if(changeOwners)changeOwners(args);
 vm.createContext(args);
 vm.runInContext((repaired?capture:'')+filter,args);
 if(changeDisplay)changeDisplay(D.links);
 args.guiSTEdgeById=new Map(D.links.map(e=>[e.id,e]));
 vm.runInContext(stFunc+'\nthis.guard=guiSTOwnerExact;',args);
 return {valid:args.guard(owner),display:D.links};
}
const valid=stFixture();
assert.equal(valid.valid,true,'Strozzi exact raw and suppressed display guard');
assert.equal(valid.display.some(e=>e.id===legacy),false,'contradicted display edge must stay hidden');
assert.equal(valid.display.length,p.edges.length-1);
for(const [label,raw,display,owners] of [
 ['missing raw',a=>a.splice(a.findIndex(e=>e.id===legacy),1)],
 ['changed raw',a=>{a.find(e=>e.id===legacy).target='n00003';}],
 ['duplicate raw',a=>a.push({...needed[0]})],
 ['reintroduced display',null,a=>a.push({...needed[0]})],
 ['changed other display edge',null,a=>{a.find(e=>e.id!==legacy).relation='invalid';}],
 ['wrong M059 owner binding',null,null,a=>a.m44GraphGroup.set(p.owner.id,'other')]
]){
 assert.equal(stFixture(raw,display,owners).valid,false,label);
 console.log('PASS Strozzi suppression negative',label);
}
console.log('PASS Strozzi exact raw pin and display suppression');
