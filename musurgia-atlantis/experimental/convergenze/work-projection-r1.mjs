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
