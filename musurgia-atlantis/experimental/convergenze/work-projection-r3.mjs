export const workProjection={
  "nodes": [
    {
      "id": "m46:haydn:haydn-source-reference:5e3c9f14d3017ae9f8f032f476",
      "name": "Lo speziale (Haydn · 1768)",
      "category": "opera",
      "layer": "works"
    },
    {
      "id": "m46:haydn:haydn-source-reference:0c2a73d1ad74424532b95fc5c2",
      "name": "Le pescatrici (Haydn · 1770)",
      "category": "opera",
      "layer": "works"
    },
    {
      "id": "m46:haydn:haydn-source-reference:96f0a109a18a57649c7928a540",
      "name": "Il mondo della luna (Haydn · 1777)",
      "category": "opera",
      "layer": "works"
    },
    {
      "id": "m46:historical-n00891:w-fe6e654797cf8aa000c5",
      "name": "Il mondo della luna (Galuppi · 1750)",
      "category": "opera",
      "layer": "works"
    },
    {
      "id": "m46:paisiello:paisiello-third-profile:e1af6cd017c00663d89e51de47",
      "name": "Il mondo della luna (Paisiello · 1783)",
      "category": "opera",
      "layer": "works"
    },
    {
      "id": "libretto:goldoni:il-mondo-della-luna",
      "name": "Il mondo della luna · libretto di Goldoni",
      "category": "libretto",
      "layer": "works"
    }
  ],
  "edges": [
    {
      "id": "work:composer:0",
      "source": "n00270",
      "target": "m46:haydn:haydn-source-reference:5e3c9f14d3017ae9f8f032f476",
      "kind": "works",
      "label": "Compositore",
      "description": "Lo speziale · 1768",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/Z000003144"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:text:0",
      "source": "n00262",
      "target": "m46:haydn:haydn-source-reference:5e3c9f14d3017ae9f8f032f476",
      "kind": "works",
      "label": "Librettista",
      "description": "Lo speziale · 1768",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/Z000003144"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:composer:1",
      "source": "n00270",
      "target": "m46:haydn:haydn-source-reference:0c2a73d1ad74424532b95fc5c2",
      "kind": "works",
      "label": "Compositore",
      "description": "Le pescatrici · 1770",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000156957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:text:1",
      "source": "n00262",
      "target": "m46:haydn:haydn-source-reference:0c2a73d1ad74424532b95fc5c2",
      "kind": "works",
      "label": "Librettista",
      "description": "Le pescatrici · 1770",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000156957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:composer:2",
      "source": "n00270",
      "target": "m46:haydn:haydn-source-reference:96f0a109a18a57649c7928a540",
      "kind": "works",
      "label": "Compositore",
      "description": "Il mondo della luna · 1777",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:text:2",
      "source": "n00262",
      "target": "m46:haydn:haydn-source-reference:96f0a109a18a57649c7928a540",
      "kind": "works",
      "label": "Librettista",
      "description": "Il mondo della luna · 1777",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:family:2",
      "source": "n00270",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione della famiglia del libretto",
      "description": "Il mondo della luna · 1777; composizione distinta",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:version:2",
      "source": "m46:haydn:haydn-source-reference:96f0a109a18a57649c7928a540",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione / versione del testo",
      "description": "La relazione non implica identità musicale o testuale integrale.",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028957"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:composer:3",
      "source": "n00891",
      "target": "m46:historical-n00891:w-fe6e654797cf8aa000c5",
      "kind": "works",
      "label": "Compositore",
      "description": "Il mondo della luna · 1750",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000157609"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:text:3",
      "source": "n00262",
      "target": "m46:historical-n00891:w-fe6e654797cf8aa000c5",
      "kind": "works",
      "label": "Librettista",
      "description": "Il mondo della luna · 1750",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000157609"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:family:3",
      "source": "n00891",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione della famiglia del libretto",
      "description": "Il mondo della luna · 1750; composizione distinta",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000157609"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:version:3",
      "source": "m46:historical-n00891:w-fe6e654797cf8aa000c5",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione / versione del testo",
      "description": "La relazione non implica identità musicale o testuale integrale.",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000157609"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:composer:4",
      "source": "n00349",
      "target": "m46:paisiello:paisiello-third-profile:e1af6cd017c00663d89e51de47",
      "kind": "works",
      "label": "Compositore",
      "description": "Il mondo della luna · 1783",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028959"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:text:4",
      "source": "n00262",
      "target": "m46:paisiello:paisiello-third-profile:e1af6cd017c00663d89e51de47",
      "kind": "works",
      "label": "Antecedente bibliografico del libretto",
      "description": "Il mondo della luna · 1783",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028959"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:family:4",
      "source": "n00349",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione della famiglia del libretto",
      "description": "Il mondo della luna · 1783; composizione distinta",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028959"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:version:4",
      "source": "m46:paisiello:paisiello-third-profile:e1af6cd017c00663d89e51de47",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Intonazione / versione del testo",
      "description": "La relazione non implica identità musicale o testuale integrale.",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/libretto/DRT0028959"
      ],
      "origin": "Corago"
    },
    {
      "id": "work:librettist",
      "source": "n00262",
      "target": "libretto:goldoni:il-mondo-della-luna",
      "kind": "works",
      "label": "Autore del libretto",
      "description": "Famiglia testuale con successive intonazioni e adattamenti.",
      "status": "",
      "uncertain": false,
      "sources": [
        "https://corago.unibo.it/opera/0000157609"
      ],
      "origin": "Corago"
    }
  ]
};
export function addWorkProjection(graph){const n=new Map(graph.nodes.map(x=>[x.id,x]));for(const x of workProjection.nodes)if(!n.has(x.id))n.set(x.id,x);const e=new Map(graph.edges.map(x=>[x.id,x]));for(const x of workProjection.edges)if(n.has(x.source)&&n.has(x.target)&&!e.has(x.id))e.set(x.id,x);return {nodes:[...n.values()],edges:[...e.values()]};}

