// V21–V23: structural review, scoped semantic crosswalk, and individual review packets.
// No inference is a musical identity decision. All output is advisory.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const sort=x=>[...x].sort();
const str=x=>typeof x==="string"&&x.trim().length>0;
export function inspectStructures(graph,raw,collections){
 const before=hash(graph),nm=new Map(graph.nodes.map(n=>[n.id,n])),rm=new Map(raw.records.map(r=>[r.source_id,r])),byId=new Map(),membership=[];
 const rows=collections.map(c=>{
  assert.ok(!byId.has(c.id));byId.set(c.id,c);assert.equal(nm.get(c.id)?.category,"opere");
  const links=graph.links.filter(e=>e.target===c.id&&e.relation==="parte_di_raccolta");
  const sourceIds=new Set(),members=[],ordinals=new Set(),flags=[];
  for(const e of links){
   const n=nm.get(e.source);assert.equal(n?.category,"opere");assert.notEqual(e.source,e.target);
   const refs=(n.provenance||[]).filter(p=>rm.has(p.original_id));assert.equal(refs.length,1);
   const sid=refs[0].original_id;assert.ok(!sourceIds.has(sid));sourceIds.add(sid);
   if(!Number.isInteger(e.member)||e.member<1)flags.push("MEMBER_ORDINAL_REVIEW");
   else{if(ordinals.has(e.member))flags.push("DUPLICATE_ORDINAL_REVIEW");ordinals.add(e.member);}
   members.push({source_id:sid,work_id:n.id,edge_id:e.id,ordinal:e.member??null,raw_catalogue:rm.get(sid).original_csv.numero_originale});
   membership.push({source_id:sid,collection:c.id,edge_id:e.id});
  }
  assert.equal(links.length,c.observed_members);assert.deepEqual(sort(sourceIds),sort(c.source_ids));
  if(!Number.isInteger(c.expected_members)||c.expected_members<c.observed_members)flags.push("EXPECTED_SIZE_REVIEW");
  else if(c.expected_members>c.observed_members)flags.push("PARTIAL_COLLECTION_NOT_COMPLETED");
  if([...ordinals].some(x=>x>c.expected_members))flags.push("ORDINAL_OUTSIDE_EXPECTED_RANGE");
  return {id:c.id,name:c.name,expected:c.expected_members,observed:c.observed_members,members,flags:[...new Set(flags)],status:"REVIEW_ONLY",automatic_completion:false};
 });
 // Multi-parent membership is retained as a question, not removed.
 const parents=new Map();for(const m of membership){if(!parents.has(m.source_id))parents.set(m.source_id,[]);parents.get(m.source_id).push(m.collection);}
 const rawSignals=raw.records.flatMap(r=>{const p=r.original_csv,signals=[];if(str(p.parte))signals.push("EXPLICIT_PART_FIELD");
  if(/\b(?:version[ei]|redazion[ei]|trascrizion[ei]|arrangiament[oi]|rielaborazion[ei]|riduzion[ei])\b/i.test([p.brano_originale,p.dettagli_originali].join(" ")))signals.push("VERSION_OR_ARRANGEMENT_TEXT_REVIEW");
  if(/\b(?:movimento|movimenti|atto|atti|scena|scene)\b/i.test([p.brano_originale,p.parte].join(" ")))signals.push("MOVEMENT_OR_SCENE_TEXT_REVIEW");
  if((parents.get(r.source_id)||[]).length>1)signals.push("MULTIPLE_COLLECTIONS_REVIEW");
  return signals.length?[{source_id:r.source_id,signals,part:p.parte??null,catalogue:p.numero_originale??null,title:p.brano_originale,automatic_relation:false}]:[];
 });
 assert.equal(hash(graph),before);
 return {schema:"atlantis-structure-review-v1",rows,rawSignals,summary:{collections:rows.length,memberships:membership.length,partial_collections:rows.filter(x=>x.flags.includes("PARTIAL_COLLECTION_NOT_COMPLETED")).length,structural_signal_records:rawSignals.length,automatic_relations:0,production_promotion:false}};
}
export function reconcileTaxonomy(graph,crosswalk,registry){
 const before=hash(graph),nm=new Map(graph.nodes.map(n=>[n.id,n])),redirect=graph.semantic_a7?.redirect||{},approved=new Map(),held=new Set(),groups=[];
 assert.equal(crosswalk.schema,"musurgia-global-taxonomy-crosswalk-a7-v1");
 for(const g of crosswalk.groups){
  if(g.decision==="APPROVED_REVERSIBLE_SEMANTIC_CROSSWALK_STAGING"){
   assert.equal(nm.get(g.canonical)?.category,"generi_forme");assert.ok(g.ids.includes(g.canonical)&&str(g.reason));
   for(const a of g.aliases){assert.equal(redirect[a],g.canonical);assert.ok(!approved.has(a));approved.set(a,g.canonical);}
  }else{assert.equal(g.decision,"HOLD_SCOPE_OR_EXISTING_NON_IDENTITY");assert.equal(g.canonical,null);for(const id of g.ids)held.add(id);}
  groups.push({label:g.label,ids:g.ids,canonical:g.canonical,decision:g.decision,reason:g.reason});
 }
 for(const [a,t] of approved)assert.ok(!approved.has(t)&&!held.has(a)&&!held.has(t));
 const concepts=graph.nodes.filter(n=>["generi_forme","organici","strumenti"].includes(n.category)),index=new Map();
 for(const n of concepts)for(const name of [n.name,...(Array.isArray(n.aliases)?n.aliases.filter(a=>typeof a==="string"):[])]){
  const k=norm(name);if(!k)continue;if(!index.has(k))index.set(k,new Set());index.get(k).add(n.id);
 }
 const rules=registry.rules.map(r=>{
  const target=r.target??null,canonical=approved.get(target)||target,node=nm.get(canonical),keys=[norm(r.key),norm(node?.name)].filter(Boolean),matches=new Set(keys.flatMap(k=>[...(index.get(k)||[])]));
  return {key:r.key,dimension:r.dimension,declared:target,canonical_candidate:node?.category==="generi_forme"&&!held.has(canonical)?canonical:null,status:held.has(canonical)?"HOLD_SCOPE":approved.has(target)?"ARCHIVED_STAGING_REDIRECT":node?.category==="generi_forme"?"EXISTING_ENDPOINT":"ENDPOINT_REVIEW",same_label_candidates:sort(matches),automatic_equivalence:false};
 });
 const duplicates=[...index].filter(([,ids])=>ids.size>1).map(([label,ids])=>({label,ids:sort(ids),cross_layer:[...ids].some(i=>i.startsWith("mundi::"))&&[...ids].some(i=>i.startsWith("atlantis::")),status:"LABEL_MATCH_REVIEW_ONLY"}));
 assert.equal(hash(graph),before);
 return {schema:"atlantis-taxonomy-crosswalk-review-v1",groups,rules,duplicates,summary:{groups:groups.length,archived_redirects:approved.size,held_groups:groups.filter(g=>g.canonical===null).length,rules:rules.length,unresolved_rules:rules.filter(r=>r.canonical_candidate===null).length,duplicate_label_groups:duplicates.length,cross_layer_label_groups:duplicates.filter(d=>d.cross_layer).length,automatic_equivalences:0,production_promotion:false}};
}
export function makeReviewPackets({run,raw,identity,structure,crosswalk}){
 const rm=new Map(raw.records.map(r=>[r.source_id,r])),sm=new Map(run.screen.rows.map(r=>[r.source_id,r])),im=new Map(identity.rows.map(r=>[r.source_id,r])),qm=new Map(run.reviewQueue.map(r=>[r.source_id,r])),bySource=new Map(),signals=new Map(structure.rawSignals.map(s=>[s.source_id,s]));
 assert.equal(rm.size,run.records);assert.equal(sm.size,run.records);assert.equal(im.size,run.records);
 for(const c of structure.rows)for(const m of c.members){if(!bySource.has(m.source_id))bySource.set(m.source_id,[]);bySource.get(m.source_id).push({collection:c.id,ordinal:m.ordinal,expected:c.expected,observed:c.observed,flags:c.flags});}
 const pmap=new Map();for(const p of run.overlay.proposals){assert.ok(rm.has(p.source_id));if(!pmap.has(p.source_id))pmap.set(p.source_id,[]);pmap.get(p.source_id).push(p);}
 const rows=raw.records.map(r=>{
  const sid=r.source_id,s=sm.get(sid),q=qm.get(sid),proposals=pmap.get(sid)||[];assert.ok(s&&im.has(sid));
  const facets=s.facets.map(f=>({facet:f,endpoint_options:crosswalk.rules.filter(t=>t.key===f.key&&t.dimension===f.dimension)}));
  const body={lot:run.lot,source_id:sid,position:r.position,raw:r.original_csv,raw_digest:hash(r.original_csv),graph_digest:run.graph_digest,disposition:s.disposition,priority:q?.priority??3,signals:q?.signals??[],identity:im.get(sid),structure:{memberships:bySource.get(sid)||[],text_signals:signals.get(sid)?.signals||[]},facets,proposals:proposals.map(p=>({proposal:p,proposal_digest:hash(p)})),decision:null,reviewer:null,evidence:[],status:"AWAITING_INDIVIDUAL_REVIEW"};
  return {...body,packet_digest:hash(body)};
 });
 assert.equal(rows.reduce((n,r)=>n+r.proposals.length,0),run.overlay.proposals.length);
 assert.equal(rows.reduce((n,r)=>n+r.facets.length,0),run.screen.summary.candidate_facets);
 assert.equal(rows.reduce((n,r)=>n+r.signals.length,0),run.reviewQueue.reduce((n,r)=>n+r.signals.length,0));
 return {schema:"atlantis-review-packets-v1",lot:run.lot,rows,summary:{records:rows.length,proposals:run.overlay.proposals.length,facets:run.screen.summary.candidate_facets,decisions:0,automatic_approvals:0,production_promotion:false}};
}
export function testStructuralReview(){
 const p={source_id:"s",original_csv:{brano_originale:"Seconda versione",parte:"II",numero_originale:"Op. 1"}};
 const g={nodes:[{id:"w",category:"opere",provenance:[{original_id:"s"}]},{id:"c",category:"opere"}],links:[{id:"e",source:"w",target:"c",relation:"parte_di_raccolta",member:2}]};
 const c={id:"c",name:"Fixture",expected_members:3,observed_members:1,source_ids:["s"]};
 const s=inspectStructures(g,{records:[p]},[c]);assert.equal(s.summary.partial_collections,1);assert.equal(s.summary.memberships,1);assert.equal(s.summary.structural_signal_records,1);assert.equal(s.summary.automatic_relations,0);
 assert.throws(()=>inspectStructures(g,{records:[p]},[{...c,observed_members:2}]));
 assert.throws(()=>inspectStructures(g,{records:[p]},[{...c,source_ids:["unknown"]}]));
 return true;
}
