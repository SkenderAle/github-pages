// Temporal holdout: frozen Lot03 rules evaluated against already archived Lot02.
// Existing graph edges are incomplete reference labels, NOT a gold standard.
import assert from "node:assert/strict";
import {screenLot} from "./PIPELINE_RULE_ENGINE.mjs";
import {proposeOverlay} from "./PIPELINE_OVERLAY_PROPOSALS.mjs";
export function auditHoldout({raw,a3,graph,registry}){
 const rawBefore=JSON.stringify(raw),graphBefore=JSON.stringify(graph);
 const a3m=new Map(a3.records.map(r=>[r.source_id,r])),workMap=new Map(),rawIds=new Set(raw.records.map(r=>r.source_id));
 assert.equal(rawIds.size,raw.records.length);assert.equal(a3m.size,rawIds.size);
 for(const n of graph.nodes){if(n.category!=="opere"||n.visibility==="documentary")continue;for(const p of n.provenance||[]){if(!rawIds.has(p.original_id))continue;if(!workMap.has(p.original_id))workMap.set(p.original_id,new Set());workMap.get(p.original_id).add(n.id);}}
 const rows=raw.records.map(r=>{const prev=a3m.get(r.source_id);assert.ok(prev);const binding=[...(workMap.get(r.source_id)||[])];return {source_id:r.source_id,provenance:r.original_csv,disposition:!prev.review_hold&&binding.length===1?"IDENTITY_CANDIDATE":"HOLDOUT_EXCLUDED",binding,prior_hold:!!prev.review_hold};});
 const ledger={rows};
 const screened=screenLot({raw,previous:[],ledger,graph,registry}),overlay=proposeOverlay({graph,screen:screened,ledger,lot:2});
 const byId=new Map(rows.map(r=>[r.source_id,r])),ref=new Map();
 for(const e of graph.links){if(e.relation!=="appartiene_al_genere_o_forma")continue;if(!ref.has(e.source))ref.set(e.source,new Set());ref.get(e.source).add(e.target);}
 const comparisons=[];
 for(const r of screened.rows){const d=byId.get(r.source_id),expected=d.binding.length===1?[...(ref.get(d.binding[0])||[])].sort():[];
  const predicted=r.facets.map(f=>({key:f.key,target:f.target,dimension:f.dimension,evidence:f.evidence,assessment:!f.target?"UNRESOLVED_TARGET":expected.includes(f.target)?"EXACT_EXISTING_EDGE":"NOT_IN_REFERENCE_REQUIRES_REVIEW"}));
  const a=a3m.get(r.source_id);
  comparisons.push({source_id:r.source_id,disposition:d.disposition,binding:d.binding,reference_targets:expected,prior_a3_target:a.taxonomy_target_candidate,prior_a3_hold:d.prior_hold,predicted});
 }
 const flat=comparisons.flatMap(r=>r.predicted.map(p=>({...p,source_id:r.source_id}))),count=k=>flat.filter(p=>p.assessment===k).length;
 const strata=["EXACT_EXISTING_EDGE","NOT_IN_REFERENCE_REQUIRES_REVIEW","UNRESOLVED_TARGET"];
 // Deterministic stratified review sample, not used to fit or activate rules.
 const sample=strata.flatMap(s=>flat.filter(p=>p.assessment===s).sort((a,b)=>a.key.localeCompare(b.key)||a.source_id.localeCompare(b.source_id)).filter((x,i,a)=>i===0||x.key!==a[i-1].key).slice(0,20));
 const summary={records:rows.length,eligible:rows.filter(r=>r.disposition==="IDENTITY_CANDIDATE").length,excluded:overlay.summary.excluded,prior_holds:rows.filter(r=>r.prior_hold).length,with_facets:screened.summary.with_candidates,predicted_facets:flat.length,existing_exact:count(strata[0]),unconfirmed:count(strata[1]),unresolved:count(strata[2]),sample_count:sample.length,auto_activations:0,auto_merges:0};
 assert.equal(summary.eligible+summary.excluded,rows.length);assert.equal(summary.predicted_facets,summary.existing_exact+summary.unconfirmed+summary.unresolved);
 assert.ok(comparisons.filter(r=>r.prior_a3_hold).every(r=>r.predicted.length===0));assert.equal(JSON.stringify(raw),rawBefore);assert.equal(JSON.stringify(graph),graphBefore);
 return {schema:"atlantis-holdout-v1",status:"REVIEW_REQUIRED_NO_ACCURACY_CLAIM",summary,comparisons,sample,overlay_summary:overlay.summary,limitations:["Lot02 was not used to fit the latest Lot03 rules, but shares historical taxonomy.","Reference graph may omit valid facets; unmatched predictions are not necessarily wrong.","Only unique musical bindings outside prior A3 holds are screened.","No cross-lot RAW collision benchmark in this run; no new edges activated."]};
}
