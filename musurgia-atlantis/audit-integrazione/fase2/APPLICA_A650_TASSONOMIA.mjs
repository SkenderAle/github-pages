// A650 reversible audit-only overlay.
export function applyA650(base,overlay,mode="off"){
 if(mode==="off")return base;
 if(mode!=="isolated-audit-preview")throw Error("mode");
 const g=JSON.parse(JSON.stringify(base)),nm=new Map(g.nodes.map(n=>[n.id,n])),ids=new Set(g.links.map(e=>e.id)),triples=new Set(g.links.map(e=>[e.source,e.target,e.relation].join("|")));
 const addNode=n=>{if(nm.has(n.id))throw Error("duplicate "+n.id);const v={...n,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"};nm.set(n.id,v);g.nodes.push(v)};
 for(const n of [...overlay.nodes,...overlay.collections])addNode(n);
 let added=0;
 const add=(e,sc,tc)=>{if(nm.get(e.source)?.category!==sc||nm.get(e.target)?.category!==tc||e.source===e.target)throw Error("endpoint "+JSON.stringify(e));const k=[e.source,e.target,e.relation].join("|");if(triples.has(k))throw Error("duplicate triple "+k);triples.add(k);const id="flaminio_lot03::preview:"+ (e.relation==="appartiene_al_genere_o_forma"?"taxonomy:":e.relation==="parte_di_raccolta"?"membership:":"hierarchy:")+"a650:"+added++;if(ids.has(id))throw Error("edge id");ids.add(id);g.links.push({...e,id,status:"PROPOSED_NOT_ACTIVE",visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});};
 for(const e of overlay.edges)add(e,"opere","generi_forme");
 for(const e of overlay.hierarchy)add(e,"generi_forme","generi_forme");
 for(const c of overlay.collections){if(nm.get(c.author)?.category!=="persone")throw Error("author");for(const source of c.members){if(!g.links.some(e=>e.source===c.author&&e.target===source&&e.relation==="elabora_melodia_tradizionale"))throw Error("member role "+source);add({source,target:c.id,relation:"parte_di_raccolta",evidence:c.evidence},"opere","opere");}}
 g.counts={...g.counts,nodes:g.nodes.length,links:g.links.length};return g;
}
