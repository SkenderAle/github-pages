// Explicit documentary browser contract; unresolved records remain inspectable, not musical claims.
import assert from "node:assert/strict";
export function buildBrowserContract(graph,lots){
 const docs=new Map(),works=new Map(),nm=new Map(graph.nodes.map(n=>[n.id,n]));
 for(const n of graph.nodes)for(const p of n.provenance||[]){
  if(!p.original_id)continue;
  const m=n.category==="documentazione"&&n.visibility==="documentary"?docs:n.category==="opere"&&n.visibility!=="documentary"?works:null;
  if(!m)continue;if(!m.has(p.original_id))m.set(p.original_id,new Map());m.get(p.original_id).set(n.id,{node:n,payload:p.payload});
 }
 const rows=[],seen=new Set();
 for(const {lot,ledger,bindings=[]} of lots){
  const bm=new Map(bindings.map(b=>[b.source_id,b]));
  for(const r of ledger.rows){
   assert.ok(!seen.has(r.source_id));seen.add(r.source_id);const ds=[...(docs.get(r.source_id)?.values()||[])];assert.equal(ds.length,1,"documentary binding "+r.source_id);const d=ds[0];assert.deepEqual(d.payload,r.provenance);
   const b=bm.get(r.source_id);let target=null;
   if(r.disposition==="IDENTITY_CANDIDATE"){const ws=[...(works.get(r.source_id)?.values()||[])];assert.equal(ws.length,1,"work binding "+r.source_id);target=ws[0].node.id;if(b)assert.equal(b.target,target);}
   else if(r.disposition==="REUSE_CANDIDATE"){assert.ok(b&&nm.get(b.target)?.category==="opere");assert.ok(graph.links.some(e=>e.source===d.node.id&&e.target===b.target&&e.relation==="riferimento_documentario"));target=b.target;}
   else if(b)assert.equal(b.target,null);
   const u=new URL(r.provenance.link_spiegazione);assert.ok(["http:","https:"].includes(u.protocol)&&["flaminioonline.it","www.flaminioonline.it"].includes(u.hostname));
   rows.push({id:r.source_id,lot,documentaryId:d.node.id,position:Number(r.provenance.posizione_linkati),author:r.provenance.compositore,title:r.provenance.brano_originale,disposition:r.disposition,target,targetName:target?nm.get(target).name:null,url:r.provenance.link_spiegazione,payload:r.provenance,decision:r.decision||null,review:r.a250_hold_review||null});
  }
 }
 return {schema:"atlantis-browser-contract-v1",rows};
}
