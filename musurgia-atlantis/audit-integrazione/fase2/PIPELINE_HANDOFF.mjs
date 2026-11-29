// V18: closure-bound handoff plan, never performs extraction or production writes.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const str=x=>typeof x==="string"&&x.trim().length>0;
const checkIds=["PACKET_SCHEMA","PRIOR_TECHNICAL_AND_SOURCE_GATES","SOURCE_ACCOUNTING","FINAL_GRAPH_INTEGRITY","INDIVIDUAL_ATTESTATION","RAW_DOCUMENTARY_PRESERVATION","PERSISTENT_BINDINGS","FINAL_RUNTIME_VISUAL_WITNESS","FINAL_CUMULATIVE_REGRESSION","EDITORIAL_AUTHORIZATION"];
export function handoff({lot,closure,receipt=null}){
 assert.ok(Number.isInteger(lot)&&lot>=1&&lot<=15);
 const expected=Math.min(500,7412-(lot-1)*500),blockers=[];
 const ok=closure?.schema==="atlantis-closure-validation-v1"&&closure.lot===lot&&closure.records===expected&&closure.status==="EVIDENCE_VALIDATED_CLOSURE_REVIEW_REQUIRED"&&closure.ready_for_editorial_closure_review===true&&closure.automatic_promotion===false&&closure.next_lot_allowed===false&&Array.isArray(closure.checks)&&closure.checks.length===checkIds.length&&checkIds.every(id=>closure.checks.filter(c=>c.id===id&&c.pass===true).length===1)&&Array.isArray(closure.blockers)&&closure.blockers.length===0&&/^[a-f0-9]{40}$/.test(closure.graph_commit||"")&&/^[a-f0-9]{64}$/.test(closure.graph_digest||"")&&/^[a-f0-9]{64}$/.test(closure.packet_digest||"");
 if(!ok)blockers.push("VALIDATED_CLOSURE_REQUIRED");
 const authorized=ok&&receipt?.schema==="atlantis-editorial-handoff-v1"&&receipt.lot===lot&&receipt.decision==="ACCEPT_CLOSURE_AND_PREPARE_NEXT"&&receipt.closure_digest===hash(closure)&&receipt.graph_commit===closure.graph_commit&&receipt.graph_digest===closure.graph_digest&&receipt.packet_digest===closure.packet_digest&&str(receipt.reviewer)&&str(receipt.reason)&&Array.isArray(receipt.evidence)&&receipt.evidence.length>0&&receipt.evidence.every(str);
 if(!authorized)blockers.push("EXPLICIT_EDITORIAL_HANDOFF_REQUIRED");
 const ready=blockers.length===0,next=lot+1,range=ready&&lot<15?{lot:next,start:(next-1)*500+1,end:Math.min(next*500,7412),records:Math.min(500,7412-(next-1)*500)}:null;
 return {schema:"atlantis-handoff-plan-v1",lot,status:!ready?"BLOCKED":lot===15?"CATALOG_COMPLETE":"PREPARE_ONLY",blockers,closure_digest:closure?hash(closure):null,next_range:range,preparation_allowed:!!range,extraction_performed:false,automatic_promotion:false,limitation:"Receipt format and binding checked; reviewer authenticity requires editorial process. No execution."};
}
export function testHandoff(){
 for(const lot of [3,14,15]){
  const closure={schema:"atlantis-closure-validation-v1",lot,records:lot===15?412:500,status:"EVIDENCE_VALIDATED_CLOSURE_REVIEW_REQUIRED",ready_for_editorial_closure_review:true,automatic_promotion:false,next_lot_allowed:false,checks:checkIds.map(id=>({id,pass:true})),blockers:[],graph_commit:"a".repeat(40),graph_digest:"b".repeat(64),packet_digest:"c".repeat(64)};
  const receipt={schema:"atlantis-editorial-handoff-v1",lot,decision:"ACCEPT_CLOSURE_AND_PREPARE_NEXT",closure_digest:hash(closure),graph_commit:closure.graph_commit,graph_digest:closure.graph_digest,packet_digest:closure.packet_digest,reviewer:"synthetic",reason:"fixture",evidence:["fixture"]};
  const good=handoff({lot,closure,receipt});assert.equal(good.status,lot===15?"CATALOG_COMPLETE":"PREPARE_ONLY");assert.equal(good.extraction_performed,false);if(lot===14)assert.equal(good.next_range.records,412);
  for(const bad of [{lot,closure},{lot,closure,receipt:{...receipt,closure_digest:"wrong"}},{lot,closure:{...closure,checks:closure.checks.slice(1)},receipt},{lot,closure:{...closure,records:499},receipt}])assert.equal(handoff(bad).status,"BLOCKED");
 }
 return true;
}
