// V29–V33: semantic diagnostics, identity triage, record decision history, guarded catalog plan.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {handoff} from "./PIPELINE_HANDOFF.mjs";
import {identitySuggestions} from "./PIPELINE_GRAPH_ASSEMBLY.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const valid=x=>typeof x==="string"&&x.trim().length>0;
const put=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
const typed={compone:["persone","opere"],elabora_melodia_tradizionale:["persone","opere"],contribuisce_alla_composizione:["persone","opere"],appartiene_al_genere_o_forma:["opere","generi_forme"],parte_di_raccolta:["opere","opere"],genere_contiene_sottogenere:["generi_forme","generi_forme"],riferimento_documentario:["documentazione","opere"]};
export function semanticAudit(graph){
 const before=hash(graph),nodes=new Map(graph.nodes.map(n=>[n.id,n])),ids=new Set(),triples=new Map(),issues=[],hierarchies={};
 assert.equal(nodes.size,graph.nodes.length);
 for(const e of graph.links){
  assert.ok(!ids.has(e.id));ids.add(e.id);
  if(!nodes.has(e.source)||!nodes.has(e.target))issues.push({id:e.id,kind:"ORPHAN"});
  const t=typed[e.relation];
  if(t&&(nodes.get(e.source)?.category!==t[0]||nodes.get(e.target)?.category!==t[1]||e.source===e.target))issues.push({id:e.id,kind:"TYPED_ENDPOINT"});
  if(t)put(triples,JSON.stringify([e.source,e.target,e.relation]),e.id);
  if(e.quality==="AUDIT_PREVIEW_NOT_CERTIFIED"&&e.visibility==="musical"&&(e.active===true||e.status!=="PROPOSED_NOT_ACTIVE"))issues.push({id:e.id,kind:"PREVIEW_STATUS_REVIEW"});
 }
 for(const [key,edges] of triples)if(edges.length>1)issues.push({key,edges,kind:"PARALLEL_TYPED_RELATION_REVIEW"});
 for(const relation of ["genere_contiene_sottogenere","parte_di_raccolta"]){
  const adj=new Map(),degrees=new Map();
  for(const e of graph.links.filter(e=>e.relation===relation)){
   if(!degrees.has(e.source))degrees.set(e.source,0);degrees.set(e.target,(degrees.get(e.target)||0)+1);put(adj,e.source,e.target);
  }
  const q=[...degrees].filter(([,d])=>d===0).map(([id])=>id);let head=0;
  while(head<q.length){const n=q[head++];for(const target of adj.get(n)||[]){degrees.set(target,degrees.get(target)-1);if(degrees.get(target)===0)q.push(target);}}
  const blocked=[...degrees].filter(([,d])=>d>0).map(([id])=>id).sort();
  hierarchies[relation]={vertices:degrees.size,blocked_by_cycle:blocked,acyclic:blocked.length===0};
 }
 assert.equal(hash(graph),before);
 return {issues,hierarchies,summary:{nodes:nodes.size,edges:ids.size,typed_triples:triples.size,issues:issues.length,cycle_blocked:Object.values(hierarchies).reduce((n,h)=>n+h.blocked_by_cycle.length,0),automatic_corrections:0}};
}
export function collisionAudit(graph,lots){
 const before=hash(graph),catalogue=new Map(),titles=new Map(),urls=new Map(),seen=new Set(),rows=[];
 for(const {lot,raw} of lots){
  const h=identitySuggestions(graph,raw),index=new Map(h.rows.map(x=>[x.source_id,x]));
  for(const r of raw.records){
   assert.ok(!seen.has(r.source_id));seen.add(r.source_id);const p=r.original_csv,a=norm(p.compositore),t=norm(p.brano_originale),c=norm(p.numero_originale),part=norm(p.parte);
   const item={lot,source_id:r.source_id,author:p.compositore,title:p.brano_originale,catalogue:p.numero_originale,part:p.parte};
   if(a&&c)put(catalogue,JSON.stringify([a,c]),item);
   if(a&&t)put(titles,JSON.stringify([a,t]),item);
   if(p.link_spiegazione)put(urls,p.link_spiegazione,item);
   const hint=index.get(r.source_id);
   if(hint.authority_candidates.length!==1||hint.work_title_candidates.length||hint.same_source_candidates.length>1)rows.push({...item,hint,status:"REVIEW_ONLY",automatic_merge:false});
  }
 }
 const groups=[];
 for(const [kind,map] of [["AUTHOR_CATALOGUE",catalogue],["AUTHOR_TITLE",titles],["SHARED_GUIDE_NOT_IDENTITY",urls]])for(const [key,members] of map)if(members.length>1)groups.push({kind,key,members,cross_lot:new Set(members.map(m=>m.lot)).size>1,automatic_merge:false});
 assert.equal(hash(graph),before);
 return {rows,groups,summary:{records:seen.size,identity_review_rows:rows.length,groups:groups.length,cross_lot_groups:groups.filter(g=>g.cross_lot).length,automatic_merges:0}};
}
export function emptyRecordRegistry(){return {schema:"atlantis-record-decisions-v1",scope:"AUDIT_ONLY",entries:[]};}
function packetDigest(p){const {packet_digest,...body}=p;assert.equal(packet_digest,hash(body));assert.equal(p.decision,null);return packet_digest;}
export function validateRecordRegistry(reg){
 assert.equal(reg.schema,"atlantis-record-decisions-v1");assert.equal(reg.scope,"AUDIT_ONLY");assert.ok(Array.isArray(reg.entries));
 const latest=new Map();let previous=null;
 for(const [i,e] of reg.entries.entries()){
  const {digest,...body}=e;assert.equal(digest,hash(body));assert.equal(body.sequence,i+1);assert.equal(body.previous,previous);
  assert.equal(body.packet_digest,packetDigest(body.packet));assert.equal(body.source_id,body.packet.source_id);assert.equal(body.lot,body.packet.lot);
  assert.ok(Number.isInteger(body.lot)&&body.lot>=1&&body.lot<=15);
  assert.ok(["ACCEPT_CANDIDATE_FOR_REVIEW","REJECT_CANDIDATE","HOLD"].includes(body.decision)&&valid(body.reviewer)&&valid(body.reason)&&Array.isArray(body.evidence)&&body.evidence.length&&body.evidence.every(valid));
  assert.equal(body.supersedes,latest.get(body.packet_digest)?.digest??null);
  latest.set(body.packet_digest,e);previous=digest;
 }
 return latest;
}
export function appendRecordDecision(reg,packet,d){
 const latest=validateRecordRegistry(reg),key=packetDigest(packet),prior=latest.get(key)?.digest??null;
 assert.equal(d.packet_digest,key);assert.equal(d.supersedes??null,prior);
 const body={sequence:reg.entries.length+1,previous:reg.entries.at(-1)?.digest??null,packet_digest:key,packet:structuredClone(packet),lot:packet.lot,source_id:packet.source_id,decision:d.decision,reviewer:d.reviewer,reason:d.reason,evidence:structuredClone(d.evidence),supersedes:prior};
 const result={...structuredClone(reg),entries:[...structuredClone(reg.entries),{...body,digest:hash(body)}]};validateRecordRegistry(result);return result;
}
export function recordDecisionCoverage(reg,packets){
 const current=validateRecordRegistry(reg),seen=new Set(),rows=packets.rows.map(p=>{const key=packetDigest(p);assert.ok(!seen.has(key));seen.add(key);return {source_id:p.source_id,packet_digest:key,decision:current.get(key)?.decision??null,decision_digest:current.get(key)?.digest??null};});
 return {rows,summary:{records:rows.length,registry_entries:reg.entries.length,exact_decisions:rows.filter(r=>r.decision!==null).length,automatic_approvals:0,production_promotion:false}};
}
// Plans only. Future lots stay locked until every previous receipt validates.
export function catalogPlan({closedPrefix=0,evidence=[]}={}){
 assert.ok(Number.isInteger(closedPrefix)&&closedPrefix>=0&&closedPrefix<=15);
 const map=new Map(evidence.map(e=>[e.lot,e]));assert.equal(map.size,evidence.length);
 assert.ok(evidence.every(e=>Number.isInteger(e.lot)&&e.lot>closedPrefix&&e.lot<=15));
 const rows=[];let unlocked=true,blocked=null;
 for(let lot=1;lot<=15;lot++){
  const start=(lot-1)*500+1,end=Math.min(lot*500,7412);
  let status,gate=null;
  if(lot<=closedPrefix)status="ARCHIVED_PREFIX_DECLARED_NOT_RECERTIFIED";
  else if(!unlocked)status="LOCKED_PREVIOUS_LOT";
  else{
   gate=handoff({lot,closure:map.get(lot)?.closure,receipt:map.get(lot)?.receipt});
   if(gate.status==="BLOCKED"){status="REVIEW_REQUIRED";unlocked=false;blocked=lot;}
   else status="RECEIPT_VALIDATED_PREPARATION_ONLY";
  }
  rows.push({lot,start,end,records:end-start+1,status,gate});
 }
 assert.equal(rows.reduce((n,r)=>n+r.records,0),7412);
 return {rows,summary:{lots:15,records:7412,declared_prefix:closedPrefix,blocked_lot:blocked,locked_lots:rows.filter(r=>r.status==="LOCKED_PREVIOUS_LOT").length,extraction_performed:false,production_promotion:false}};
}
export function testGuardedCatalog(packet){
 const empty=emptyRecordRegistry(),d={packet_digest:packet.packet_digest,decision:"HOLD",reviewer:"synthetic fixture",reason:"synthetic test only",evidence:["fixture"]};
 const one=appendRecordDecision(empty,packet,d);assert.equal(empty.entries.length,0);assert.equal(recordDecisionCoverage(one,{rows:[packet]}).summary.exact_decisions,1);
 assert.throws(()=>appendRecordDecision(one,packet,d));
 assert.throws(()=>appendRecordDecision(empty,packet,{...d,evidence:[]}));
 const two=appendRecordDecision(one,packet,{...d,decision:"REJECT_CANDIDATE",supersedes:one.entries[0].digest});
 assert.equal(recordDecisionCoverage(two,{rows:[packet]}).rows[0].decision,"REJECT_CANDIDATE");
 assert.throws(()=>validateRecordRegistry({...two,entries:[{...two.entries[0],reason:"tampered"},two.entries[1]]}));
 const plan=catalogPlan({closedPrefix:2});assert.equal(plan.summary.blocked_lot,3);assert.equal(plan.summary.locked_lots,12);assert.equal(plan.rows.at(-1).records,412);
 const g={nodes:[{id:"a",category:"generi_forme"},{id:"b",category:"generi_forme"}],links:[{id:"1",source:"a",target:"b",relation:"genere_contiene_sottogenere"},{id:"2",source:"b",target:"a",relation:"genere_contiene_sottogenere"}]};
 assert.equal(semanticAudit(g).summary.cycle_blocked,2);
 return true;
}
