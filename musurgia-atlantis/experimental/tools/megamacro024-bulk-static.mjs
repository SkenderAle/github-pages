import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const base="99d1294b18afde67291056f84673041309a6effc",file="musurgia-atlantis/experimental/taxonomy-m046-historical-n00213.json";
const before=JSON.parse(execFileSync('git',['show',base+':'+file],{encoding:'utf8',maxBuffer:20*1024*1024}));
const after=JSON.parse(fs.readFileSync(file,'utf8'));
export const specs=[
  {
    "owner": "historical-n00213",
    "slug": "clementi",
    "query": "Clementi",
    "targets": [
      {
        "key": "bulk024:clementi:op41n2",
        "label": "Op. 41 n. 2 — Sonata in si bemolle maggiore (versione editoriale)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Sonata",
          "Pianoforte"
        ],
        "rows": [
          "f016656",
          "f030215"
        ],
        "scope": "version",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo28",
        "label": "WO 28 — Allegro (Duetto)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Duetto",
          "Pianoforte a quattro mani",
          "Pezzi e frammenti a quattro mani"
        ],
        "rows": [
          "f029300"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo25",
        "label": "WO 25 — Duettino in sol maggiore",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Duetto",
          "Pianoforte a quattro mani",
          "Pezzi e frammenti a quattro mani"
        ],
        "rows": [
          "f061851"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo27",
        "label": "WO 27 — Allegro (Chasse)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Duetto",
          "Pianoforte a quattro mani",
          "Pezzi e frammenti a quattro mani"
        ],
        "rows": [
          "f072355"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo26",
        "label": "WO 26 — Allegro (Duetto)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Duetto",
          "Pianoforte a quattro mani",
          "Pezzi e frammenti a quattro mani"
        ],
        "rows": [
          "f080720"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:op14n1",
        "label": "Op. 14 n. 1 — Duetto in do maggiore per pianoforte a quattro mani",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Duetto",
          "Pianoforte a quattro mani"
        ],
        "rows": [
          "f018211",
          "f036978"
        ],
        "scope": "work",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo10",
        "label": "WO 10 — Batti, batti, trascrizione per pianoforte",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Trascrizioni da altri autori"
        ],
        "rows": [
          "f001349",
          "f081253"
        ],
        "scope": "derivative",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo21",
        "label": "WO 21 — Tarantella",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Pezzi per pianoforte"
        ],
        "rows": [
          "f067722"
        ],
        "scope": "work",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo30",
        "label": "WO 30 — Andante per nove strumenti",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Nonetto in mi bemolle maggiore — movimenti conservati"
        ],
        "rows": [
          "f045101",
          "f076535"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo31",
        "label": "WO 31 — Allegro per nove strumenti",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Nonetto in mi bemolle maggiore — movimenti conservati"
        ],
        "rows": [
          "f060330",
          "f072601"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo23",
        "label": "WO 23 — Finale",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Movimenti e redazioni alternative"
        ],
        "rows": [
          "f014257"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "bulk024:clementi:wo22",
        "label": "WO 22 — Allegro in mi bemolle maggiore",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Movimenti e redazioni alternative"
        ],
        "rows": [
          "f038193"
        ],
        "scope": "fragment",
        "new": true
      },
      {
        "key": "w-cc472ba7a37e9f295ccf",
        "label": "12 Waltzes for Piano, Tambourine and Triangle, Op.38",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Danze"
        ],
        "new": false
      },
      {
        "key": "w-a54895070ad6df695383",
        "label": "12 Waltzes for Piano, Tambourine and Triangle, Op.39",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Danze"
        ],
        "new": false
      },
      {
        "key": "w-4164c9783ab167ae2218",
        "label": "Toccata, op. 11 (Clementi)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Toccate"
        ],
        "new": false
      },
      {
        "key": "clementi:flaminio:op-36-n-1",
        "label": "Op. 36 n. 1 — Sonatina per pianoforte in do maggiore",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Sonatina",
          "Pianoforte"
        ],
        "new": false
      },
      {
        "key": "w-0a068b6d1138391211b4",
        "label": "Flute Sonata in A major, Op.31",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti"
        ],
        "new": false
      },
      {
        "key": "w-2fd96d3737c56a184caa",
        "label": "Violin Sonata in C major, Op.30",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti"
        ],
        "new": false
      },
      {
        "key": "w-1615980d6f434a685999",
        "label": "Piano Sonata in C major, Op.20",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "w-54aea17c623600088f38",
        "label": "Piano Sonata in D major, Op.16 'La Chasse'",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "w-df938540ff117ce3bef8",
        "label": "Piano Sonata, Op.26",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "w-7eb681a817ec14cdc193",
        "label": "Piano Sonata, Op.41",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "w-a2074996d6d2536a14cd",
        "label": "Piano Sonata, Op.46",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "w-eea155c93567609341ba",
        "label": "Piano Sonata, WO 13",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "new": false
      },
      {
        "key": "clementi:flaminio:wo-34",
        "label": "WO 34 — Sinfonia n. 3 in sol maggiore \"Great National Symphony\"",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Sinfonie"
        ],
        "new": false
      },
      {
        "key": "clementi:flaminio:wo-36-n-1",
        "label": "WO 36 n. 1 — Ouverture in re maggiore",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Ouverture"
        ],
        "new": false
      },
      {
        "key": "clementi:flaminio:wo-36-n-2",
        "label": "WO 36 n. 2 — Ouverture in do maggiore",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Ouverture"
        ],
        "new": false
      }
    ]
  }
];
const enrich=[
  {
    "key": "w-cc472ba7a37e9f295ccf",
    "label": "12 Waltzes for Piano, Tambourine and Triangle, Op.38",
    "path": [
      "Generi e forme",
      "Musica strumentale",
      "Danze"
    ],
    "addedRows": [
      "f051676",
      "f061458"
    ]
  },
  {
    "key": "w-a54895070ad6df695383",
    "label": "12 Waltzes for Piano, Tambourine and Triangle, Op.39",
    "path": [
      "Generi e forme",
      "Musica strumentale",
      "Danze"
    ],
    "addedRows": [
      "f091956",
      "f094121"
    ]
  },
  {
    "key": "w-4164c9783ab167ae2218",
    "label": "Toccata, op. 11 (Clementi)",
    "path": [
      "Generi e forme",
      "Musica strumentale",
      "Toccate"
    ],
    "addedRows": [
      "f010956",
      "f077950"
    ]
  },
  {
    "key": "clementi:flaminio:op-36-n-1",
    "label": "Op. 36 n. 1 — Sonatina per pianoforte in do maggiore",
    "path": [
      "Generi e forme",
      "Musica strumentale",
      "Sonatina",
      "Pianoforte"
    ],
    "addedRows": [
      "f033736",
      "f050418"
    ]
  },
  {
    "key": "w-0a068b6d1138391211b4",
    "label": "Flute Sonata in A major, Op.31",
    "path": [
      "Generi e forme",
      "Musica da camera",
      "Sonate per più strumenti"
    ],
    "addedRows": [
      "f016065",
      "f057503"
    ]
  },
  {
    "key": "w-2fd96d3737c56a184caa",
    "label": "Violin Sonata in C major, Op.30",
    "path": [
      "Generi e forme",
      "Musica da camera",
      "Sonate per più strumenti"
    ],
    "addedRows": [
      "f054953",
      "f095082"
    ]
  },
  {
    "key": "w-1615980d6f434a685999",
    "label": "Piano Sonata in C major, Op.20",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f057990",
      "f084031"
    ]
  },
  {
    "key": "w-54aea17c623600088f38",
    "label": "Piano Sonata in D major, Op.16 'La Chasse'",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f001140",
      "f022130"
    ]
  },
  {
    "key": "w-df938540ff117ce3bef8",
    "label": "Piano Sonata, Op.26",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f047895",
      "f054970"
    ]
  },
  {
    "key": "w-7eb681a817ec14cdc193",
    "label": "Piano Sonata, Op.41",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f068755",
      "f095825"
    ]
  },
  {
    "key": "w-a2074996d6d2536a14cd",
    "label": "Piano Sonata, Op.46",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f071320",
      "f094051"
    ]
  },
  {
    "key": "w-eea155c93567609341ba",
    "label": "Piano Sonata, WO 13",
    "path": [
      "Generi e forme",
      "Musica per strumento solo",
      "Sonate"
    ],
    "addedRows": [
      "f035025"
    ]
  },
  {
    "key": "clementi:flaminio:wo-34",
    "label": "WO 34 — Sinfonia n. 3 in sol maggiore \"Great National Symphony\"",
    "path": [
      "Generi e forme",
      "Musica sinfonica e concertistica",
      "Sinfonie"
    ],
    "addedRows": [
      "f003325",
      "f062762"
    ]
  },
  {
    "key": "clementi:flaminio:wo-36-n-1",
    "label": "WO 36 n. 1 — Ouverture in re maggiore",
    "path": [
      "Generi e forme",
      "Musica sinfonica e concertistica",
      "Ouverture"
    ],
    "addedRows": [
      "f035164",
      "f044374"
    ]
  },
  {
    "key": "clementi:flaminio:wo-36-n-2",
    "label": "WO 36 n. 2 — Ouverture in do maggiore",
    "path": [
      "Generi e forme",
      "Musica sinfonica e concertistica",
      "Ouverture"
    ],
    "addedRows": [
      "f052819",
      "f097802"
    ]
  }
];
function flatten(j){const m=new Map();function visit(n,path=[]){assert.ok(n.key&&!m.has(n.key),'duplicate key '+n.key);const {children,...r}=n;m.set(n.key,{r,path,leaf:!children?.length});for(const c of children||[])visit(c,[...path,n.label]);}visit(j.tree);return m;}
const old=flatten(before),now=flatten(after),expected=new Map(enrich.map(e=>[e.key,e]));
assert.equal([...old.values()].filter(x=>x.leaf).length,169);assert.equal([...now.values()].filter(x=>x.leaf).length,181);
const witnesses=new Map();for(const [k,v] of now)for(const id of v.r.source_catalogue?.rows||[]){if(!witnesses.has(id))witnesses.set(id,[]);witnesses.get(id).push(k);}
let count=0;for(const [k,v] of old){
 const n=now.get(k);assert.ok(n,'lost historical key '+k);assert.equal(n.leaf,v.leaf);assert.deepEqual(n.path,v.path);
 const e=expected.get(k);if(!e){assert.deepEqual(n,v,'unexpected record change '+k);continue;}
 const {links:l,source_catalogue:c,...rest}=v.r,{links:nl,source_catalogue:nc,...nr}=n.r;
 assert.deepEqual(rest,nr);assert.ok((l||[]).every(u=>nl.includes(u)));assert.ok((c?.rows||[]).every(id=>nc.rows.includes(id)));assert.deepEqual(nc.rows.filter(id=>!c?.rows?.includes(id)),e.addedRows);
 const {rows:or,...oc}=c||{}, {rows:nnr,...nnc}=nc;assert.deepEqual(oc,nnc);
 for(const id of e.addedRows){assert.deepEqual(witnesses.get(id),[k]);count++;}
}
const fresh=[...now].filter(([k,v])=>!old.has(k)&&v.leaf);assert.equal(fresh.length,12);assert.equal(enrich.length,15);
for(const t of specs[0].targets.filter(t=>t.new)){const n=now.get(t.key);assert.ok(n&&n.leaf&&!old.has(t.key));assert.equal(n.r.label,t.label);assert.deepEqual(n.path,t.path);assert.equal(n.r.scope,t.scope);assert.deepEqual(n.r.source_catalogue.rows,t.rows);assert.ok(n.r.links?.length&&n.r.links.every(u=>u.startsWith('https://')));for(const id of t.rows){assert.deepEqual(witnesses.get(id),[t.key]);count++;}if(n.r.derives_from)assert.ok(now.has(n.r.derives_from.key));}
assert.equal(count,46);assert.equal(fresh.filter(([k,v])=>v.r.scope==='fragment').length,8);
assert.deepEqual(now.get('bulk024:clementi:op14n1').r.graph_ref,{id:'n11521',row:'n05392'});
for(const id of ['f069929','f039505','f030474','f076030'])assert.ok(!witnesses.has(id),'documentary-only row promoted '+id);
console.log('PASS BULK024 Clementi 12 accesses, 15 existing enrichments, 46 catalogue bindings, eight fragment or movement accesses');

