import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const base="873605be2319b4366e78d52c024f6600d927113c",file="musurgia-atlantis/experimental/taxonomy-m046-historical-n13120.json";
const before=JSON.parse(execFileSync('git',['show',base+':'+file],{encoding:'utf8',maxBuffer:20*1024*1024}));
const after=JSON.parse(fs.readFileSync(file,'utf8'));
export const specs=[{owner:'historical-n13120',slug:'martucci',query:'Martucci',targets:[
  {
    "key": "bulk023:martucci:verso-sera-cello",
    "label": "Verso sera! — Romanza per violoncello e pianoforte",
    "path": [
      "Generi e forme",
      "Musica da camera"
    ],
    "rows": [
      "f044409",
      "f055322"
    ],
    "scope": "version",
    "new": true
  },
  {
    "key": "bulk023:martucci:due-piccoli-pezzi-quartet",
    "label": "Due piccoli pezzi — quartetto d’archi",
    "path": [
      "Generi e forme",
      "Musica da camera"
    ],
    "rows": [
      "f053672",
      "f063410"
    ],
    "scope": "version",
    "new": true
  },
  {
    "key": "bulk023:martucci:quartet-member-1",
    "label": "1. Momento musicale",
    "path": [
      "Generi e forme",
      "Musica da camera",
      "Due piccoli pezzi — numeri della raccolta"
    ],
    "rows": [],
    "scope": "component",
    "new": true
  },
  {
    "key": "bulk023:martucci:quartet-member-2",
    "label": "2. Minuetto",
    "path": [
      "Generi e forme",
      "Musica da camera",
      "Due piccoli pezzi — numeri della raccolta"
    ],
    "rows": [],
    "scope": "component",
    "new": true
  },
  {
    "key": "bulk023:martucci:cello-series",
    "label": "Raccolta di composizioni di celebri autori — due serie per violoncello e pianoforte",
    "path": [
      "Generi e forme",
      "Musica da camera",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f008980"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:romanza-facile",
    "label": "Romanza facile — pianoforte solo",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte"
    ],
    "rows": [
      "f031516"
    ],
    "scope": "work",
    "new": true
  },
  {
    "key": "bulk023:martucci:bach-ouvertures",
    "label": "Tre ouverture di Bach — trascrizioni per pianoforte",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f000513"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:mozart-minuets",
    "label": "Sedici minuetti di Mozart — trascrizioni per pianoforte",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f015476"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:sacchini-gavotta",
    "label": "Gavotta da Edipo a Colono di Sacchini — trascrizione",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f036368"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:handel-pieces",
    "label": "Cinque pezzi di Händel — trascrizioni per pianoforte",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f036653"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:sammartini-pastorale",
    "label": "Pastorale di Giuseppe Sammartini — trascrizione per pianoforte",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f046813"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:corelli-pieces",
    "label": "Cinque pezzi di Corelli — trascrizioni per pianoforte",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte",
      "Trascrizioni da altri autori"
    ],
    "rows": [
      "f089202"
    ],
    "scope": "derivative",
    "new": true
  },
  {
    "key": "bulk023:martucci:tema-variazioni-two-pianos",
    "label": "Tema con variazioni — due pianoforti",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Due pianoforti"
    ],
    "rows": [
      "f012769"
    ],
    "scope": "version",
    "new": true
  },
  {
    "key": "bulk023:martucci:romanza-facile-fourhands",
    "label": "Romanza facile — pianoforte a quattro mani",
    "path": [
      "Generi e forme",
      "Musica per strumenti a tastiera",
      "Pianoforte a quattro mani",
      "Trascrizioni da opere proprie"
    ],
    "rows": [
      "f027448"
    ],
    "scope": "version",
    "new": true
  },
  {
    "key": "dotint009b:martucci:68b:collection",
    "label": "Sogni (op. 68b)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68b:n1",
    "label": "1. Sogno d'amore (op. 68b n. 1)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Sogni (op. 68b)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68b:n2",
    "label": "2. Sogno di morte (op. 68b n. 2)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Sogni (op. 68b)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:collection",
    "label": "Pagine sparse (op. 68c)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n1",
    "label": "1. Quanti affetti del cor restano ignoti (op. 68c n. 1)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n2",
    "label": "2. Vengo quando dal ciel cala la luna (op. 68c n. 2)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n3",
    "label": "3. Presso un vecchio monastero (op. 68c n. 3)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n4",
    "label": "4. Forse ritorna ancora? (op. 68c n. 4)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n5",
    "label": "5. Amor che fai la vita lusinghiera (op. 68c n. 5)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68c:n6",
    "label": "6. Vorrei teco montare (op. 68c n. 6)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Pagine sparse (op. 68c)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:84:collection",
    "label": "Tre pezzi per canto e pianoforte (op. 84)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:84:n1",
    "label": "1. Maggiolata (op. 84 n. 1)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Tre pezzi per canto e pianoforte (op. 84)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:84:n2",
    "label": "2. Pianto antico (op. 84 n. 2)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Tre pezzi per canto e pianoforte (op. 84)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:84:n3",
    "label": "3. Nevicata (op. 84 n. 3)",
    "path": [
      "Generi e forme",
      "Musica vocale da camera",
      "Canti",
      "Tre pezzi per canto e pianoforte (op. 84)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68d:collection",
    "label": "Due canti (op. 68d)",
    "path": [
      "Generi e forme",
      "Musica corale"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68d:n1",
    "label": "1. Fiori dal rorido calice (op. 68d n. 1)",
    "path": [
      "Generi e forme",
      "Musica corale",
      "Due canti (op. 68d)"
    ],
    "new": true
  },
  {
    "key": "dotint009b:martucci:68d:n2",
    "label": "2. Esulta anima mia (op. 68d n. 2)",
    "path": [
      "Generi e forme",
      "Musica corale",
      "Due canti (op. 68d)"
    ],
    "new": true
  }
]}];
function flatten(j){const m=new Map();function visit(n,path=[]){assert.ok(n.key&&!m.has(n.key),'duplicate key '+n.key);const {children,...r}=n;m.set(n.key,{r,path,leaf:!children?.length});for(const c of children||[])visit(c,[...path,n.label]);}visit(j.tree);return m;}
const old=flatten(before),now=flatten(after);
assert.equal([...old.values()].filter(x=>x.leaf).length,125);
assert.equal([...now.values()].filter(x=>x.leaf).length,139);
const labels=new Map([["dotint009b:martucci:68b:collection","Sogni (op. 68b)"],["dotint009b:martucci:68c:collection","Pagine sparse (op. 68c)"],["dotint009b:martucci:84:collection","Tre pezzi per canto e pianoforte (op. 84)"],["dotint009b:martucci:68d:collection","Due canti (op. 68d)"]]);
const expectedPaths=new Map(specs[0].targets.map(t=>[t.key,t.path]));
for(const [k,v] of old){
  const n=now.get(k);assert.ok(n,'lost historical key '+k);assert.equal(n.leaf,v.leaf);
  const expected={...v.r};if(labels.has(k))expected.label=labels.get(k);
  assert.deepEqual(n.r,expected,'unexpected metadata change '+k);
  assert.deepEqual(n.path,expectedPaths.get(k)||v.path,'unexpected path change '+k);
}
const fresh=[...now].filter(([k,v])=>!old.has(k)&&v.leaf);
assert.equal(fresh.length,14);
const witnesses=new Map();for(const [k,v] of now)for(const id of v.r.source_catalogue?.rows||[]){if(!witnesses.has(id))witnesses.set(id,[]);witnesses.get(id).push(k);}
let count=0;for(const t of specs[0].targets){const n=now.get(t.key);assert.ok(n);assert.equal(n.r.label,t.label);assert.deepEqual(n.path,t.path);if(!t.key.startsWith('bulk023:'))continue;
 assert.equal(n.r.scope,t.scope);assert.deepEqual(n.r.source_catalogue?.rows||[],t.rows);assert.ok(n.r.links?.length&&n.r.links.every(u=>u.startsWith('https://')));
 for(const id of t.rows){assert.deepEqual(witnesses.get(id),[t.key]);count++;}
 if(n.r.scope==='derivative')assert.ok(n.r.musical_source?.author&&n.r.musical_source.relation==='Trascrizione');
 if(n.r.derives_from)assert.ok(now.has(n.r.derives_from.key),'missing source '+t.key);
 if(n.r.documentary_parent){const p=now.get(n.r.documentary_parent.key);assert.ok(p&&p.r.scope==='version');assert.deepEqual(p.r.source_catalogue.rows,n.r.documentary_parent.rows);}
}
assert.equal(count,14);assert.equal(fresh.filter(([k,v])=>v.r.scope==='derivative').length,7);
assert.equal(fresh.filter(([k,v])=>v.r.scope==='component').length,2);
for(const id of ['f045238','f071986','f024390','f028488','f030782','f047685'])assert.ok(!witnesses.has(id),'unassigned witness bound '+id);
console.log('PASS BULK023 Martucci 14 new accesses, 14 exact catalogue witnesses, four corrected collection titles, all prior keys and records preserved');
