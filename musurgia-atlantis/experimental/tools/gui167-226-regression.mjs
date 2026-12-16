import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
function integrate(tax,index,manifest){
 const before=JSON.stringify({tax,index});
 if(tax.author!=='historical-n00166'||tax.schema!=='atlantis-m046-display-v1')throw Error('Incorrect taxonomy');
 function map(){const entries=new Map();function visit(n,p=[]){if(entries.has(n.key))throw Error('Duplicate key '+n.key);entries.set(n.key,{n,p});if(n.kind==='branch'){if(/REPCROSS|GUI\d+/i.test(n.label))throw Error('Artificial branch');for(const c of n.children||[])visit(c,[...p,n.label]);}}visit(tax.tree);return entries;}
 for(const op of manifest.operations){
  const entries=map();
  if(op.kind==='card'){
   const c=op.card;if(c.owner!==tax.author)throw Error('Wrong owner');
   let parent=tax.tree;for(const label of c.path){let branch=parent.children.find(n=>n.kind==='branch'&&n.label===label);if(!branch){branch={key:parent.key.replace(/:genres$/,'')+':'+label,kind:'branch',label,children:[]};parent.children.push(branch);}parent=branch;}
   const prior=entries.get(c.record.key);
   if(prior){if(JSON.stringify(prior.n)!==JSON.stringify(c.record)||prior.p.at(-1)!==c.path.at(-1))throw Error('Card conflict '+c.record.key);}
   else{if([...entries.values()].some(x=>x.n.kind!=='branch'&&x.n.label===c.record.label))throw Error('Duplicate title '+c.record.label);parent.children.push(c.record);}
  }else if(op.kind==='alias'){
   const a=op.alias;
   for(const [key,replacement,previous] of [[a.keep,a.canonical,a.previous[0]],[a.alias,a.legacy,a.previous[1]]]){
    const row=entries.get(key);if(!row||row.p.at(-1)!=='Messe')throw Error('Legacy identity missing '+key);
    if(JSON.stringify(row.n)===JSON.stringify(replacement))continue;
    if(JSON.stringify(row.n)!==JSON.stringify(previous))throw Error('Unexpected legacy record '+key);
    Object.assign(row.n,replacement);
   }
  }else throw Error('Unknown operation');
 }
 const leaves=[...map().values()].filter(x=>x.n.kind!=='branch'),a=index.authors.find(x=>x.key===tax.author);
 if(!a)throw Error('Index author missing');a.count=leaves.length;
 return {changed:before!==JSON.stringify({tax,index}),indexed:leaves.length,visible:leaves.filter(x=>!x.n.display_alias_of).length};
}
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const manifest=read('tools/gui167-226-manifest.json');
assert.equal(manifest.operations.length,60);
assert.deepEqual(manifest.operations.map(x=>x.id),Array.from({length:60},(_,i)=>'GUI'+String(i+167).padStart(3,'0')));
const tax=read('taxonomy-m046-historical-n00166.json'),index=read('index-m059.json');
assert.equal(integrate(tax,index,manifest).changed,false,'Integration incomplete');
const entries=new Map();function walk(n,route=[]){assert.ok(!entries.has(n.key),'Duplicate key');entries.set(n.key,{n,route});if(n.kind==='branch')for(const c of n.children||[])walk(c,[...route,n.label]);}walk(tax.tree);
assert.equal(manifest.operations.filter(x=>x.kind==='card').length,59);
assert.equal(manifest.operations.filter(x=>x.kind==='alias').length,1);
for(const op of manifest.operations){
 if(op.card){
  const found=entries.get(op.card.record.key);
  assert.deepEqual(found.n,op.card.record);assert.deepEqual(found.route.slice(1),op.card.path);
  assert.ok(found.n.links.length>=3&&found.n.links.every(x=>x.startsWith('https://')));
  for(const p of op.parts||[])if(p.source)assert.ok(found.n.links.includes(p.source));
 }else{
  const a=op.alias;assert.deepEqual(entries.get(a.keep).n,a.canonical);assert.deepEqual(entries.get(a.alias).n,a.legacy);
  assert.equal(a.legacy.display_alias_of,a.keep);assert.ok(a.canonical.legacy_keys.includes(a.alias));
  assert.ok([...a.previous[0].links,...a.previous[1].links].every(u=>a.canonical.links.includes(u)));
 }
 console.log(op.id,'PASS',op.card?.record.label||op.alias.canonical.label+' (alias reconciled)');
}
const hymns=manifest.operations.filter(x=>x.dossier===1549);
assert.equal(hymns.length,23);
for(const p of ['2.II','15.II','11'])assert.ok(!entries.has('repcross1549:willaert:hymnus:'+p),'HOLD made a work');
assert.ok(entries.get('repcross1549:willaert:hymnus:6').n.state.includes('equivalenza musicale/contrafactum da collazionare'));
assert.notEqual(entries.get('repcross1549:willaert:hymnus:5.I').n.identifier,entries.get('repcross1549:willaert:hymnus:5.II').n.identifier);
assert.equal(manifest.operations.filter(x=>x.dossier===1544).length,33);
assert.equal(manifest.operations.filter(x=>x.dossier===1544&&String(x.position).startsWith('facs-')).length,3);
assert.equal(manifest.operations.filter(x=>x.dossier===1542&&x.card).length,3);
assert.equal([...entries.values()].filter(x=>x.n.key.startsWith('repcross1542:willaert:missa:')).length,3);
assert.ok(![...entries.values()].some(x=>x.n.label==='Te deprecamur agie'&&x.n.kind==='candidate'),'Strophe duplicated');
assert.ok(![...entries.values()].some(x=>x.n.key.startsWith('repcross1544:')&&/^Fratres, sobrii estote|^Custodi nos Domine/.test(x.n.label)),'Internal fragment duplicated');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.ok(html.includes('gui170WillaertAlias(key,r)')&&html.includes('gui170WillaertRedirect(root,id)'));
const leaves=[...entries.values()].filter(x=>x.n.kind!=='branch');
assert.equal(index.authors.find(x=>x.key==='historical-n00166').count,leaves.length);
console.log('PASS 59 document-based access cards and one alias consolidation, '+leaves.length+' indexed leaves including legacy alias, '+leaves.filter(x=>!x.n.display_alias_of).length+' visible leaves.');