const html=fs.readFileSync('musurgia-atlantis/experimental/index.html','utf8');
const readRefs=s=>JSON.parse(s.match(/const rep042Rows=new Map\((\[.*?\])\.map\(x=>\[x.owner\+'\|'\+x.key,x\]\)\);/s)[1]);
const priorRefs=readRefs(execFileSync('git',['show',base+':musurgia-atlantis/experimental/index.html'],{encoding:'utf8',maxBuffer:20*1024*1024}));
const refs=readRefs(html),ref=refs.find(x=>x.key==='bulk024:clementi:op14n1');
assert.deepEqual(refs.filter(x=>x.key!=='bulk024:clementi:op14n1'),priorRefs);
assert.equal(ref?.id,'n11521');assert.equal(ref?.row,'n05392');
const {default:zlib}=await import('node:zlib');
const {default:pathUtil}=await import('node:path');
const chunks=[...html.matchAll(/<script src="([^"]*preview\/data-\d+\.js)"/g)].map(m=>pathUtil.resolve('musurgia-atlantis/experimental/',m[1]));
assert.ok(chunks.length);
const graph=JSON.parse(zlib.gunzipSync(Buffer.from(chunks.map(p=>fs.readFileSync(p,'utf8').match(/window\.__previewChunks\.push\("([A-Za-z0-9+/=]+)"\)/)[1]).join(''),'base64')));
const record=graph.records.find(r=>r.id===ref.row),target=graph.nodes.find(n=>n.id===ref.id);
console.log('BULK024 dormant record',JSON.stringify({record,target}));
assert.ok(record&&target&&!record.hold&&!target.hold);
for(const key of ['number','author','title'])assert.equal(record[key],ref[key],key);
assert.deepEqual(record.targets,[ref.id]);assert.equal(target.name,ref.targetName);assert.equal(target.category,'opere');
console.log('PASS BULK024 exact dormant graph identity; 108 prior references unchanged');
