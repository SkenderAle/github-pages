// Preview application of individually reviewed proposals; fail closed on every mismatch.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const triple=e=>JSON.stringify([e.source,e.target,e.relation]);
export function applyReviewedOverlay(graph,proposalSet,decisions,mode="off"){
 if(mode==="off")return graph;
 assert.equal(mode,"isolated-audit-preview");
 assert.equal(proposalSet.status,"CANDIDATES_NOT_ACTIVE");
 assert.equal(decisions.schema,"atlantis-overlay-review-v1");
 assert.equal(decisions.lot,proposalSet.lot);
 assert.equal(decisions.base_graph_digest,hash(graph));
 assert.equal(proposalSet.base_graph_digest,decisions.base_graph_digest);
 assert.equal(decisions.proposals_digest,hash(proposalSet.proposals));
 assert.equal(decisions.scope,"ISOLATED_PREVIEW_ONLY");
 const before=JSON.stringify(graph),nm=new Map(graph.nodes.map(n=>[n.id,n])),ids=new Set(graph.links.map(e=>e.id)),ts=new Set(graph.links.map(triple)),pm=new Map(proposalSet.proposals.map(e=>[e.id,e])),seen=new Set(),add=[];
 assert.equal(pm.size,proposalSet.proposals.length);
 for(const d of decisions.rows){
  assert.ok(!seen.has(d.id),"duplicate decision");seen.add(d.id);
  const p=pm.get(d.id);assert.ok(p,"unknown proposal");assert.equal(d.proposal_digest,hash(p));
  assert.ok(["APPROVE_PREVIEW","REJECT","HOLD"].includes(d.decision));
  assert.ok(typeof d.reason==="string"&&d.reason.trim());
  if(d.decision!=="APPROVE_PREVIEW")continue;
  assert.ok(typeof d.reviewer==="string"&&d.reviewer.trim());
  assert.ok(Array.isArray(d.evidence)&&d.evidence.length&&d.evidence.every(x=>typeof x==="string"&&x.trim()));
  assert.equal(p.active,false);assert.equal(p.status,"REVIEW_REQUIRED");assert.equal(p.relation,"appartiene_al_genere_o_forma");
  assert.equal(nm.get(p.source)?.category,"opere");assert.equal(nm.get(p.target)?.category,"generi_forme");
  assert.ok(nm.get(p.source)?.provenance?.some(x=>x.original_id===p.source_id));
  assert.ok(!ids.has(p.id)&&!ts.has(triple(p)));ids.add(p.id);ts.add(triple(p));
  add.push({...p,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED",status:"PROPOSED_NOT_ACTIVE",review:{reviewer:d.reviewer,reason:d.reason,evidence:d.evidence}});
 }
 const result={...structuredClone(graph),links:[...structuredClone(graph.links),...add],counts:{...graph.counts,nodes:graph.nodes.length,links:graph.links.length+add.length},pipeline_review:{scope:mode,approved:add.length,unreviewed:pm.size-seen.size,production_promotion:false}};
 assert.equal(JSON.stringify(graph),before);return result;
}
export function emptyReview(graph,p){return {schema:"atlantis-overlay-review-v1",lot:p.lot,scope:"ISOLATED_PREVIEW_ONLY",base_graph_digest:hash(graph),proposals_digest:hash(p.proposals),rows:[]};}
export function testReviewedOverlay(){
 const g={nodes:[{id:"w",category:"opere",provenance:[{original_id:"s"}]},{id:"t",category:"generi_forme"}],links:[]};
 const p={id:"e",source:"w",target:"t",relation:"appartiene_al_genere_o_forma",source_id:"s",active:false,status:"REVIEW_REQUIRED"};
 const set={lot:0,status:"CANDIDATES_NOT_ACTIVE",base_graph_digest:hash(g),proposals:[p]};
 const d=emptyReview(g,set),row={id:"e",proposal_digest:hash(p),decision:"APPROVE_PREVIEW",reason:"synthetic fixture only",reviewer:"test fixture",evidence:["synthetic fixture"]};
 assert.equal(applyReviewedOverlay(g,set,d),g);
 assert.equal(applyReviewedOverlay(g,set,d,"isolated-audit-preview").links.length,0);
 const approved={...d,rows:[row]},r=applyReviewedOverlay(g,set,approved,"isolated-audit-preview");
 assert.equal(r.links.length,1);assert.equal(r.links[0].active,false);assert.equal(g.links.length,0);
 assert.throws(()=>applyReviewedOverlay(g,set,approved,"production"));
 assert.throws(()=>applyReviewedOverlay(g,set,{...approved,base_graph_digest:"bad"},"isolated-audit-preview"));
 assert.throws(()=>applyReviewedOverlay(g,set,{...approved,rows:[row,row]},"isolated-audit-preview"));
 assert.throws(()=>applyReviewedOverlay(g,set,{...approved,rows:[{...row,proposal_digest:"bad"}]},"isolated-audit-preview"));
 assert.throws(()=>applyReviewedOverlay(g,set,{...approved,rows:[{...row,evidence:[]}]},"isolated-audit-preview"));
 return true;
}