workProjection.nodes.push(...[{"id":"m46:bellini:bellini-fifth-profile:34624cc5888d95f6865d10c619","name":"Il pirata (Bellini · 1827)","category":"opera","layer":"works"},{"id":"m46:bellini:bellini-fifth-profile:58c8f0db1511cc22f5073421a9","name":"Norma (Bellini · 1831)","category":"opera","layer":"works"},{"id":"m46:verdi:verdi-fifth-profile:78caa62c70d2354faac0cec4e6","name":"Falstaff (Verdi · 1893)","category":"opera","layer":"works"},{"id":"m46:verdi:verdi-fifth-profile:0b8b14481018e8ecf9f1de6ae6","name":"Otello (Verdi · 1887)","category":"opera","layer":"works"},{"id":"m46:bizet:bizet-fourth-profile:7357286a3d57f459a745f71701","name":"Carmen (Bizet · 1875)","category":"opera","layer":"works"}]);
workProjection.edges.push(...[{"id":"work:r2:composer:0","source":"n00188","target":"m46:bellini:bellini-fifth-profile:34624cc5888d95f6865d10c619","kind":"works","label":"Compositore","description":"Il pirata · 1827","status":"","uncertain":false,"sources":["https://archiviostorico.operaroma.it/opera/il-pirata/"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:0:n01053","source":"n01053","target":"m46:bellini:bellini-fifth-profile:34624cc5888d95f6865d10c619","kind":"works","label":"Librettista","description":"Il pirata · 1827","status":"","uncertain":false,"sources":["https://archiviostorico.operaroma.it/opera/il-pirata/"],"origin":"Fonte istituzionale"},{"id":"work:r2:composer:1","source":"n00188","target":"m46:bellini:bellini-fifth-profile:58c8f0db1511cc22f5073421a9","kind":"works","label":"Compositore","description":"Norma · 1831","status":"","uncertain":false,"sources":["https://archiviostorico.operaroma.it/opera/norma/"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:1:n01053","source":"n01053","target":"m46:bellini:bellini-fifth-profile:58c8f0db1511cc22f5073421a9","kind":"works","label":"Librettista","description":"Norma · 1831","status":"","uncertain":false,"sources":["https://archiviostorico.operaroma.it/opera/norma/"],"origin":"Fonte istituzionale"},{"id":"work:r2:composer:2","source":"n00195","target":"m46:verdi:verdi-fifth-profile:78caa62c70d2354faac0cec4e6","kind":"works","label":"Compositore","description":"Falstaff · 1893","status":"","uncertain":false,"sources":["https://corago.unibo.it/libretto/0001084252"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:2:n00395","source":"n00395","target":"m46:verdi:verdi-fifth-profile:78caa62c70d2354faac0cec4e6","kind":"works","label":"Librettista","description":"Falstaff · 1893","status":"","uncertain":false,"sources":["https://corago.unibo.it/libretto/0001084252"],"origin":"Fonte istituzionale"},{"id":"work:r2:composer:3","source":"n00195","target":"m46:verdi:verdi-fifth-profile:0b8b14481018e8ecf9f1de6ae6","kind":"works","label":"Compositore","description":"Otello · 1887","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000082306"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:3:n00395","source":"n00395","target":"m46:verdi:verdi-fifth-profile:0b8b14481018e8ecf9f1de6ae6","kind":"works","label":"Librettista","description":"Otello · 1887","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000082306"],"origin":"Fonte istituzionale"},{"id":"work:r2:composer:4","source":"n00192","target":"m46:bizet:bizet-fourth-profile:7357286a3d57f459a745f71701","kind":"works","label":"Compositore","description":"Carmen · 1875","status":"","uncertain":false,"sources":["https://www.loc.gov/item/2021667568/"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:4:n01200","source":"n01200","target":"m46:bizet:bizet-fourth-profile:7357286a3d57f459a745f71701","kind":"works","label":"Co-librettista","description":"Carmen · 1875","status":"","uncertain":false,"sources":["https://www.loc.gov/item/2021667568/"],"origin":"Fonte istituzionale"},{"id":"work:r2:text:4:n01201","source":"n01201","target":"m46:bizet:bizet-fourth-profile:7357286a3d57f459a745f71701","kind":"works","label":"Co-librettista","description":"Carmen · 1875","status":"","uncertain":false,"sources":["https://www.loc.gov/item/2021667568/"],"origin":"Fonte istituzionale"}]);

workProjection.nodes.push(...[{"id":"m46:dup010:donizetti:allitt:30+inzaghi:35","name":"Anna Bolena (Donizetti · 1830)","category":"opera","layer":"works"},{"id":"m46:dup010:donizetti:allitt:36+inzaghi:41","name":"L'elisir d'amore (Donizetti · 1832)","category":"opera","layer":"works"},{"id":"m46:dup010:donizetti:allitt:46+inzaghi:55","name":"Lucia di Lammermoor (Donizetti · 1835)","category":"opera","layer":"works"}]);
workProjection.edges.push(...[{"id":"work:r3:0:n00224","source":"n00224","target":"m46:dup010:donizetti:allitt:30+inzaghi:35","kind":"works","label":"Compositore","description":"Anna Bolena · 1830","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000001986"],"origin":"Corago"},{"id":"work:r3:0:n01053","source":"n01053","target":"m46:dup010:donizetti:allitt:30+inzaghi:35","kind":"works","label":"Librettista","description":"Anna Bolena · 1830","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000001986"],"origin":"Corago"},{"id":"work:r3:1:n00224","source":"n00224","target":"m46:dup010:donizetti:allitt:36+inzaghi:41","kind":"works","label":"Compositore","description":"L'elisir d'amore · 1832","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000002083"],"origin":"Corago"},{"id":"work:r3:1:n01053","source":"n01053","target":"m46:dup010:donizetti:allitt:36+inzaghi:41","kind":"works","label":"Librettista","description":"L'elisir d'amore · 1832","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000002083"],"origin":"Corago"},{"id":"work:r3:2:n00224","source":"n00224","target":"m46:dup010:donizetti:allitt:46+inzaghi:55","kind":"works","label":"Compositore","description":"Lucia di Lammermoor · 1835","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000002194"],"origin":"Corago"},{"id":"work:r3:2:n00375","source":"n00375","target":"m46:dup010:donizetti:allitt:46+inzaghi:55","kind":"works","label":"Librettista","description":"Lucia di Lammermoor · 1835","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000002194"],"origin":"Corago"}]);
