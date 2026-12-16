import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compareGraph} from '../convergenze/compare-core.mjs';
import {projectGenealogy} from '../convergenze/genealogy.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const d=read('taxonomy-m046-historical-n00166.json'),s=read('repcross-willaert-documentary.json');
const all=[];function walk(n,p=[]){all.push({n,p});for(const c of n.children||[])walk(c,[...p,n.label]);}walk(d.tree);
const leaves=all.filter(x=>x.n.kind!=='branch'),v=leaves.find(x=>x.n.identifier?.includes('IV.16')),o=leaves.find(x=>x.n.identifier?.includes('IV.10'));
const tests=[
()=>assert.equal(d.schema,'atlantis-m046-display-v1'),
()=>assert.equal(d.author,s.author),
()=>assert.equal(s.records.length,2),
()=>assert.ok(v),
()=>assert.ok(o),
()=>assert.ok(v.p.includes('Mottetti encomiastici e celebrativi')),
()=>assert.ok(o.p.includes('Musica sacra')),
()=>assert.ok(o.p.includes('Mottetti')),
()=>assert.ok(!all.some(x=>x.n.kind==='branch'&&/REPCROSS/i.test(x.n.label))),
()=>assert.equal(new Set(all.map(x=>x.n.key)).size,all.length),
()=>assert.equal(leaves.filter(x=>x.n.identifier?.includes('IV.16')).length,1),
()=>assert.equal(leaves.filter(x=>x.n.identifier?.includes('IV.10')).length,1),
()=>assert.ok(v.n.state.includes('At Francisce')),
()=>assert.ok(o.n.state.includes('Qui regis Israel')),
()=>assert.ok(!leaves.some(x=>/^(At Francisce|Qui regis Israel)/.test(x.n.label))),
()=>assert.deepEqual(v.n.links,s.records.find(x=>x.key===v.n.key).links),
()=>assert.deepEqual(o.n.links,s.records.find(x=>x.key===o.n.key).links),
()=>assert.ok([v,o].every(x=>x.n.links.filter(u=>u.includes('rism.online')).length===3)),
()=>assert.ok([v,o].every(x=>x.n.links.filter(u=>u.includes('/iiif/')).length===4)),
()=>assert.ok([v,o].every(x=>x.n.links.every(u=>new URL(u).protocol==='https:')))
];
let failures=0;for(let i=0;i<tests.length;i++){const id='GUI'+String(i+7).padStart(3,'0');try{tests[i]();console.log(id+' PASS')}catch(e){failures++;console.error(id+' FAIL '+e.message)}}if(failures)process.exitCode=1;
