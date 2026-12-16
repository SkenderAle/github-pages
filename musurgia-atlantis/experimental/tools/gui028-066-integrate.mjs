import fs from 'node:fs';
import assert from 'node:assert/strict';
function applyBatch(d,ops){
 const before=JSON.stringify(d),report=[];
 if(d.schema!=="atlantis-m046-display-v1"||d.author!=="historical-n00166")throw Error("Wrong taxonomy");
 const all=()=>{let found=new Map();function walk(n,p=[]){if(found.has(n.key))throw Error("Duplicate key "+n.key);found.set(n.key,{n,p});for(const c of n.children||[])walk(c,[...p,n.label]);}walk(d.tree);return found};
 const linkSet=a=>{const out=[...new Set(a.filter(Boolean))];if(out.some(x=>typeof x!=="string"||!x.startsWith("https://")))throw Error("Invalid link");return out};
 const merge=(n,x)=>{n.links=linkSet([...(n.links||[]),...x.links]);if(x.identifier)n.identifier=x.identifier;if(x.state)n.state=x.state;if(x.note&&!n.state.includes(x.note))n.state+=" "+x.note;};
 for(const op of ops){
  const map=all();if(op.action==="add"){
   const [top,sub]=op.path;const parent=d.tree.children.find(x=>x.kind==="branch"&&x.label===top);if(!parent)throw Error("Missing parent "+top);
   let branch=parent.children.find(x=>x.kind==="branch"&&x.label===sub);
   if(!branch){branch={key:parent.key+":"+sub,kind:"branch",label:sub,children:[]};parent.children.push(branch)}
   if(/REPCROSS/i.test(branch.label))throw Error("Artificial branch");
   const old=map.get(op.key);if(old){if(old.n.kind!=="candidate"||old.n.label!==op.label||old.n.identifier!==op.identifier||old.p.at(-1)!==sub)throw Error("Identity conflict "+op.key);old.n.links=linkSet([...(old.n.links||[]),...op.links]);if(op.literary_source&&!old.n.literary_source)old.n.literary_source=op.literary_source;}
   else {const exact=[...map.values()].some(x=>x.n.kind!=="branch"&&x.n.label.normalize("NFKD").toLowerCase()===op.label.normalize("NFKD").toLowerCase());if(exact)throw Error("Existing title: "+op.label);const n={key:op.key,kind:"candidate",label:op.label,identifier:op.identifier,links:linkSet(op.links),state:op.state};if(op.literary_source)n.literary_source=op.literary_source;branch.children.push(n)}
  }else if(op.action==="enrich"){const node=map.get(op.key)?.n;if(!node||node.kind==="branch")throw Error("Missing leaf "+op.key);merge(node,op)}
  else if(op.action==="enrichMany"){for(const x of op.entries){const node=map.get(x.key)?.n;if(!node||node.kind==="branch")throw Error("Missing leaf "+x.key);merge(node,x)}}
  else throw Error("Unknown op "+op.id);
  report.push({id:op.id,action:op.action,dossier:op.dossier});
 }
 const map=all();if([...map.values()].some(x=>x.n.kind==="branch"&&/REPCROSS/i.test(x.n.label)))throw Error("REPCROSS category");
 return {changed:before!==JSON.stringify(d),report,leaves:[...map.values()].filter(x=>x.n.kind!=="branch").length};
}
const root=new URL('../',import.meta.url);
const path=new URL('taxonomy-m046-historical-n00166.json',root);
const manifest=JSON.parse(fs.readFileSync(new URL('tools/gui028-066-willaert.json',root),'utf8'));
assert.equal(manifest.operations.length,39);
assert.deepEqual(manifest.operations.map(x=>x.id),Array.from({length:39},(_,i)=>'GUI'+String(i+28).padStart(3,'0')));
const data=JSON.parse(fs.readFileSync(path,'utf8'));
const report=applyBatch(data,manifest.operations);
assert.equal(applyBatch(data,manifest.operations).changed,false,'Replay must be idempotent');
if(process.argv.includes('--apply'))fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n');else assert.equal(report.changed,false,'Published data differs from curated batch: use --apply');
const index=JSON.parse(fs.readFileSync(new URL('index-m059.json',root),'utf8'));
assert.equal(index.authors.find(x=>x.key===manifest.author).count,report.leaves);
for(const r of report.report)console.log(r.id,'PASS',r.action,'REPCROSS'+r.dossier);
console.log('Taxonomy leaves:',report.leaves);
