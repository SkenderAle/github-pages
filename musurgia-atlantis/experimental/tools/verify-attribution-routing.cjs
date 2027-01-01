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
