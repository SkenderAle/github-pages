// Generic proposal generator. Never writes to the canonical graph.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const digest=x=>createHash("sha256").update(x).digest("hex");
const key=(s,t,r)=>JSON.stringify([s,t,r]);
export function proposeOverlay({graph,screen,ledger,lot}){
 const before=JSON.stringify(graph),nodes=new Map(graph.nodes.map(n=>[n.id,n]));
 const edges=new Map(graph.links.map(e=>[key(e.source,e.target,e.relation),e.id]));
 const works=new Map();
 for(const n of graph.nodes){if(n.category!=="opere")continue;for(const p of n.provenance||[]){if(!p.original_id)continue;if(!works.has(p.original_id))works.set(p.original_id,new Set());works.get(p.original_id).add(n.id);}}
 const dispositions=new Map(ledger.rows.map(r=>[r.source_id,r.disposition]));
 const proposals=[],existing=[],review=[],excluded=[],seen=new Set(),rowIds=new Set();
 for(const r of screen.rows){
  assert.ok(!rowIds.has(r.source_id));rowIds.add(r.source_id);assert.equal(dispositions.get(r.source_id),r.disposition);
  if(r.disposition!=="IDENTITY_CANDIDATE"){assert.equal(r.facets.length,0);excluded.push({source_id:r.source_id,disposition:r.disposition});continue;}
  const candidates=[...(works.get(r.source_id)||[])].sort();
  if(candidates.length!==1){review.push({source_id:r.source_id,reason:"WORK_BINDING_NOT_UNIQUE",candidates});continue;}
  const source=candidates[0];
  for(const f of r.facets){
   if(!f.target||nodes.get(f.target)?.category!=="generi_forme"){review.push({source_id:r.source_id,facet:f.key,reason:"CANONICAL_ENDPOINT_UNRESOLVED"});continue;}
   const relation="appartiene_al_genere_o_forma",k=key(source,f.target,relation);
   const p={id:"flaminio_pipeline::lot"+lot+":candidate:"+digest(k).slice(0,32),source,target:f.target,relation,source_id:r.source_id,facet:f.key,dimension:f.dimension,evidence_field:f.evidence_field,evidence:f.evidence,status:"REVIEW_REQUIRED",active:false};
   if(edges.has(k)){existing.push({...p,existing_edge:edges.get(k),status:"EXISTING_EDGE_NO_DUPLICATION"});continue;}
   if(seen.has(k)){review.push({source_id:r.source_id,facet:f.key,reason:"SAME_PROPOSED_TRIPLE"});continue;}seen.add(k);proposals.push(p);
  }
  if(r.flags.length)review.push({source_id:r.source_id,reason:"SCREEN_FLAGS",flags:r.flags});
 }
 assert.equal(JSON.stringify(graph),before);
 assert.equal(rowIds.size,ledger.rows.length);
 const summary={records:rowIds.size,new_proposals:proposals.length,existing_matches:existing.length,review_items:review.length,excluded:excluded.length,created_nodes:0,activated_edges:0,merged_identities:0};
 return {schema:"atlantis-overlay-proposals-v1",lot,status:"CANDIDATES_NOT_ACTIVE",base_graph_digest:digest(before),summary,proposals,existing,review,excluded};
}
export function testProposalEngine(){
 const graph={nodes:[{id:"w",category:"opere",provenance:[{original_id:"s1"}]},{id:"t",category:"generi_forme"},{id:"t2",category:"generi_forme"}],links:[{id:"e",source:"w",target:"t",relation:"appartiene_al_genere_o_forma"}]};
 const facet=(target,key)=>({target,key,dimension:"organico",evidence_field:"organico",evidence:"test"});
 const ledger={rows:[{source_id:"s1",disposition:"IDENTITY_CANDIDATE"},{source_id:"s2",disposition:"HOLD"}]};
 const screen={rows:[{source_id:"s1",disposition:"IDENTITY_CANDIDATE",facets:[facet("t","existing"),facet("t2","new"),facet(null,"missing"),facet("t2","duplicate")],flags:[]},{source_id:"s2",disposition:"HOLD",facets:[],flags:[]}]};
 const r=proposeOverlay({graph,screen,ledger,lot:0});
 assert.equal(r.summary.new_proposals,1);assert.equal(r.summary.existing_matches,1);assert.equal(r.summary.excluded,1);assert.equal(r.summary.review_items,2);assert.equal(graph.links.length,1);
 assert.equal(r.proposals[0].active,false);
 assert.throws(()=>proposeOverlay({graph,screen:{rows:[screen.rows[0],{...screen.rows[1],facets:[facet("t","bad")]}]},ledger,lot:0}));
 const ambiguous={...graph,nodes:[...graph.nodes,{id:"w2",category:"opere",provenance:[{original_id:"s1"}]}]};
 assert.equal(proposeOverlay({graph:ambiguous,screen,ledger,lot:0}).summary.new_proposals,0);
 return true;
}
