// V16/V17: exact candidate worklists and append-only decision history.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const str=x=>typeof x==="string"&&x.trim().length>0;
const hex=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const decisions=["APPROVE_PREVIEW","REJECT","HOLD"];
const signature=p=>[p.dimension,p.facet,p.target,p.relation,p.evidence_field];
const contextual=p=>hash([...signature(p),p.evidence]);
const exact=(p,set)=>hash([set.lot,set.base_graph_digest,hash(set.proposals),hash(p)]);
export function emptyRegistry(){return {schema:"atlantis-decision-registry-v1",scope:"AUDIT_ONLY",entries:[]};}
export function validateRegistry(reg){
 assert.equal(reg.schema,"atlantis-decision-registry-v1");assert.equal(reg.scope,"AUDIT_ONLY");assert.ok(Array.isArray(reg.entries));
 let previous=null;const current=new Map(),byDigest=new Map();
 for(const entry of reg.entries){
  const {entry_digest,...body}=entry;assert.equal(entry_digest,hash(body));assert.equal(body.previous,previous);assert.equal(body.sequence,byDigest.size+1);
  assert.ok(!byDigest.has(entry_digest));assert.ok(Number.isInteger(body.lot)&&body.lot>=1&&body.lot<=15);
  assert.ok(hex(body.graph_digest)&&hex(body.proposal_set_digest)&&hex(body.proposal_digest));assert.equal(body.proposal_digest,hash(body.proposal));
  const p=body.proposal;assert.equal(p.active,false);assert.equal(p.status,"REVIEW_REQUIRED");assert.equal(p.relation,"appartiene_al_genere_o_forma");assert.ok([p.id,p.source,p.target,p.source_id,p.facet,p.dimension,p.evidence_field].every(str));
  assert.equal(body.key,hash([body.lot,body.graph_digest,body.proposal_set_digest,body.proposal_digest]));
  assert.ok(decisions.includes(body.decision)&&str(body.reviewer)&&str(body.reason)&&Array.isArray(body.evidence)&&body.evidence.length>0&&body.evidence.every(str));
  assert.equal(body.supersedes,current.get(body.key)?.entry_digest??null);assert.equal(body.scope,"ISOLATED_PREVIEW_ONLY");
  previous=entry_digest;byDigest.set(entry_digest,entry);current.set(body.key,entry);
 }
 return current;
}
export function appendDecision(reg,set,d){
 const current=validateRegistry(reg);assert.equal(set.status,"CANDIDATES_NOT_ACTIVE");
 assert.ok(Number.isInteger(set.lot)&&set.lot>=1&&set.lot<=15&&hex(set.base_graph_digest));
 const matches=set.proposals.filter(p=>p.id===d.id);assert.equal(matches.length,1);const proposal=matches[0];
 assert.equal(d.proposal_digest,hash(proposal));assert.equal(d.base_graph_digest,set.base_graph_digest);assert.equal(d.proposals_digest,hash(set.proposals));
 const key=exact(proposal,set),prior=current.get(key)?.entry_digest??null;
 assert.equal(d.supersedes??null,prior,"Explicit supersession required");
 const body={sequence:reg.entries.length+1,previous:reg.entries.at(-1)?.entry_digest??null,key,lot:set.lot,graph_digest:set.base_graph_digest,proposal_set_digest:hash(set.proposals),proposal_digest:hash(proposal),proposal:structuredClone(proposal),decision:d.decision,reviewer:d.reviewer,reason:d.reason,evidence:structuredClone(d.evidence),supersedes:prior,scope:"ISOLATED_PREVIEW_ONLY"};
 const out={...structuredClone(reg),entries:[...structuredClone(reg.entries),{...body,entry_digest:hash(body)}]};validateRegistry(out);return out;
}
export function compileReview(set,reg){
 const current=validateRegistry(reg);
 return {schema:"atlantis-overlay-review-v1",lot:set.lot,scope:"ISOLATED_PREVIEW_ONLY",base_graph_digest:set.base_graph_digest,proposals_digest:hash(set.proposals),rows:set.proposals.flatMap(p=>{const e=current.get(exact(p,set));return e?[{id:p.id,proposal_digest:hash(p),decision:e.decision,reviewer:e.reviewer,reason:e.reason,evidence:e.evidence}]:[];})};
}
export function familyWorklist(runs,reg){
 const current=validateRegistry(reg),families=new Map(),seen=new Set(),precedents=new Map();
 for(const e of current.values()){const k=contextual(e.proposal);if(!precedents.has(k))precedents.set(k,[]);precedents.get(k).push(e);}
 const add=(key,item)=>{const k=JSON.stringify(key);if(!families.has(k))families.set(k,{id:hash(key),signature:key,members:[]});families.get(k).members.push(item);};
 let expected=0,proposalCount=0,exactCount=0,precedentCount=0;
 for(const run of runs){
  const set=run.overlay;assert.equal(set.lot,run.lot);const rows=new Map(run.screen.rows.map(x=>[x.source_id,x]));assert.equal(rows.size,run.screen.rows.length);
  const priority=new Map(run.reviewQueue.map(x=>[x.source_id,x.priority]));
  const proposals=new Map();for(const p of set.proposals){const k=JSON.stringify([p.source_id,p.facet,p.target,p.dimension]);assert.ok(!proposals.has(k));proposals.set(k,p);}
  const existing=new Map();for(const e of set.existing){const k=JSON.stringify([e.source_id,e.facet,e.target,e.dimension]);assert.ok(!existing.has(k));existing.set(k,e);}
  for(const row of rows.values())for(const f of row.facets){
   expected++;assert.equal(f.active,false);assert.equal(row.disposition,"IDENTITY_CANDIDATE");
   const k=JSON.stringify([row.source_id,f.key,f.target,f.dimension]),memberKey=JSON.stringify([run.lot,k]);assert.ok(!seen.has(memberKey));seen.add(memberKey);
   const p=proposals.get(k),e=existing.get(k);assert.ok(!(p&&e));let status=p?"PROPOSAL":e?"EXISTING_EDGE":!f.target?"ENDPOINT_UNRESOLVED":"BINDING_OR_DUPLICATE_REVIEW";
   const exactDecision=p?current.get(exact(p,set)):null;
   const hints=p?(precedents.get(contextual(p))||[]).filter(x=>x.key!==exact(p,set)).map(x=>({entry_digest:x.entry_digest,lot:x.lot,source_id:x.proposal.source_id,decision:x.decision})):[];if(p){proposalCount++;if(exactDecision)exactCount++;if(hints.length)precedentCount++;}
   add([f.dimension,f.key,f.target,f.evidence_field,status],{lot:run.lot,source_id:row.source_id,position:row.position,priority:priority.get(row.source_id)??3,facet:f,flags:row.flags,rawMatches:row.rawMatches,graphMatches:row.graphMatches,proposal_id:p?.id??null,proposal_digest:p?hash(p):null,existing_edge:e?.existing_edge??null,exact_decision:exactDecision?.entry_digest??null,precedents_advisory_only:hints,automatic_approval:false});
  }
 }
 const list=[...families.values()].map(f=>({...f,records:new Set(f.members.map(m=>m.source_id)).size,priority:Math.min(...f.members.map(m=>m.priority)),automatic_approval:false})).sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id));
 assert.equal(list.reduce((n,f)=>n+f.members.length,0),expected);assert.equal(proposalCount,runs.reduce((n,r)=>n+r.overlay.proposals.length,0));
 return {schema:"atlantis-taxonomy-worklist-v1",families:list,summary:{facets:expected,families:list.length,proposals:proposalCount,exact_decisions:exactCount,advisory_precedent_matches:precedentCount,registry_entries:reg.entries.length,automatic_approvals:0,production_promotion:false}};
}
export function testReviewHistory(){
 const p={id:"p",source:"w",target:"t",relation:"appartiene_al_genere_o_forma",source_id:"s",facet:"lied",dimension:"forma",evidence_field:"title",evidence:"Lied",status:"REVIEW_REQUIRED",active:false};
 const set={lot:2,status:"CANDIDATES_NOT_ACTIVE",base_graph_digest:"a".repeat(64),proposals:[p]};
 const d={id:p.id,proposal_digest:hash(p),base_graph_digest:set.base_graph_digest,proposals_digest:hash(set.proposals),decision:"HOLD",reviewer:"fixture",reason:"synthetic",evidence:["synthetic"]};
 const empty=emptyRegistry(),one=appendDecision(empty,set,d);assert.equal(empty.entries.length,0);assert.equal(compileReview(set,one).rows.length,1);
 assert.throws(()=>appendDecision(one,set,d));assert.throws(()=>appendDecision(empty,set,{...d,evidence:[]}));assert.throws(()=>appendDecision(empty,set,{...d,proposal_digest:"bad"}));
 const two=appendDecision(one,set,{...d,decision:"REJECT",supersedes:one.entries[0].entry_digest});assert.equal(compileReview(set,two).rows[0].decision,"REJECT");assert.equal(two.entries.length,2);
 assert.throws(()=>validateRegistry({...two,entries:[{...two.entries[0],decision:"APPROVE_PREVIEW"},two.entries[1]]}));
 assert.equal(compileReview({...set,base_graph_digest:"b".repeat(64)},two).rows.length,0);
 const next={...p,id:"p2",source:"w2",source_id:"s2"},set2={...set,lot:3,proposals:[next]};
 const run={lot:3,overlay:{...set2,existing:[]},reviewQueue:[],screen:{rows:[{source_id:"s2",position:1001,disposition:"IDENTITY_CANDIDATE",facets:[{key:"lied",target:"t",dimension:"forma",evidence_field:"title",evidence:"Lied",active:false}],flags:[],rawMatches:{},graphMatches:[]}]}};
 const work=familyWorklist([run],two);assert.equal(work.summary.advisory_precedent_matches,1);assert.equal(work.summary.exact_decisions,0);assert.equal(work.summary.automatic_approvals,0);assert.equal(compileReview(set2,two).rows.length,0);
 return true;
}
