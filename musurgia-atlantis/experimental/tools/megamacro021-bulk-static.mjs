import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const base="e81964932813e2b5dcc1688a0e9f7e610aa981a5",prefix="musurgia-atlantis/experimental/";
export const specs=[
  {
    "owner": "historical-n00779",
    "query": "Hildegard",
    "slug": "historical-n00779",
    "targets": [
      {
        "key": "bulk021:historical-n00779:ordo-virtutum",
        "label": "Ordo virtutum",
        "path": [
          "Generi e forme",
          "Monodia sacra",
          "Dramma sacro"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00393",
    "query": "Victoria",
    "slug": "historical-n00393",
    "targets": [
      {
        "key": "bulk021:historical-n00393:officium-defunctorum",
        "label": "Officium defunctorum (1605)",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Uffici liturgici"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00307",
    "query": "Ligeti",
    "slug": "historical-n00307",
    "targets": [
      {
        "key": "bulk021:historical-n00307:poeme-symphonique",
        "label": "Poème symphonique",
        "path": [
          "Generi e forme",
          "Musica sperimentale",
          "Strumenti meccanici"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00866",
    "query": "Lutos",
    "slug": "historical-n00866",
    "targets": [
      {
        "key": "bulk021:historical-n00866:jeux-venitiens",
        "label": "Jeux vénitiens",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Composizioni per orchestra da camera"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00869",
    "query": "Górecki",
    "slug": "historical-n00869",
    "targets": [
      {
        "key": "bulk021:historical-n00869:miserere",
        "label": "Miserere",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Salmi"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "hindemith",
    "query": "Hindemith",
    "slug": "hindemith",
    "targets": [
      {
        "key": "bulk021:hindemith:mathis-opera",
        "label": "Mathis der Maler (opera)",
        "path": [
          "Generi e forme",
          "teatro musicale",
          "opera"
        ],
        "new": true
      },
      {
        "key": "bulk021:hindemith:mathis-symphony",
        "label": "Mathis der Maler (sinfonia)",
        "path": [
          "Generi e forme",
          "musica strumentale",
          "sinfonia"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00876",
    "query": "Obrecht",
    "slug": "historical-n00876",
    "targets": [
      {
        "key": "bulk021:historical-n00876:missa-maria-zart",
        "label": "Missa Maria zart",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Messe"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00890",
    "query": "Scheidt",
    "slug": "historical-n00890",
    "targets": [
      {
        "key": "bulk021:historical-n00890:ludi-musici",
        "label": "Ludi musici (1621–1627)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Raccolte strumentali"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00902",
    "query": "La Monte Young",
    "slug": "historical-n00902",
    "targets": [
      {
        "key": "bulk021:historical-n00902:well-tuned-piano",
        "label": "The Well-Tuned Piano",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Pianoforte solo"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00856",
    "query": "Scelsi",
    "slug": "historical-n00856",
    "targets": [
      {
        "key": "bulk021:historical-n00856:quattro-pezzi",
        "label": "Quattro pezzi per orchestra (ciascuno su una nota sola)",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Composizioni orchestrali"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00200",
    "query": "John Cage",
    "slug": "historical-n00200",
    "targets": [
      {
        "key": "bulk021:historical-n00200:4-33",
        "label": "4′33″",
        "path": [
          "Generi e forme",
          "Musica sperimentale",
          "Composizioni indeterminate"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00385",
    "query": "Stockhausen",
    "slug": "historical-n00385",
    "targets": [
      {
        "key": "bulk021:historical-n00385:gruppen",
        "label": "Gruppen",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Composizioni orchestrali"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "strauss",
    "query": "Richard Strauss",
    "slug": "strauss",
    "targets": [
      {
        "key": "bulk021:strauss:zarathustra",
        "label": "Also sprach Zarathustra",
        "path": [
          "Generi e forme",
          "musica strumentale",
          "poema sinfonico"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00794",
    "query": "Dowland",
    "slug": "historical-n00794",
    "targets": [
      {
        "key": "bulk021:historical-n00794:lachrimae",
        "label": "Lachrimae, or Seven Tears (1604)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Raccolte strumentali"
        ],
        "new": true
      }
    ]
  },
  {
    "owner": "historical-n00294",
    "query": "Josquin",
    "slug": "josquin",
    "targets": [
      {
        "key": "w-df3740a69111068948cc",
        "label": "Missa Pange lingua, NJE 4.3",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Messe"
        ],
        "new": false
      }
    ]
  }
];
function nodes(tree){const result=new Map();function visit(n,path=[]){assert.ok(n.key&&!result.has(n.key),'duplicate key '+n.key);const {children,...record}=n;result.set(n.key,{record,path});for(const c of children||[])visit(c,[...path,n.label]);}visit(tree);return result;}
let added=0;
for(const s of specs){
const filename=prefix+'taxonomy-m046-'+s.owner+'.json';
const before=JSON.parse(execFileSync('git',['show',base+':'+filename],{encoding:'utf8',maxBuffer:20*1024*1024}));
const after=JSON.parse(fs.readFileSync(filename,'utf8'));
assert.equal(after.author,s.owner);assert.equal(before.schema,after.schema);
const old=nodes(before.tree),now=nodes(after.tree);
for(const [key,value] of old){assert.ok(now.has(key),'lost original '+key);if(s.owner==='historical-n00294'&&['w-4f42fd1d809c7250b6cc','w-df3740a69111068948cc'].includes(key))continue;assert.deepEqual(now.get(key),value,'changed legacy '+key);}
const newLeaves=[...now].filter(([key,v])=>!old.has(key)&&v.record.kind!=='branch');
assert.equal(newLeaves.length,s.targets.filter(t=>t.new).length);
for(const t of s.targets){const v=now.get(t.key);assert.ok(v,t.key);assert.equal(v.record.label,t.label);assert.deepEqual(v.path.map(x=>x.toLowerCase()),t.path.map(x=>x.toLowerCase()));assert.ok(v.record.links.length>0&&v.record.links.every(u=>u.startsWith('https://')));}
if(s.owner==='historical-n00294'){const a=now.get('w-4f42fd1d809c7250b6cc').record,c=now.get('w-df3740a69111068948cc').record;assert.equal(a.display_alias_of,c.key);assert.ok(c.legacy_keys.includes(a.key));assert.ok(a.links.every(l=>c.links.includes(l)));}
added+=newLeaves.length;console.log('PASS BULK021',s.owner,newLeaves.length,'new accesses; previous keys preserved');
}
assert.equal(added,15);console.log('PASS BULK021 total',added,'new accesses, one legacy alias');
