// V34–V38: editorial workbench. All outputs remain audit-only.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {performance} from "node:perf_hooks";
import {validateRegistry} from "./PIPELINE_DECISION_HISTORY.mjs";
import {validateRecordRegistry,appendRecordDecision,recordDecisionCoverage,emptyRecordRegistry} from "./PIPELINE_GUARDED_CATALOG.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const put=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
function packetsIndex(packets){
 const index=new Map(),sources=new Set();
 for(const p of packets.rows){const {packet_digest,...body}=p;assert.equal(hash(body),packet_digest);assert.ok(!index.has(packet_digest)&&!sources.has(p.source_id));assert.equal(p.decision,null);index.set(packet_digest,p);sources.add(p.source_id);}
 return index;
}
export function composerDossiers(packets){
 const index=packetsIndex(packets),groups=new Map();
 for(const p of index.values()){
  // Do not merge authors merely because labels normalize alike. Scope by original label and candidate set.
  const ids=[...new Set(p.identity.authority_candidates||[])].sort(),label=p.raw.compositore??"";
  const key=JSON.stringify([label,ids]);put(groups,key,p);
 }
 const rows=[...groups].map(([key,items])=>{
  const [label,authority_candidates]=JSON.parse(key);
  const priority=[1,2,3].map(n=>items.filter(p=>p.priority===n).length);
  return {id:hash(key),label,authority_candidates,status:"DOCUMENTARY_GROUP_NOT_AUTHORITY",records:items.length,priority,holds:items.filter(p=>p.disposition==="HOLD").length,facets:items.reduce((n,p)=>n+p.facets.length,0),proposals:items.reduce((n,p)=>n+p.proposals.length,0),members:items.map(p=>({source_id:p.source_id,position:p.position,title:p.raw.brano_originale,packet_digest:p.packet_digest,priority:p.priority,disposition:p.disposition}))};
 }).sort((a,b)=>b.priority[0]-a.priority[0]||a.label.localeCompare(b.label)||a.id.localeCompare(b.id));
 assert.equal(rows.reduce((n,r)=>n+r.records,0),index.size);
 return {rows,summary:{records:index.size,dossiers:rows.length,facets:rows.reduce((n,r)=>n+r.facets,0),proposals:rows.reduce((n,r)=>n+r.proposals,0),automatic_merges:0}};
}
export function taxonomyPrecedents(packets,registry){
 const index=packetsIndex(packets),current=validateRegistry(registry),byScope=new Map();
 const scope=p=>JSON.stringify([p.dimension,p.facet,p.target,p.relation,p.evidence_field]);
 for(const e of current.values())put(byScope,scope(e.proposal),e);
 const rows=[];
 for(const p of index.values())for(const item of p.proposals){
  const proposal=item.proposal;assert.equal(hash(proposal),item.proposal_digest);
  const precedents=(byScope.get(scope(proposal))||[]).map(e=>({entry_digest:e.entry_digest,lot:e.lot,source_id:e.proposal.source_id,decision:e.decision,same_evidence:hash(e.proposal.evidence)===hash(proposal.evidence),same_proposal:e.proposal_digest===item.proposal_digest,same_graph:e.graph_digest===p.graph_digest}));
  rows.push({source_id:p.source_id,packet_digest:p.packet_digest,proposal_digest:item.proposal_digest,precedents,automatic_approval:false});
 }
 return {rows,summary:{proposals:rows.length,with_precedents:rows.filter(r=>r.precedents.length).length,automatic_approvals:0}};
}
export function exceptionQueue(packets){
 const index=packetsIndex(packets),rows=[];
 for(const p of index.values()){
  const reasons=[];
  if(p.disposition==="HOLD")reasons.push("ARCHIVED_HOLD");
  if(p.disposition==="REUSE_CANDIDATE")reasons.push("REUSE_REQUIRES_EVIDENCE");
  if(p.disposition==="HOLDOUT_EXCLUDED")reasons.push("EXCLUDED");
  if(p.disposition==="REVIEW_PENDING")reasons.push("PENDING_IDENTITY");
  if((p.identity.authority_candidates||[]).length!==1)reasons.push("AUTHOR_UNRESOLVED_OR_AMBIGUOUS");
  if((p.identity.work_title_candidates||[]).length)reasons.push("TITLE_COLLISION_REVIEW");
  if(p.facets.some(f=>!f.facet.target))reasons.push("UNRESOLVED_TAXONOMY");
  if(p.structure.text_signals.some(s=>s.includes("VERSION")))reasons.push("VERSION_OR_ARRANGEMENT");
  if(p.priority===1)reasons.push("HIGH_PRIORITY");
  if(reasons.length)rows.push({source_id:p.source_id,packet_digest:p.packet_digest,priority:p.priority,disposition:p.disposition,reasons,status:"OPEN",decision:null});
 }
 return {rows,summary:{records:index.size,exceptions:rows.length,holds:rows.filter(r=>r.reasons.includes("ARCHIVED_HOLD")).length,automatic_resolutions:0}};
}
export function exportExchange(packets,registry){
 const index=packetsIndex(packets),current=validateRecordRegistry(registry);
 const body={schema:"atlantis-review-exchange-v1",scope:"AUDIT_ONLY",registry_digest:hash(registry),packet_set_digest:hash([...index.keys()]),rows:[...index.values()].map(p=>({source_id:p.source_id,packet_digest:p.packet_digest,supersedes:current.get(p.packet_digest)?.digest??null,decision:null,reviewer:null,reason:null,evidence:[]}))};
 return {...body,exchange_digest:hash(body)};
}
export function importExchange(packets,registry,template,completed){
 const expected=exportExchange(packets,registry);assert.deepEqual(template,expected);
 assert.equal(completed.exchange_digest,template.exchange_digest);
 assert.deepEqual(Object.keys(completed).sort(),Object.keys(template).sort());
 for(const k of ["schema","scope","registry_digest","packet_set_digest"])assert.equal(completed[k],template[k]);
 assert.equal(completed.rows.length,template.rows.length);
 const index=packetsIndex(packets);let next=structuredClone(registry),imported=0;
 for(const [i,d] of completed.rows.entries()){
  const base=template.rows[i];assert.deepEqual(Object.keys(d).sort(),Object.keys(base).sort());
  for(const k of ["source_id","packet_digest","supersedes"])assert.equal(d[k],base[k]);
  if(d.decision===null){assert.deepEqual(d,base);continue;}
  next=appendRecordDecision(next,index.get(d.packet_digest),d);imported++;
 }
 validateRecordRegistry(next);
 return {registry:next,summary:{records:index.size,imported,automatic_approvals:0,production_promotion:false}};
}
export function testExchange(packets){
 const registry=emptyRecordRegistry(),template=exportExchange(packets,registry);
 assert.equal(importExchange(packets,registry,template,template).summary.imported,0);
 const completed=structuredClone(template);Object.assign(completed.rows[0],{decision:"HOLD",reviewer:"SYNTHETIC_TEST",reason:"fixture only",evidence:["fixture only"]});
 const one=importExchange(packets,registry,template,completed);
 assert.equal(one.summary.imported,1);assert.equal(recordDecisionCoverage(one.registry,packets).summary.exact_decisions,1);
 assert.throws(()=>importExchange(packets,one.registry,template,completed));
 const bad=structuredClone(completed);bad.rows[0].source_id="wrong";assert.throws(()=>importExchange(packets,registry,template,bad));
 const noEvidence=structuredClone(completed);noEvidence.rows[0].evidence=[];assert.throws(()=>importExchange(packets,registry,template,noEvidence));
 const tampered=structuredClone(template);tampered.rows.reverse();assert.throws(()=>importExchange(packets,registry,tampered,completed));
 assert.equal(registry.entries.length,0);return true;
}
export function benchmarkWorkbench(packets,recordRegistry,taxRegistry){
 const jobs={dossiers:()=>composerDossiers(packets),precedents:()=>taxonomyPrecedents(packets,taxRegistry),exceptions:()=>exceptionQueue(packets),exchange:()=>exportExchange(packets,recordRegistry)};
 const rows=[];
 for(const [name,fn] of Object.entries(jobs)){const t=performance.now(),first=fn(),ms=performance.now()-t,t2=performance.now(),second=fn(),repeat_ms=performance.now()-t2;assert.equal(hash(first),hash(second));rows.push({name,ms,repeat_ms,bytes:Buffer.byteLength(JSON.stringify(first)),deterministic:true});}
 return {rows,summary:{stages:rows.length,records:packets.rows.length,deterministic:rows.every(r=>r.deterministic),elapsed_ms:rows.reduce((n,r)=>n+r.ms,0),production_promotion:false}};
}
