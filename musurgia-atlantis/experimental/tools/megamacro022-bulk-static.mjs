import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const base="b7584579432d21a8f2685751c6007fbfd085c953",prefix="musurgia-atlantis/experimental/";
export const specs=[
  {
    "owner": "historical-n00213",
    "query": "Clementi",
    "slug": "clementi",
    "oldCount": 169,
    "count": 169,
    "changed": [
      {
        "key": "w-dd1e080c9ee37b626747",
        "addedRows": [
          "f019203",
          "f077778"
        ],
        "label": "Fantasia con variazioni su «Au clair de la lune» (op. 48)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Fantasia"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-34-n-2",
        "addedRows": [
          "f001554",
          "f047999"
        ],
        "label": "Op. 34 n. 2 — Sonata per pianoforte in sol minore",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Sonata",
          "Pianoforte"
        ],
        "leaf": true
      },
      {
        "key": "w-87ed0f6c8e913663f074",
        "addedRows": [
          "f006206",
          "f080879"
        ],
        "label": "Gradus ad Parnassum (op. 44)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Studi"
        ],
        "leaf": true
      },
      {
        "key": "w-54f70f32e8cf4b9de78b",
        "addedRows": [
          "f097754",
          "f100654"
        ],
        "label": "Preludes and Exercises (op. 43)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Preludi"
        ],
        "leaf": true
      },
      {
        "key": "w-a2849d3b931efaaefad0",
        "addedRows": [
          "f014537",
          "f052925"
        ],
        "label": "Rondò in si bemolle maggiore (WO 8)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Rondò"
        ],
        "leaf": true
      },
      {
        "key": "w-53626f484f68bcc584bf",
        "addedRows": [
          "f085985",
          "f092386"
        ],
        "label": "21 variazioni su «The Black Joke» (WO 2)",
        "path": [
          "Generi e forme",
          "Musica strumentale",
          "Variazioni"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-3-n-6",
        "addedRows": [
          "f006108",
          "f068334"
        ],
        "label": "Op. 3 n. 6 — Sonata per pianoforte e flauto o violino in do maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-3-n-5",
        "addedRows": [
          "f029583",
          "f052856"
        ],
        "label": "Op. 3 n. 5 — Sonata per pianoforte e flauto o violino in si bemolle maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-3-n-4",
        "addedRows": [
          "f009300",
          "f081276"
        ],
        "label": "Op. 3 n. 4 — Sonata per pianoforte e flauto o violino in fa maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-13-n-1",
        "addedRows": [
          "f027023",
          "f060705"
        ],
        "label": "Op. 13 n. 1 — Sonata per pianoforte e flauto o violino in sol maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-13-n-3",
        "addedRows": [
          "f038228",
          "f071047"
        ],
        "label": "Op. 13 n. 3 — Sonata per pianoforte e flauto o violino in mi bemolle maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-13-n-2",
        "addedRows": [
          "f041049",
          "f084398"
        ],
        "label": "Op. 13 n. 2 — Sonata per pianoforte e flauto o violino in do maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti",
          "Pianoforte e flauto o violino"
        ],
        "leaf": true
      },
      {
        "key": "w-49758e9400335525eafb",
        "addedRows": [
          "f017559",
          "f043951"
        ],
        "label": "Trio in do maggiore per tastiera, violino o flauto e violoncello (WO 6)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-29-n-2",
        "addedRows": [
          "f021635",
          "f085780"
        ],
        "label": "Op. 29 n. 2 — Sonata per pianoforte, flauto o violino e violoncello in do maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-29-n-1",
        "addedRows": [
          "f043711",
          "f068489"
        ],
        "label": "Op. 29 n. 1 — Sonata per pianoforte, flauto o violino e violoncello in fa maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-22-n-1",
        "addedRows": [
          "f048684",
          "f060914"
        ],
        "label": "Op. 22 n. 1 — Trio per pianoforte, flauto o violino e violoncello in re maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-29-n-3",
        "addedRows": [
          "f048724",
          "f052031"
        ],
        "label": "Op. 29 n. 3 — Sonata per pianoforte, flauto o violino e violoncello in re maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-22-n-3",
        "addedRows": [
          "f058187",
          "f066785"
        ],
        "label": "Op. 22 n. 3 — Trio per pianoforte, flauto o violino e violoncello in do maggiore (La chasse)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:op-22-n-2",
        "addedRows": [
          "f008916",
          "f072712"
        ],
        "label": "Op. 22 n. 2 — Trio per pianoforte, flauto o violino e violoncello in sol maggiore",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii",
          "Pianoforte, flauto o violino e violoncello"
        ],
        "leaf": true
      },
      {
        "key": "w-65f3b0e2fccbe229cb58",
        "addedRows": [
          "f013468",
          "f026600"
        ],
        "label": "Sonata per pianoforte in fa maggiore (WO 3)",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Sonate"
        ],
        "leaf": true
      },
      {
        "key": "w-3d78bee411530536e082",
        "addedRows": [
          "f029158"
        ],
        "label": "Movimento iniziale alternativo in sol maggiore della Sonata op. 1 n. 2 (WO 14)",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Movimenti e redazioni alternative"
        ],
        "leaf": true
      },
      {
        "key": "w-6f1b17b44cf8423b67d9",
        "addedRows": [
          "f061095",
          "f084706"
        ],
        "label": "Concerto per pianoforte e orchestra in do maggiore (WO 12)",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Concerti"
        ],
        "leaf": true
      },
      {
        "key": "w-e12f77c3b9412b89030c",
        "addedRows": [
          "f011481",
          "f013356"
        ],
        "label": "Sinfonia n. 2 in re maggiore (WO 33)",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Sinfonie"
        ],
        "leaf": true
      },
      {
        "key": "w-1a3e0a08ee018d1f9c13",
        "addedRows": [
          "f022008",
          "f081246"
        ],
        "label": "Sinfonia n. 4 in re minore–maggiore (WO 35)",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Sinfonie"
        ],
        "leaf": true
      },
      {
        "key": "clementi:flaminio:wo-32",
        "addedRows": [
          "f078631",
          "f085451"
        ],
        "label": "WO 32 — Sinfonia n. 1 in do maggiore",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Sinfonie"
        ],
        "leaf": true
      }
    ],
    "targets": [
      {
        "key": "w-6f1b17b44cf8423b67d9",
        "label": "Concerto per pianoforte e orchestra in do maggiore (WO 12)",
        "path": [
          "Generi e forme",
          "Musica sinfonica e concertistica",
          "Concerti"
        ],
        "new": false
      }
    ]
  },
  {
    "owner": "historical-n13120",
    "query": "Martucci",
    "slug": "martucci",
    "oldCount": 113,
    "count": 125,
    "changed": [
      {
        "key": "martucci:route:22",
        "addedRows": [],
        "label": "Sonata in sol minore per violino e pianoforte (op. 22)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:52",
        "addedRows": [],
        "label": "Sonata in fa diesis minore per violoncello e pianoforte (op. 52)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Sonate per più strumenti"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:59",
        "addedRows": [],
        "label": "Trio n. 1 in do maggiore per pianoforte, violino e violoncello (op. 59)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:62",
        "addedRows": [],
        "label": "Secondo Trio in mi bemolle maggiore per pianoforte, violino e violoncello (op. 62)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Trii"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:45",
        "addedRows": [],
        "label": "Quintetto con pianoforte in do maggiore (op. 45)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Quintetti"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:67",
        "addedRows": [],
        "label": "Tre pezzi per violino e pianoforte (op. 67)",
        "path": [
          "Generi e forme",
          "Musica da camera"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:69",
        "addedRows": [],
        "label": "Tre pezzi per violoncello e pianoforte (op. 69)",
        "path": [
          "Generi e forme",
          "Musica da camera"
        ],
        "leaf": true
      },
      {
        "key": "martucci:route:71",
        "addedRows": [],
        "label": "Melodia in sol maggiore per violino con accompagnamento di pianoforte (op. 71)",
        "path": [
          "Generi e forme",
          "Musica da camera"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68b:collection",
        "addedRows": [],
        "label": "Canti, op. 68b",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "leaf": false
      },
      {
        "key": "dotint009b:martucci:68b:n1",
        "addedRows": [],
        "label": "1. Sogno d'amore (op. 68b n. 1)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68b"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68b:n2",
        "addedRows": [],
        "label": "2. Sogno di morte (op. 68b n. 2)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68b"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:collection",
        "addedRows": [],
        "label": "Canti, op. 68c",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "leaf": false
      },
      {
        "key": "dotint009b:martucci:68c:n1",
        "addedRows": [],
        "label": "1. Quanti affetti del cor restano ignoti (op. 68c n. 1)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:n2",
        "addedRows": [],
        "label": "2. Vengo quando dal ciel cala la luna (op. 68c n. 2)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:n3",
        "addedRows": [],
        "label": "3. Presso un vecchio monastero (op. 68c n. 3)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:n4",
        "addedRows": [],
        "label": "4. Forse ritorna ancora? (op. 68c n. 4)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:n5",
        "addedRows": [],
        "label": "5. Amor che fai la vita lusinghiera (op. 68c n. 5)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68c:n6",
        "addedRows": [],
        "label": "6. Vorrei teco montare (op. 68c n. 6)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68c"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68d:collection",
        "addedRows": [],
        "label": "Canti, op. 68d",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "leaf": false
      },
      {
        "key": "dotint009b:martucci:68d:n1",
        "addedRows": [],
        "label": "1. Fiori dal rorido calice (op. 68d n. 1)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68d"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:68d:n2",
        "addedRows": [],
        "label": "2. Esulta anima mia (op. 68d n. 2)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 68d"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:84:collection",
        "addedRows": [],
        "label": "Canti, op. 84",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "leaf": false
      },
      {
        "key": "dotint009b:martucci:84:n1",
        "addedRows": [],
        "label": "1. Maggiolata (op. 84 n. 1)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 84"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:84:n2",
        "addedRows": [],
        "label": "2. Pianto antico (op. 84 n. 2)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 84"
        ],
        "leaf": true
      },
      {
        "key": "dotint009b:martucci:84:n3",
        "addedRows": [],
        "label": "3. Nevicata (op. 84 n. 3)",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti",
          "Canti, op. 84"
        ],
        "leaf": true
      },
      {
        "key": "dotint009d:martucci:alma-gentile",
        "addedRows": [],
        "label": "Alma gentile",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "leaf": true
      }
    ],
    "targets": [
      {
        "key": "bulk022:martucci:op67:n1",
        "label": "1. Andantino con moto (mi maggiore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violino e pianoforte (op. 67) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:67",
          "rows": [
            "f026795",
            "f037519"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op67:n2",
        "label": "2. Allegretto (sol diesis minore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violino e pianoforte (op. 67) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:67",
          "rows": [
            "f026795",
            "f037519"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op67:n3",
        "label": "3. Allegro passionato (si maggiore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violino e pianoforte (op. 67) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:67",
          "rows": [
            "f026795",
            "f037519"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op69:n1",
        "label": "1. Moderato (mi minore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violoncello e pianoforte (op. 69) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:69",
          "rows": [
            "f062366",
            "f094406"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op69:n2",
        "label": "2. Andante (si bemolle maggiore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violoncello e pianoforte (op. 69) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:69",
          "rows": [
            "f062366",
            "f094406"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op69:n3",
        "label": "3. Allegro (la maggiore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Tre pezzi per violoncello e pianoforte (op. 69) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "martucci:route:69",
          "rows": [
            "f062366",
            "f094406"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op72",
        "label": "Due romanze per violoncello e pianoforte (op. 72)",
        "path": [
          "Generi e forme",
          "Musica da camera"
        ],
        "new": true,
        "rows": [
          "f023470",
          "f091845"
        ],
        "parent": null,
        "scope": "collection"
      },
      {
        "key": "bulk022:martucci:op72:n1",
        "label": "1. Andantino con moto (la minore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Due romanze per violoncello e pianoforte (op. 72) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "bulk022:martucci:op72",
          "rows": [
            "f023470",
            "f091845"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:op72:n2",
        "label": "2. Moderato (la maggiore)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Due romanze per violoncello e pianoforte (op. 72) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "bulk022:martucci:op72",
          "rows": [
            "f023470",
            "f091845"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:martucci:f071195",
        "label": "Ballando!",
        "path": [
          "Generi e forme",
          "Musica vocale da camera",
          "Canti"
        ],
        "new": true,
        "rows": [
          "f071195"
        ],
        "parent": null,
        "scope": null
      },
      {
        "key": "bulk022:martucci:f099730",
        "label": "Samuel",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Oratori"
        ],
        "new": true,
        "rows": [
          "f099730"
        ],
        "parent": null,
        "scope": null
      },
      {
        "key": "bulk022:martucci:f068932",
        "label": "Messa di gloria",
        "path": [
          "Generi e forme",
          "Musica sacra",
          "Messe"
        ],
        "new": true,
        "rows": [
          "f068932"
        ],
        "parent": null,
        "scope": null
      },
      {
        "key": "martucci:route:45",
        "label": "Quintetto con pianoforte in do maggiore (op. 45)",
        "path": [
          "Generi e forme",
          "Musica da camera",
          "Quintetti"
        ],
        "new": false
      }
    ]
  },
  {
    "owner": "historical-n00186",
    "query": "Smetana",
    "slug": "smetana",
    "oldCount": 237,
    "count": 241,
    "changed": [],
    "targets": [
      {
        "key": "bulk022:smetana:collection:1:65",
        "label": "Tre pezzi caratteristici (op. 3)",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Pezzi caratteristici"
        ],
        "new": true,
        "rows": [
          "f081179",
          "f089156"
        ],
        "parent": null,
        "scope": "collection"
      },
      {
        "key": "bulk022:smetana:component:1:65-1",
        "label": "1. An Robert Schumann",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Pezzi caratteristici",
          "Tre pezzi caratteristici op. 3 (JB 1:65) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "bulk022:smetana:collection:1:65",
          "rows": [
            "f081179",
            "f089156"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:smetana:component:1:65-2",
        "label": "2. Wanderlied",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Pezzi caratteristici",
          "Tre pezzi caratteristici op. 3 (JB 1:65) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "bulk022:smetana:collection:1:65",
          "rows": [
            "f081179",
            "f089156"
          ]
        },
        "scope": "component"
      },
      {
        "key": "bulk022:smetana:component:1:65-3",
        "label": "3. Es siedet und brauset",
        "path": [
          "Generi e forme",
          "Musica per strumento solo",
          "Pezzi caratteristici",
          "Tre pezzi caratteristici op. 3 (JB 1:65) — numeri della raccolta"
        ],
        "new": true,
        "rows": [],
        "parent": {
          "key": "bulk022:smetana:collection:1:65",
          "rows": [
            "f081179",
            "f089156"
          ]
        },
        "scope": "component"
      }
    ]
  }
];
function flatten(t){const m=new Map();function visit(n,path=[]){assert.ok(n.key&&!m.has(n.key),'duplicate key '+n.key);const {children,...r}=n;m.set(n.key,{r,path,leaf:!children?.length});for(const c of children||[])visit(c,[...path,n.label]);}visit(t.tree);return m;}
let added=0,changedTotal=0,analytical=0,newWitnesses=0;
for(const s of specs){
const filename=prefix+'taxonomy-m046-'+s.owner+'.json';
const prior=JSON.parse(execFileSync('git',['show',base+':'+filename],{encoding:'utf8',maxBuffer:20*1024*1024}));
const current=JSON.parse(fs.readFileSync(filename,'utf8'));
assert.equal(current.author,s.owner);assert.equal(current.schema,prior.schema);
const old=flatten(prior),now=flatten(current),expected=new Map(s.changed.map(x=>[x.key,x]));
assert.equal([...old.values()].filter(x=>x.leaf).length,s.oldCount);assert.equal([...now.values()].filter(x=>x.leaf).length,s.count);
let changed=0;const witnesses=new Map();
for(const [k,v] of now)for(const w of v.r.source_catalogue?.rows||[]){if(!witnesses.has(w))witnesses.set(w,new Set());witnesses.get(w).add(k);}
for(const [k,v] of old){
assert.ok(now.has(k),'lost historical key '+k);const n=now.get(k),ex=expected.get(k);
if(!ex){assert.deepEqual(n,v,'unexpected change '+k);continue;}
assert.notDeepEqual(n,v);changed++;
assert.deepEqual(n.path,v.path);assert.equal(n.r.label,v.r.label);assert.equal(n.r.identifier,v.r.identifier);assert.equal(n.r.kind,v.r.kind);assert.equal(n.leaf,v.leaf);
assert.deepEqual(n.r.graph_ref,v.r.graph_ref);assert.deepEqual(n.r.derives_from,v.r.derives_from);
assert.ok((v.r.links||[]).every(u=>n.r.links?.includes(u)));
assert.ok((v.r.source_catalogue?.rows||[]).every(w=>n.r.source_catalogue?.rows?.includes(w)));
assert.deepEqual((n.r.source_catalogue?.rows||[]).filter(w=>!v.r.source_catalogue?.rows?.includes(w)),ex.addedRows);
for(const w of ex.addedRows){assert.deepEqual([...witnesses.get(w)],[k]);newWitnesses++;}
}
assert.equal(changed,s.changed.length);changedTotal+=changed;
const leaves=[...now].filter(([k,v])=>!old.has(k)&&v.leaf);
assert.equal(leaves.length,s.targets.filter(t=>t.new).length);
for(const t of s.targets.filter(t=>t.new)){const x=now.get(t.key);assert.ok(x&&x.leaf&&t.key.startsWith('bulk022:'));assert.equal(x.r.label,t.label);assert.deepEqual(x.path,t.path);assert.deepEqual(x.r.source_catalogue?.rows||[],t.rows);assert.deepEqual(x.r.documentary_parent||null,t.parent);assert.equal(x.r.scope||null,t.scope);assert.ok(x.r.links?.length&&x.r.links.every(u=>u.startsWith('https://')));
for(const w of t.rows){assert.deepEqual([...witnesses.get(w)],[t.key]);newWitnesses++;}
if(t.parent){assert.equal(t.scope,'component');assert.equal(t.rows.length,0);const parent=now.get(t.parent.key)?.r;assert.ok(parent?.scope==='collection');assert.ok(t.parent.rows.every(w=>parent.source_catalogue.rows.includes(w)));analytical++;}
}
added+=leaves.length;console.log('PASS BULK022',s.slug,changed,'existing changes',leaves.length,'new accesses',s.count,'leaves');
}
assert.equal(added,16);assert.equal(changedTotal,51);assert.equal(analytical,11);assert.equal(newWitnesses,56);
console.log('PASS BULK022 total',added,'new accesses;',changedTotal,'existing changes;',analytical,'analytical parts;',newWitnesses,'new catalog bindings');
