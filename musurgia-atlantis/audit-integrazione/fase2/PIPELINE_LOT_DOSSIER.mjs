// Consolidated lot dossier. Technical success never silently closes a lot.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,appendFileSync,mkdirSync,existsSync} from "node:fs";
import {resolve,basename,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const present=x=>typeof x==="string"&&x.trim().length>0;
export function lotDossier({manifest,gate,summary,rules,overlay,sourceExceptions,review,ledger,commit,run}){
 const checks=[],queue=new Map(),known=new Set((ledger?.rows||[]).map(x=>x.source_id));
 const add=(id,type,details)=>{if(!id||!known.has(id))return;if(!queue.has(id))queue.set(id,[]);queue.get(id).push({type,details});};
 const check=(id,pass,detail)=>checks.push({id,pass:!!pass,detail});
 const n=manifest.records;
 check("RAW_ACCOUNTING",summary?.records===n&&known.size===n,"Pinned source bindings and ledger cover all expected rows");
 check("TECHNICAL_REGRESSION",gate?.technical_pass===true&&gate?.gates?.length>0&&gate.gates.every(g=>g.pass===true),"Cumulative structure, isolated preview and automated browser tests");
 check("SOURCE_SCREENING",summary?.total_urls===manifest.urls&&summary?.checked_urls===manifest.urls&&summary?.checked_records===n,"Archived source screening, not historical identity proof");
 const screened=rules?.summary,proposed=overlay?.summary;
 check("RULE_AND_OVERLAY_SAFETY",screened?.records===n&&proposed?.records===n&&screened?.auto_merges===0&&screened?.auto_activations===0&&proposed?.activated_edges===0&&proposed?.merged_identities===0,"No automatic identity or relation activation");
 for(const x of sourceExceptions||[])add(x.source_id||("flaminio:excel:"+String(x.id||"").split(":").pop()),x.type,x.note||x.status||x);
 for(const x of rules?.reviews||[])add(x.source_id,"RULE_FLAGS",x.flags);
 for(const x of overlay?.review||[])add(x.source_id,"OVERLAY_REVIEW",{reason:x.reason,facet:x.facet,flags:x.flags,candidates:x.candidates});
 for(const x of overlay?.proposals||[])add(x.source_id,"PROPOSED_EDGE",{id:x.id,facet:x.facet,target:x.target,dimension:x.dimension});
 for(const x of ledger?.rows||[])if(x.disposition==="HOLD")add(x.source_id,"PRESERVED_HOLD",x.decision);
 const decisions=review?.rows||[],decisionIds=new Set(decisions.map(x=>x.id)),proposals=overlay?.proposals||[];
 const reviewMatches=review?.schema==="atlantis-overlay-review-v1"&&review?.base_graph_digest===overlay?.base_graph_digest&&review?.proposals_digest===hash(proposals)&&decisionIds.size===decisions.length&&decisions.every(x=>proposals.some(p=>p.id===x.id&&hash(p)===x.proposal_digest)&&["APPROVE_PREVIEW","REJECT","HOLD"].includes(x.decision)&&present(x.reason)&&present(x.reviewer)&&Array.isArray(x.evidence)&&x.evidence.length>0&&x.evidence.every(present));
 check("OVERLAY_DECISION_COVERAGE",!!overlay&&reviewMatches&&proposals.every(p=>decisionIds.has(p.id)),"Every proposal has an explicit, hash-bound reviewed disposition");
 // Current reports are deliberately not proof of the following human/persistent gates.
 check("HISTORICAL_RECORD_ACCEPTANCE",false,"Requires final attested identities or justified HOLD for every record; candidate ledger is insufficient");
 check("PERSISTENT_GRAPH_BINDING",false,"Requires reviewed graph and source mappings committed to the designated persistent database");
 check("MANUAL_VISUAL_ACCEPTANCE",false,"Requires human inspection of final cumulative graph; headless smoke is not equivalent");
 check("EDITORIAL_CLOSURE_AUTHORIZATION",false,"Requires explicit editorial decision on the final reviewed commit");
 const blockers=checks.filter(x=>!x.pass).map(x=>x.id),reviewQueue=[...queue].sort(([a],[b])=>Number(a.split(":").pop())-Number(b.split(":").pop())).map(([source_id,items])=>({source_id,items}));
 return {schema:"atlantis-lot-dossier-v1",lot:manifest.lot,commit,run,records:n,status:"OPEN",technical_pass:checks.find(x=>x.id==="TECHNICAL_REGRESSION").pass,ready_for_closure:false,automatic_promotion:false,next_lot_allowed:false,checks,blockers,metrics:{source_urls_checked:summary?.checked_urls??null,source_urls_pending:summary?.pending_urls??null,source_records_checked:summary?.checked_records??null,proposals:proposed?.new_proposals??null,unreviewed_proposals:proposals.filter(p=>!decisionIds.has(p.id)).length,review_queue_distinct_records:reviewQueue.length,review_queue_items:reviewQueue.reduce((a,r)=>a+r.items.length,0)},reviewQueue};
}
function selftest(){
 const m={lot:0,records:1,urls:1},ledger={rows:[{source_id:"s:1",disposition:"HOLD"}]},summary={records:1,total_urls:1,checked_urls:1,checked_records:1},gate={technical_pass:true,gates:[{pass:true}]};
 const r=lotDossier({manifest:m,ledger,summary,gate});assert.equal(r.status,"OPEN");assert.equal(r.next_lot_allowed,false);assert.equal(r.technical_pass,true);assert.ok(r.blockers.includes("HISTORICAL_RECORD_ACCEPTANCE"));assert.equal(r.metrics.review_queue_distinct_records,1);
 const f=lotDossier({manifest:m,ledger,summary});assert.equal(f.technical_pass,false);assert.ok(f.blockers.includes("TECHNICAL_REGRESSION"));
 const dup=lotDossier({manifest:m,ledger,summary,gate,sourceExceptions:[{source_id:"s:1",type:"SCOPE"},{source_id:"s:1",type:"SCOPE2"}]});assert.equal(dup.metrics.review_queue_distinct_records,1);assert.equal(dup.metrics.review_queue_items,3);
}
const read=p=>existsSync(p)?JSON.parse(readFileSync(p,"utf8")):null;
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 selftest();
 const here=dirname(fileURLToPath(import.meta.url)),name=process.argv[2]||"PIPELINE_LOT03_MANIFEST.json";assert.equal(basename(name),name);
 const manifest=read(resolve(here,name));assert.ok(manifest);
 const ledgerPath=manifest.ledger.file;assert.equal(basename(ledgerPath),ledgerPath);
 const bytes=readFileSync(resolve(here,ledgerPath));assert.equal(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),manifest.ledger.sha);
 const dossier=lotDossier({manifest,ledger:JSON.parse(bytes),gate:read("audit-output/gate.json"),summary:read("audit-output/summary.json"),sourceExceptions:read("audit-output/exceptions.json"),rules:read("flaminio-rules-v2-report.json"),overlay:read("flaminio-overlay-v3-report.json"),review:read("flaminio-review-v6-template-report.json"),commit:process.env.GITHUB_SHA||null,run:process.env.GITHUB_RUN_ID||null});
 mkdirSync("audit-output",{recursive:true});writeFileSync("audit-output/lot-dossier.json",JSON.stringify(dossier,null,2)+"\n");
 const {reviewQueue,...compact}=dossier;
 console.log("LOT_DOSSIER "+JSON.stringify(compact));
 const md=["## Atlantis — Lot "+dossier.lot+" — OPEN","", "Technical checks: "+(dossier.technical_pass?"PASS":"BLOCKED"),"","| Gate | Result |","|---|---|",...dossier.checks.map(g=>"| "+g.id+" | "+(g.pass?"PASS":"OPEN/BLOCKED")+" |"),"",...Object.entries(dossier.metrics).map(([k,v])=>"- "+k+": "+(v??"unknown")),"","No automatic production promotion. Next lot remains blocked.",""];
 if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,md.join("\n"));
 writeFileSync("audit-output/lot-dossier.md",md.join("\n"));
}
