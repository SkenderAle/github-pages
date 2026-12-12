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

workProjection.nodes.push(...[{"id":"m46:historical-n00389:w-071c9a18528886438d78","name":"H.M.S. Pinafore (Arthur Sullivan · 1878)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-2ecf0e0627c5f886d6a1","name":"Iolanthe (Arthur Sullivan · 1882)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-658fd6f3ffb27093526e","name":"Patience (Arthur Sullivan · 1881)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-2b1b4ee9bb396700ca4f","name":"Princess Ida (Arthur Sullivan · 1884)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-9d29fbbd1b6b3c971826","name":"Ruddigore (Arthur Sullivan · 1887)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-9c7e66fbd007edf7f5c9","name":"The Gondoliers (Arthur Sullivan · 1889)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-d01611389bbf09056254","name":"The Grand Duke (Arthur Sullivan · 1896)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-f8900ff72b2205ace001","name":"The Pirates of Penzance (Arthur Sullivan · 1879)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-ea9c9edc7c4a243a494c","name":"The Sorcerer (Arthur Sullivan · 1877)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-88002758f2ff83f97d76","name":"Trial by Jury (Arthur Sullivan · 1875)","category":"operetta","layer":"works"},{"id":"m46:historical-n00389:w-3295741a97528b4c2caa","name":"Utopia, Limited (Arthur Sullivan · 1893)","category":"operetta","layer":"works"},{"id":"m46:historical-n00891:w-97566b4ffce5a1b627db","name":"L'Arcadia in Brenta (Baldassare Galuppi · 1749)","category":"opera","layer":"works"},{"id":"m46:historical-n00808:w-44913f6ac0c1fa72000c","name":"L'Oristeo (Francesco Cavalli · 1651)","category":"opera","layer":"works"},{"id":"m46:historical-n00872:w-37269ac79341f83687fe","name":"Der junge Lord (Hans Werner Henze · 1965)","category":"opera","layer":"works"},{"id":"m46:historical-n00904:w-3483b705fb17f531eedc","name":"Doctor Atomic (John Adams · 2005)","category":"opera","layer":"works"},{"id":"m46:historical-n00904:w-ccf6755700e0b3fc7e9d","name":"Nixon in China (John Adams · 1987)","category":"opera","layer":"works"},{"id":"m46:historical-n00281:w-65186395134693b4bab0","name":"Dafne (Jacopo Peri · 1598)","category":"opera","layer":"works"},{"id":"m46:historical-n00281:w-8da8a41892df825199d8","name":"Euridice (Jacopo Peri · 1600)","category":"opera","layer":"works"},{"id":"m46:historical-n00257:w-329a6f39ff7c309d96ed","name":"Euridice (Giulio Caccini · 1602)","category":"opera","layer":"works"},{"id":"m46:historical-n00342:w-4e70ac198bdba578f906","name":"La Périchole (Jacques Offenbach · 1868)","category":"opera","layer":"works"},{"id":"m46:historical-n00342:w-c6ebb663011e1e563f43","name":"Les brigands (Jacques Offenbach · 1869)","category":"opera","layer":"works"},{"id":"m46:historical-n00371:w-9bef3cab9155b6c81abb","name":"South Pacific (Richard Rodgers · 1949)","category":"musical","layer":"works"},{"id":"m46:historical-n00371:w-c6b0492aa5d612d94548","name":"The King and I (Richard Rodgers · 1951)","category":"musical","layer":"works"},{"id":"m46:gluck:gluck-fifth-profile:de9efe8db43b4c085347f482a6","name":"Orfeo ed Euridice (Christoph Willibald Gluck · 1762)","category":"opera","layer":"works"},{"id":"m46:gluck:gluck-fifth-profile:2082ed15525c2ccca555f4d646","name":"Paride ed Elena (Christoph Willibald Gluck · 1770)","category":"opera","layer":"works"},{"id":"m46:gluck:gluck-fifth-profile:6c76bdc5f8faccc637afd97b06","name":"Alceste (Vienna 1767) (Christoph Willibald Gluck · 1767)","category":"opera","layer":"works"},{"id":"m46:gluck:gluck-fifth-profile:9982648d2cf666cd0555d47294","name":"Alceste (Gluck · Parigi 1776)","category":"opera","layer":"works"},{"id":"libretto:rinuccini:euridice","name":"Euridice · libretto di Rinuccini","category":"libretto","layer":"works"}]);
workProjection.edges.push(...[{"id":"work:r4:77:composer","source":"n00389","target":"m46:historical-n00389:w-071c9a18528886438d78","kind":"works","label":"Compositore","description":"H.M.S. Pinafore · 1878","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:77:text:0","source":"n00252","target":"m46:historical-n00389:w-071c9a18528886438d78","kind":"works","label":"Librettista","description":"H.M.S. Pinafore · 1878","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:78:composer","source":"n00389","target":"m46:historical-n00389:w-2ecf0e0627c5f886d6a1","kind":"works","label":"Compositore","description":"Iolanthe · 1882","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:78:text:0","source":"n00252","target":"m46:historical-n00389:w-2ecf0e0627c5f886d6a1","kind":"works","label":"Librettista","description":"Iolanthe · 1882","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:79:composer","source":"n00389","target":"m46:historical-n00389:w-658fd6f3ffb27093526e","kind":"works","label":"Compositore","description":"Patience · 1881","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:79:text:0","source":"n00252","target":"m46:historical-n00389:w-658fd6f3ffb27093526e","kind":"works","label":"Librettista","description":"Patience · 1881","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:80:composer","source":"n00389","target":"m46:historical-n00389:w-2b1b4ee9bb396700ca4f","kind":"works","label":"Compositore","description":"Princess Ida · 1884","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:80:text:0","source":"n00252","target":"m46:historical-n00389:w-2b1b4ee9bb396700ca4f","kind":"works","label":"Librettista","description":"Princess Ida · 1884","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:81:composer","source":"n00389","target":"m46:historical-n00389:w-9d29fbbd1b6b3c971826","kind":"works","label":"Compositore","description":"Ruddigore · 1887","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:81:text:0","source":"n00252","target":"m46:historical-n00389:w-9d29fbbd1b6b3c971826","kind":"works","label":"Librettista","description":"Ruddigore · 1887","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:82:composer","source":"n00389","target":"m46:historical-n00389:w-9c7e66fbd007edf7f5c9","kind":"works","label":"Compositore","description":"The Gondoliers · 1889","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:82:text:0","source":"n00252","target":"m46:historical-n00389:w-9c7e66fbd007edf7f5c9","kind":"works","label":"Librettista","description":"The Gondoliers · 1889","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:83:composer","source":"n00389","target":"m46:historical-n00389:w-d01611389bbf09056254","kind":"works","label":"Compositore","description":"The Grand Duke · 1896","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:83:text:0","source":"n00252","target":"m46:historical-n00389:w-d01611389bbf09056254","kind":"works","label":"Librettista","description":"The Grand Duke · 1896","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:85:composer","source":"n00389","target":"m46:historical-n00389:w-f8900ff72b2205ace001","kind":"works","label":"Compositore","description":"The Pirates of Penzance · 1879","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:85:text:0","source":"n00252","target":"m46:historical-n00389:w-f8900ff72b2205ace001","kind":"works","label":"Librettista","description":"The Pirates of Penzance · 1879","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:86:composer","source":"n00389","target":"m46:historical-n00389:w-ea9c9edc7c4a243a494c","kind":"works","label":"Compositore","description":"The Sorcerer · 1877","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:86:text:0","source":"n00252","target":"m46:historical-n00389:w-ea9c9edc7c4a243a494c","kind":"works","label":"Librettista","description":"The Sorcerer · 1877","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:88:composer","source":"n00389","target":"m46:historical-n00389:w-88002758f2ff83f97d76","kind":"works","label":"Compositore","description":"Trial by Jury · 1875","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:88:text:0","source":"n00252","target":"m46:historical-n00389:w-88002758f2ff83f97d76","kind":"works","label":"Librettista","description":"Trial by Jury · 1875","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:89:composer","source":"n00389","target":"m46:historical-n00389:w-3295741a97528b4c2caa","kind":"works","label":"Compositore","description":"Utopia, Limited · 1893","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:89:text:0","source":"n00252","target":"m46:historical-n00389:w-3295741a97528b4c2caa","kind":"works","label":"Librettista","description":"Utopia, Limited · 1893","status":"","uncertain":false,"sources":["https://www.themorgan.org/music-manuscripts-and-printed-music/69086"],"origin":"Morgan Library & Museum"},{"id":"work:r4:95:composer","source":"n00891","target":"m46:historical-n00891:w-97566b4ffce5a1b627db","kind":"works","label":"Compositore","description":"L'Arcadia in Brenta · 1749","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/0000181300"],"origin":"Corago"},{"id":"work:r4:95:text:0","source":"n00262","target":"m46:historical-n00891:w-97566b4ffce5a1b627db","kind":"works","label":"Librettista","description":"L'Arcadia in Brenta · 1749","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/0000181300"],"origin":"Corago"},{"id":"work:r4:183:composer","source":"n00808","target":"m46:historical-n00808:w-44913f6ac0c1fa72000c","kind":"works","label":"Compositore","description":"L'Oristeo · 1651","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/APC0004068"],"origin":"Corago"},{"id":"work:r4:183:text:0","source":"n01052","target":"m46:historical-n00808:w-44913f6ac0c1fa72000c","kind":"works","label":"Librettista","description":"L'Oristeo · 1651","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/APC0004068"],"origin":"Corago"},{"id":"work:r4:454:composer","source":"n00872","target":"m46:historical-n00872:w-37269ac79341f83687fe","kind":"works","label":"Compositore","description":"Der junge Lord · 1965","status":"","uncertain":false,"sources":["https://www.schott-music.com/en/the-young-lord-no16804.html"],"origin":"Schott Music"},{"id":"work:r4:454:text:0","source":"n01136","target":"m46:historical-n00872:w-37269ac79341f83687fe","kind":"works","label":"Librettista","description":"Der junge Lord · 1965","status":"","uncertain":false,"sources":["https://www.schott-music.com/en/the-young-lord-no16804.html"],"origin":"Schott Music"},{"id":"work:r4:529:composer","source":"n00904","target":"m46:historical-n00904:w-3483b705fb17f531eedc","kind":"works","label":"Compositore","description":"Doctor Atomic · 2005","status":"","uncertain":false,"sources":["https://www.boosey.com/pages/opera/moreDetails?langId=1&musicID=45045"],"origin":"Boosey & Hawkes"},{"id":"work:r4:529:text:0","source":"n01110","target":"m46:historical-n00904:w-3483b705fb17f531eedc","kind":"works","label":"Librettista (da fonti originali)","description":"Doctor Atomic · 2005","status":"","uncertain":false,"sources":["https://www.boosey.com/pages/opera/moreDetails?langId=1&musicID=45045"],"origin":"Boosey & Hawkes"},{"id":"work:r4:530:composer","source":"n00904","target":"m46:historical-n00904:w-ccf6755700e0b3fc7e9d","kind":"works","label":"Compositore","description":"Nixon in China · 1987","status":"","uncertain":false,"sources":["https://www.boosey.com/pages/opera/moredetails?musicid=7156"],"origin":"Boosey & Hawkes"},{"id":"work:r4:530:text:0","source":"n01111","target":"m46:historical-n00904:w-ccf6755700e0b3fc7e9d","kind":"works","label":"Librettista","description":"Nixon in China · 1987","status":"","uncertain":false,"sources":["https://www.boosey.com/pages/opera/moredetails?musicid=7156"],"origin":"Boosey & Hawkes"},{"id":"work:r4:476:composer","source":"n00281","target":"m46:historical-n00281:w-65186395134693b4bab0","kind":"works","label":"Compositore","description":"Dafne · 1598 · Intonazione di Peri, con contributi di Jacopo Corsi; musica in gran parte perduta.","status":"","uncertain":false,"sources":["https://corago.unibo.it/libretto/DOE0000379"],"origin":"Corago"},{"id":"work:r4:476:text:0","source":"n00346","target":"m46:historical-n00281:w-65186395134693b4bab0","kind":"works","label":"Librettista","description":"Dafne · 1598 · Intonazione di Peri, con contributi di Jacopo Corsi; musica in gran parte perduta.","status":"","uncertain":false,"sources":["https://corago.unibo.it/libretto/DOE0000379"],"origin":"Corago"},{"id":"work:r4:477:composer","source":"n00281","target":"m46:historical-n00281:w-8da8a41892df825199d8","kind":"works","label":"Compositore","description":"Euridice · 1600","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000005496"],"origin":"Corago"},{"id":"work:r4:477:text:0","source":"n00346","target":"m46:historical-n00281:w-8da8a41892df825199d8","kind":"works","label":"Librettista","description":"Euridice · 1600","status":"","uncertain":false,"sources":["https://corago.unibo.it/opera/Z000005496"],"origin":"Corago"},{"id":"work:r4:418:composer","source":"n00257","target":"m46:historical-n00257:w-329a6f39ff7c309d96ed","kind":"works","label":"Compositore","description":"Euridice · 1602 · Prima rappresentazione della distinta intonazione di Caccini; contributi di Caccini anche alla rappresentazione del 1600.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:418:text:0","source":"n00346","target":"m46:historical-n00257:w-329a6f39ff7c309d96ed","kind":"works","label":"Librettista","description":"Euridice · 1602 · Prima rappresentazione della distinta intonazione di Caccini; contributi di Caccini anche alla rappresentazione del 1600.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:485:composer","source":"n00342","target":"m46:historical-n00342:w-4e70ac198bdba578f906","kind":"works","label":"Compositore","description":"La Périchole · 1868","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/works/perichole-meilhac-l-halevy-offenbach"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:485:text:0","source":"n01200","target":"m46:historical-n00342:w-4e70ac198bdba578f906","kind":"works","label":"Co-librettista","description":"La Périchole · 1868","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/works/perichole-meilhac-l-halevy-offenbach"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:485:text:1","source":"n01201","target":"m46:historical-n00342:w-4e70ac198bdba578f906","kind":"works","label":"Co-librettista","description":"La Périchole · 1868","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/works/perichole-meilhac-l-halevy-offenbach"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:487:composer","source":"n00342","target":"m46:historical-n00342:w-c6ebb663011e1e563f43","kind":"works","label":"Compositore","description":"Les brigands · 1869","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/artists/meilhac-henri"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:487:text:0","source":"n01200","target":"m46:historical-n00342:w-c6ebb663011e1e563f43","kind":"works","label":"Co-librettista","description":"Les brigands · 1869","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/artists/meilhac-henri"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:487:text:1","source":"n01201","target":"m46:historical-n00342:w-c6ebb663011e1e563f43","kind":"works","label":"Co-librettista","description":"Les brigands · 1869","status":"","uncertain":false,"sources":["https://www.bruzanemediabase.com/en/exploration/artists/meilhac-henri"],"origin":"Palazzetto Bru Zane"},{"id":"work:r4:691:composer","source":"n00371","target":"m46:historical-n00371:w-9bef3cab9155b6c81abb","kind":"works","label":"Compositore","description":"South Pacific · 1949 · Libretto di Oscar Hammerstein II e Joshua Logan, dal romanzo di James Michener; testi delle canzoni di Hammerstein.","status":"","uncertain":false,"sources":["https://rodgersandhammerstein.com/show/south-pacific/"],"origin":"Rodgers & Hammerstein"},{"id":"work:r4:691:text:0","source":"n00267","target":"m46:historical-n00371:w-9bef3cab9155b6c81abb","kind":"works","label":"Testi delle canzoni e coautore del libretto","description":"South Pacific · 1949 · Libretto di Oscar Hammerstein II e Joshua Logan, dal romanzo di James Michener; testi delle canzoni di Hammerstein.","status":"","uncertain":false,"sources":["https://rodgersandhammerstein.com/show/south-pacific/"],"origin":"Rodgers & Hammerstein"},{"id":"work:r4:692:composer","source":"n00371","target":"m46:historical-n00371:w-c6b0492aa5d612d94548","kind":"works","label":"Compositore","description":"The King and I · 1951","status":"","uncertain":false,"sources":["https://rodgersandhammerstein.com/show/the-king-and-i/"],"origin":"Rodgers & Hammerstein"},{"id":"work:r4:692:text:0","source":"n00267","target":"m46:historical-n00371:w-c6b0492aa5d612d94548","kind":"works","label":"Libretto e testi delle canzoni","description":"The King and I · 1951","status":"","uncertain":false,"sources":["https://rodgersandhammerstein.com/show/the-king-and-i/"],"origin":"Rodgers & Hammerstein"},{"id":"work:r4:144:composer","source":"n00261","target":"m46:gluck:gluck-fifth-profile:de9efe8db43b4c085347f482a6","kind":"works","label":"Compositore","description":"Orfeo ed Euridice · 1762","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-60.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:144:text:0","source":"n00202","target":"m46:gluck:gluck-fifth-profile:de9efe8db43b4c085347f482a6","kind":"works","label":"Librettista","description":"Orfeo ed Euridice · 1762","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-60.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:145:composer","source":"n00261","target":"m46:gluck:gluck-fifth-profile:2082ed15525c2ccca555f4d646","kind":"works","label":"Compositore","description":"Paride ed Elena · 1770","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-63.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:145:text:0","source":"n00202","target":"m46:gluck:gluck-fifth-profile:2082ed15525c2ccca555f4d646","kind":"works","label":"Librettista","description":"Paride ed Elena · 1770","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-63.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:135:composer","source":"n00261","target":"m46:gluck:gluck-fifth-profile:6c76bdc5f8faccc637afd97b06","kind":"works","label":"Compositore","description":"Alceste (Vienna 1767) · 1767 · Versione italiana, libretto di Calzabigi; Wq 36, non Wq 37.","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-62.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:135:text:0","source":"n00202","target":"m46:gluck:gluck-fifth-profile:6c76bdc5f8faccc637afd97b06","kind":"works","label":"Librettista","description":"Alceste (Vienna 1767) · 1767 · Versione italiana, libretto di Calzabigi; Wq 36, non Wq 37.","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-62.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:alceste-paris:composer","source":"n00261","target":"m46:gluck:gluck-fifth-profile:9982648d2cf666cd0555d47294","kind":"works","label":"Compositore","description":"Revisione francese del 1776; libretto adattato da François-Louis du Roullet.","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-66.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:alceste-paris:text","source":"n00202","target":"m46:gluck:gluck-fifth-profile:9982648d2cf666cd0555d47294","kind":"works","label":"Autore del libretto originario","description":"Versione francese su adattamento di François-Louis du Roullet.","status":"","uncertain":false,"sources":["https://www.gluck-gesamtausgabe.de/gwv/werkregister/eintrag/work-62.html"],"origin":"Gluck-Gesamtausgabe"},{"id":"work:r4:euridice:family:477","source":"n00281","target":"libretto:rinuccini:euridice","kind":"works","label":"Intonazione della famiglia del libretto","description":"Composizione distinta.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:euridice:version:477","source":"m46:historical-n00281:w-8da8a41892df825199d8","target":"libretto:rinuccini:euridice","kind":"works","label":"Intonazione del testo","description":"Non implica identità musicale.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:euridice:family:418","source":"n00257","target":"libretto:rinuccini:euridice","kind":"works","label":"Intonazione della famiglia del libretto","description":"Composizione distinta.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:euridice:version:418","source":"m46:historical-n00257:w-329a6f39ff7c309d96ed","target":"libretto:rinuccini:euridice","kind":"works","label":"Intonazione del testo","description":"Non implica identità musicale.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"},{"id":"work:r4:euridice:author","source":"n00346","target":"libretto:rinuccini:euridice","kind":"works","label":"Autore del libretto","description":"Testo di Rinuccini.","status":"","uncertain":false,"sources":["https://corago.unibo.it/risultatoeventiautore/Rinuccini%20Ottavio"],"origin":"Corago"}]);
