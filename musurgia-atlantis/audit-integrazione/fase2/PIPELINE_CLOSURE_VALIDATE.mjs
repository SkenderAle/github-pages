import {handoff,testHandoff} from "./PIPELINE_HANDOFF.mjs";
// Validate a reviewed closure packet against the exact final graph, not a staging smoke test.
// Produces a closure recommendation only. No file promotion or next-lot execution.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {execFileSync} from "node:child_process";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const str=x=>typeof x==="string"&&x.trim().length>0;
const evidence=x=>Array.isArray(x)&&x.length>0&&x.every(str);
const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
const reviewed=x=>x&&str(x.reviewer)&&str(x.reason)&&evidence(x.evidence);
export function validateClosure({lot,ledger,dossier,packet,graph,persistenceVerified=false}){
 const checks=[],check=(id,fn)=>{try{assert.ok(fn());checks.push({id,pass:true});}catch(e){checks.push({id,pass:false,detail:String(e.message)});}};
 const n=ledger.rows.length,expected=new Map(ledger.rows.map(r=>[r.source_id,r])),rows=packet?.records||[],byId=new Map(rows.map(r=>[r.source_id,r])),nodes=new Map((graph?.nodes||[]).map(n=>[n.id,n])),edges=new Map((graph?.links||[]).map(e=>[e.id,e])),digest=graph?hash(graph):null;
 check("PACKET_SCHEMA",()=>packet?.schema==="atlantis-closure-packet-v1"&&packet.lot===lot&&sha(packet.graph_commit)&&packet.graph_digest===digest&&digest!==null);
 check("PRIOR_TECHNICAL_AND_SOURCE_GATES",()=>dossier?.lot===lot&&dossier.records===n&&["RAW_ACCOUNTING","TECHNICAL_REGRESSION","SOURCE_SCREENING","RULE_AND_OVERLAY_SAFETY","OVERLAY_DECISION_COVERAGE"].every(id=>dossier.checks.some(c=>c.id===id&&c.pass===true)));
 check("SOURCE_ACCOUNTING",()=>expected.size===n&&rows.length===n&&byId.size===n&&[...expected.keys()].every(id=>byId.has(id)));
 check("FINAL_GRAPH_INTEGRITY",()=>graph&&nodes.size===graph.nodes.length&&edges.size===graph.links.length&&graph.links.every(e=>nodes.has(e.source)&&nodes.has(e.target)&&e.source!==e.target));
 check("INDIVIDUAL_ATTESTATION",()=>rows.length===n&&rows.every(r=>reviewed(r)&&["ATTESTED","HOLD"].includes(r.disposition)&&expected.has(r.source_id)&&(!["HOLD"].includes(expected.get(r.source_id).disposition)||r.disposition==="HOLD"||reviewed(r.hold_resolution))));
 check("RAW_DOCUMENTARY_PRESERVATION",()=>rows.length===n&&rows.every(r=>{const doc=nodes.get(r.documentary_id),original=expected.get(r.source_id)?.provenance;return doc?.category==="documentazione"&&doc.provenance?.some(p=>p.original_id===r.source_id&&hash(p.payload)===hash(original))&&r.url===original?.link_spiegazione;}));
 check("PERSISTENT_BINDINGS",()=>persistenceVerified&&rows.length===n&&rows.every(r=>{
  const doc=nodes.get(r.documentary_id);if(!doc)return false;
  if(r.disposition==="HOLD")return r.target===null&&Array.isArray(r.edge_ids)&&r.edge_ids.length===0&&!graph.links.some(e=>e.source===r.documentary_id&&nodes.get(e.target)?.category==="opere"||e.target===r.documentary_id&&nodes.get(e.source)?.category==="opere");
  const w=nodes.get(r.target);if(w?.category!=="opere"||w.visibility==="documentary"||w.status==="NOT_CERTIFIED"||/preview/i.test(w.id))return false;
  if(!Array.isArray(r.edge_ids)||!r.edge_ids.length||new Set(r.edge_ids).size!==r.edge_ids.length)return false;
  const es=r.edge_ids.map(id=>edges.get(id));return es.every(e=>e&&[e.source,e.target].includes(w.id)&&e.active!==false&&e.status!=="PROPOSED_NOT_ACTIVE"&&!/PENDING|PREVIEW|NOT_CERTIFIED/i.test(e.quality||""))&&es.some(e=>e.source===doc.id&&e.target===w.id||e.source===w.id&&e.target===doc.id)&&es.some(e=>e.target===w.id&&["compone","elabora_melodia_tradizionale","contribuisce_alla_composizione"].includes(e.relation)&&nodes.get(e.source)?.category==="persone")&&es.some(e=>e.source===w.id&&e.relation==="appartiene_al_genere_o_forma"&&nodes.get(e.target)?.category==="generi_forme");
 }));
 const v=packet?.visual,reg=packet?.regression,ed=packet?.editorial;
 check("FINAL_RUNTIME_VISUAL_WITNESS",()=>v?.graph_digest===digest&&v.graph_commit===packet.graph_commit&&v.automated_browser_pass===true&&v.manual_visual_pass===true&&reviewed(v)&&Array.isArray(v.visible_source_ids)&&new Set(v.visible_source_ids).size===n&&v.visible_source_ids.length===n&&v.visible_source_ids.every(id=>expected.has(id))&&Array.isArray(v.reachable_edge_ids)&&rows.every(r=>r.edge_ids.every(id=>v.reachable_edge_ids.includes(id))));
 check("FINAL_CUMULATIVE_REGRESSION",()=>reg?.graph_digest===digest&&reg.graph_commit===packet.graph_commit&&reg.pass===true&&reviewed(reg)&&reg.previous_records_preserved===true&&reg.previous_relations_preserved===true&&reg.previous_notes_sources_preserved===true);
 check("EDITORIAL_AUTHORIZATION",()=>ed?.decision==="REQUEST_CLOSURE"&&ed.graph_commit===packet.graph_commit&&ed.graph_digest===digest&&reviewed(ed));
 const ready=checks.every(c=>c.pass);
 return {schema:"atlantis-closure-validation-v1",lot,records:n,graph_commit:packet?.graph_commit??null,graph_digest:digest,packet_digest:packet?hash(packet):null,status:ready?"EVIDENCE_VALIDATED_CLOSURE_REVIEW_REQUIRED":"OPEN",ready_for_editorial_closure_review:ready,automatic_promotion:false,next_lot_allowed:false,checks,blockers:checks.filter(c=>!c.pass).map(c=>c.id),limitation:"Evidence format and graph consistency checked; human witness authenticity and musicological correctness require editorial review."};
}
function selftest(){
 const row={source_id:"s",disposition:"IDENTITY_CANDIDATE",provenance:{link_spiegazione:"https://example.org"}},ledger={rows:[row]},graph={nodes:[{id:"d",category:"documentazione",provenance:[{original_id:"s",payload:row.provenance}]},{id:"w",category:"opere"},{id:"a",category:"persone"},{id:"t",category:"generi_forme"}],links:[{id:"e1",source:"d",target:"w",relation:"documenta"},{id:"e2",source:"a",target:"w",relation:"compone"},{id:"e3",source:"w",target:"t",relation:"appartiene_al_genere_o_forma"}]},gd=hash(graph),gc="a".repeat(40),att={reviewer:"fixture",reason:"synthetic only",evidence:["fixture"]},dossier={lot:0,records:1,checks:["RAW_ACCOUNTING","TECHNICAL_REGRESSION","SOURCE_SCREENING","RULE_AND_OVERLAY_SAFETY","OVERLAY_DECISION_COVERAGE"].map(id=>({id,pass:true}))};
 const packet={schema:"atlantis-closure-packet-v1",lot:0,graph_commit:gc,graph_digest:gd,records:[{...att,source_id:"s",documentary_id:"d",url:row.provenance.link_spiegazione,target:"w",disposition:"ATTESTED",edge_ids:["e1","e2","e3"]}],visual:{...att,graph_commit:gc,graph_digest:gd,automated_browser_pass:true,manual_visual_pass:true,visible_source_ids:["s"],reachable_edge_ids:["e1","e2","e3"]},regression:{...att,graph_commit:gc,graph_digest:gd,pass:true,previous_records_preserved:true,previous_relations_preserved:true,previous_notes_sources_preserved:true},editorial:{...att,decision:"REQUEST_CLOSURE",graph_commit:gc,graph_digest:gd}};
 const args={lot:0,ledger,graph,dossier,packet,persistenceVerified:true};const r=validateClosure(args);assert.ok(r.ready_for_editorial_closure_review,JSON.stringify(r));assert.equal(r.next_lot_allowed,false);
 for(const bad of [{...args,packet:null},{...args,persistenceVerified:false},{...args,packet:{...packet,visual:{...packet.visual,manual_visual_pass:false}}},{...args,packet:{...packet,records:[]}},{...args,packet:{...packet,records:[{...packet.records[0],edge_ids:["e1","e2"]}]}}])assert.equal(validateClosure(bad).ready_for_editorial_closure_review,false);
 console.log("CLOSURE_SELFTEST PASS");
}
selftest();
const manifest=JSON.parse(readFileSync(process.argv[2],"utf8")),directory=process.argv[2].slice(0,process.argv[2].lastIndexOf("/")+1);
const b=readFileSync(directory+manifest.ledger.file);assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),manifest.ledger.sha);
const ledger=JSON.parse(b),dossier=JSON.parse(readFileSync("audit-output/lot-dossier.json","utf8")),packetPath=directory+"PIPELINE_CLOSURE_LOT"+String(manifest.lot).padStart(2,"0")+".json";
let packet=null,graph=null,persistenceVerified=false;
if(existsSync(packetPath)){
 packet=JSON.parse(readFileSync(packetPath,"utf8"));
 // Only read an explicitly named immutable repository object; never accept an arbitrary local file.
 if(sha(packet.graph_commit)&&typeof packet.graph_path==="string"&&/^musurgia-atlantis\/[A-Za-z0-9_./-]+\.json$/.test(packet.graph_path)&&!packet.graph_path.split("/").includes("..")){
  try{execFileSync("git",["merge-base","--is-ancestor",packet.graph_commit,"HEAD"]);graph=JSON.parse(execFileSync("git",["show",packet.graph_commit+":"+packet.graph_path],{encoding:"utf8",maxBuffer:64*1024*1024}));persistenceVerified=true;}catch{}
 }
}
const result=validateClosure({lot:manifest.lot,ledger,dossier,packet,graph,persistenceVerified});writeFileSync("audit-output/closure-validation.json",JSON.stringify(result,null,2)+"\n");console.log("CLOSURE_RESULT "+JSON.stringify(result));
assert.ok(testHandoff());
const receiptPath=directory+"PIPELINE_HANDOFF_LOT"+String(manifest.lot).padStart(2,"0")+".json";
const receipt=existsSync(receiptPath)?JSON.parse(readFileSync(receiptPath,"utf8")):null;
const next=handoff({lot:manifest.lot,closure:result,receipt});writeFileSync("audit-output/handoff-v18.json",JSON.stringify(next,null,2)+"\n");console.log("HANDOFF_V18 "+JSON.stringify(next));
