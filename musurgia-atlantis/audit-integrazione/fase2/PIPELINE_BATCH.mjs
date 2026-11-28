// V13: generic, pinned, offline batch orchestration. No lot closure or activation.
import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {basename,dirname,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {loadPinned,runPinnedManifest} from "./PIPELINE_RUN_LOT.mjs";
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const safeName=x=>typeof x==="string"&&/^[A-Za-z0-9_.-]+$/.test(x)&&x!=="."&&x!=="..";
export function validatePlan(plan){
 assert.equal(plan.schema,"atlantis-batch-plan-v1");
 assert.equal(plan.mode,"OFFLINE_AUDIT_ONLY");
 assert.ok(Array.isArray(plan.entries)&&plan.entries.length>0&&plan.entries.length<=15);
 let last=0;const names=new Set();
 for(const e of plan.entries){
  assert.ok(Number.isInteger(e.lot)&&e.lot>=1&&e.lot<=15&&e.lot>last);
  assert.ok(safeName(e.manifest?.file)&&/^[a-f0-9]{40}$/.test(e.manifest?.sha));
  assert.ok(!names.has(e.manifest.file));names.add(e.manifest.file);
  assert.ok(safeName(e.graph_key));last=e.lot;
 }
 return true;
}
// Group exact signals; every source and proposal remains individually addressable.
// Groups are triage aids, never authorization or proof of equivalence.
export function groupReview(runs){
 const map=new Map();
 for(const run of runs)for(const row of run.reviewQueue)for(const s of row.signals){
  const d=s.detail;
  let signature;
  if(s.kind==="EDGE_REVIEW")signature=[s.kind,d.dimension??null,d.facet??null,d.target??null];
  else if(s.kind==="OVERLAY_REVIEW")signature=[s.kind,d.reason??null,d.facet??null,d.dimension??null];
  else if(s.kind==="HISTORICAL_HOLD")signature=[s.kind,row.source_id];
  else signature=[s.kind,typeof d==="string"?d:row.source_id];
  const key=JSON.stringify(signature);
  if(!map.has(key))map.set(key,{id:digest(signature),signature,priority:row.priority,members:[]});
  const g=map.get(key);g.priority=Math.min(g.priority,row.priority);
  g.members.push({lot:run.lot,source_id:row.source_id,signal_digest:digest(s),signal:s});
 }
 return [...map.values()].sort((a,b)=>a.priority-b.priority||a.id.localeCompare(b.id)).map(g=>({...g,distinct_records:new Set(g.members.map(m=>m.source_id)).size,automatic_approval:false}));
}
export function runBatch(directory,plan,graphFor){
 validatePlan(plan);
 const runs=[],seen=new Set();
 for(const e of plan.entries){
  const spec=loadPinned(directory,e.manifest);
  assert.equal(spec.lot,e.lot);
  const raw=loadPinned(directory,spec.raw);
  for(const row of raw.records){assert.ok(!seen.has(row.source_id),"cross-lot duplicate "+row.source_id);seen.add(row.source_id);}
  const graph=graphFor(e.graph_key);assert.ok(Array.isArray(graph?.nodes)&&Array.isArray(graph?.links));
  const before=digest(graph),run=runPinnedManifest(directory,e.manifest.file,graph);
  assert.equal(digest(graph),before);assert.equal(run.lot,e.lot);
  assert.equal(run.summary.auto_merges,0);assert.equal(run.summary.auto_activations,0);
  assert.equal(run.summary.automatic_promotion,false);
  runs.push(run);
 }
 const groups=groupReview(runs),signals=runs.reduce((n,r)=>n+r.reviewQueue.reduce((k,x)=>k+x.signals.length,0),0);
 assert.equal(groups.reduce((n,g)=>n+g.members.length,0),signals);
 const reviewRecords=new Set(runs.flatMap(r=>r.reviewQueue.map(x=>x.source_id)));
 assert.equal(new Set(groups.flatMap(g=>g.members.map(m=>m.source_id))).size,reviewRecords.size);
 return {schema:"atlantis-batch-audit-v1",mode:plan.mode,lots:runs.map(r=>r.lot),records:seen.size,
  runs,groups,summary:{records:seen.size,lots:runs.map(r=>r.lot),review_records:reviewRecords.size,signals,groups:groups.length,priority_counts:Object.fromEntries([1,2,3].map(p=>[p,runs.reduce((n,r)=>n+r.reviewQueue.filter(x=>x.priority===p).length,0)])),automatic_promotion:false,next_lot_allowed:false}};
}
export function writeBatch(out,batch){
 mkdirSync(out,{recursive:true});
 for(const r of batch.runs){const dir=resolve(out,"lot-"+String(r.lot).padStart(2,"0"));mkdirSync(dir,{recursive:true});for(const [name,value] of Object.entries({summary:r.summary,screen:r.screen,overlay:r.overlay,review_template:r.review_template,review_queue:r.reviewQueue}))writeFileSync(resolve(dir,name+".json"),JSON.stringify(value,null,2)+"\n",{flag:"wx"});}
 for(const [name,value] of Object.entries({summary:batch.summary,review_groups:batch.groups}))writeFileSync(resolve(out,name+".json"),JSON.stringify(value,null,2)+"\n",{flag:"wx"});
}
export function testBatch(){
 const entry={lot:15,manifest:{file:"manifest.json",sha:"a".repeat(40)},graph_key:"g"};
 const plan={schema:"atlantis-batch-plan-v1",mode:"OFFLINE_AUDIT_ONLY",entries:[entry]};
 assert.ok(validatePlan(plan));
 for(const bad of [{...plan,mode:"PRODUCTION"},{...plan,entries:[entry,entry]},{...plan,entries:[{...entry,lot:16}]},{...plan,entries:[{...entry,manifest:{...entry.manifest,file:"../raw.json"}}]}])assert.throws(()=>validatePlan(bad));
 const signal={kind:"EDGE_REVIEW",detail:{facet:"lied",dimension:"genre",target:"g",id:"p"}};
 const groups=groupReview([{lot:15,reviewQueue:[{source_id:"a",priority:2,signals:[signal]},{source_id:"b",priority:3,signals:[signal,{kind:"HISTORICAL_HOLD",detail:{}}]}]}]);
 assert.equal(groups.length,2);assert.equal(groups.reduce((n,g)=>n+g.members.length,0),3);assert.ok(groups.every(g=>g.automatic_approval===false));return true;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.ok(testBatch());
 if(process.argv[2]==="--selftest"){console.log("BATCH_SELFTEST PASS");}
 else{
  const [planFile,output]=process.argv.slice(2);assert.ok(planFile&&output,"Usage: node PIPELINE_BATCH.mjs plan.json output");
  const dir=dirname(resolve(planFile)),plan=JSON.parse(readFileSync(planFile,"utf8"));
  const batch=runBatch(dir,plan,key=>{assert.ok(Object.hasOwn(plan.graphs||{},key),"missing pinned graph "+key);return loadPinned(dir,plan.graphs[key]);});
  writeBatch(output,batch);console.log("BATCH_RESULT "+JSON.stringify(batch.summary));
 }
}
