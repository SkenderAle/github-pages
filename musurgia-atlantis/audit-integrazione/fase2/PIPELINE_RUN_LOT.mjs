// Manifest-driven, deterministic offline lot runner. No new identities or activation.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {basename,resolve,dirname} from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {screenLot} from "./PIPELINE_RULE_ENGINE.mjs";
import {proposeOverlay} from "./PIPELINE_OVERLAY_PROPOSALS.mjs";
import {emptyReview} from "./PIPELINE_APPLY_REVIEWED.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
export function loadPinned(directory,p){
 assert.equal(basename(p.file),p.file);assert.match(p.sha,/^[a-f0-9]{40}$/);
 const b=readFileSync(resolve(directory,p.file));assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),p.sha,p.file);return JSON.parse(b);
}
export function runLot({spec,raw,previous=[],ledger,graph,registry,curated=[]}){
 const {lot,records,start,end}=spec;
 assert.ok(Number.isInteger(lot)&&lot>=1&&lot<=15);
 assert.equal(start,(lot-1)*500+1);assert.equal(end,Math.min(lot*500,7412));assert.equal(records,end-start+1);
 assert.equal(raw.records.length,records);assert.equal(ledger.rows.length,records);
 const ids=new Set(),lm=new Map(ledger.rows.map(r=>[r.source_id,r]));assert.equal(lm.size,records);
 for(const [i,r] of raw.records.entries()){
  assert.equal(r.position,start+i);assert.ok(!ids.has(r.source_id));ids.add(r.source_id);
  assert.equal(r.original_csv.lotto,String(lot));assert.ok(r.original_csv.link_spiegazione?.trim());
  assert.equal(lm.get(r.source_id)?.source_id,r.source_id);assert.deepEqual(lm.get(r.source_id)?.provenance,r.original_csv);
 }
 const snapshot=hash(graph),screen=screenLot({raw,previous,ledger,graph,registry,curated}),overlay=proposeOverlay({graph,screen,ledger,lot});
 const priority=new Map(),add=(id,kind,level,detail)=>{
  if(!priority.has(id))priority.set(id,{source_id:id,priority:level,signals:[]});
  const p=priority.get(id);p.priority=Math.min(p.priority,level);if(!p.signals.some(s=>hash(s)===hash({kind,detail})))p.signals.push({kind,detail});
 };
 for(const r of ledger.rows)if(r.disposition==="HOLD")add(r.source_id,"HISTORICAL_HOLD",1,r.decision||null);else if(r.disposition!=="IDENTITY_CANDIDATE")add(r.source_id,"BINDING_REVIEW",2,r.disposition);
 for(const r of screen.reviews)for(const f of r.flags)add(r.source_id,"RULE_FLAG",/IDENTITY_COLLISION/.test(f)?1:/MISSING_OR_WRONG_CANONICAL|NO_SAFE_RULE/.test(f)?2:3,f);
 for(const r of overlay.review)add(r.source_id,"OVERLAY_REVIEW",/BINDING_NOT_UNIQUE/.test(r.reason)?1:/UNRESOLVED/.test(r.reason)?2:3,r);
 for(const r of overlay.proposals)add(r.source_id,"EDGE_REVIEW",3,{id:r.id,facet:r.facet,target:r.target,dimension:r.dimension});
 for(const r of overlay.excluded)if(r.disposition!=="HOLD")add(r.source_id,"EXCLUDED",2,r.disposition);
 const reviewQueue=[...priority.values()].sort((a,b)=>a.priority-b.priority||Number(a.source_id.split(":").pop())-Number(b.source_id.split(":").pop()));
 const priorityCounts=Object.fromEntries([1,2,3].map(p=>[p,reviewQueue.filter(r=>r.priority===p).length]));
 assert.equal(hash(graph),snapshot);
 return {schema:"atlantis-manifest-run-v1",lot,records,range:[start,end],graph_digest:snapshot,screen,overlay,review_template:emptyReview(graph,overlay),reviewQueue,summary:{...screen.summary,proposals:overlay.summary.new_proposals,existing:overlay.summary.existing_matches,priorityCounts,queue_records:reviewQueue.length,automatic_promotion:false}};
}
export function adaptArchivedLedger(raw,review,graph){
 // Adapter for already reviewed Lot02 only; never treats a new RAW row as identity proof.
 const refs=new Map(review.records.map(r=>[r.source_id,r])),works=new Map();
 for(const n of graph.nodes){if(n.category!=="opere"||n.visibility==="documentary")continue;for(const p of n.provenance||[]){if(!works.has(p.original_id))works.set(p.original_id,new Set());works.get(p.original_id).add(n.id);}}
 return {rows:raw.records.map(r=>{const v=refs.get(r.source_id);assert.ok(v);return {source_id:r.source_id,provenance:r.original_csv,disposition:v.review_hold?"HOLD":works.get(r.source_id)?.size===1?"IDENTITY_CANDIDATE":"HOLDOUT_EXCLUDED",decision:v.review_hold?{note:v.review_note||"Prior archived HOLD preserved"}:null};})};
}
export function runPinnedManifest(directory,filename,graph){
 assert.equal(basename(filename),filename);
 const spec=JSON.parse(readFileSync(resolve(directory,filename),"utf8"));assert.equal(spec.schema,"atlantis-lot-run-manifest-v1");
 const raw=loadPinned(directory,spec.raw),previous=spec.previous.map(x=>loadPinned(directory,x)),registry=loadPinned(directory,spec.registry),curated=spec.curated.map(x=>loadPinned(directory,x));
 let ledger;
 if(spec.ledger)ledger=loadPinned(directory,spec.ledger);
 else if(spec.archived_lot02_review){assert.equal(spec.lot,2);ledger=adaptArchivedLedger(raw,loadPinned(directory,spec.archived_lot02_review),graph);}
 else ledger={rows:raw.records.map(r=>({source_id:r.source_id,provenance:r.original_csv,disposition:"REVIEW_PENDING"}))};
 return runLot({spec,raw,previous,ledger,graph,registry,curated});
}
export function testManifestRunner(){
 const records=Array.from({length:412},(_,i)=>{const p=7001+i,id="flaminio:excel:"+p;return {source_id:id,position:p,original_csv:{id_sorgente:id,riga_excel:String(p),posizione_linkati:String(p),lotto:"15",link_spiegazione:"https://example.org/"+p,compositore:"Fixture",brano_originale:"Fixture "+p}}});
 const raw={records},ledger={rows:records.map(r=>({source_id:r.source_id,provenance:r.original_csv,disposition:"REVIEW_PENDING"}))},graph={nodes:[],links:[]},registry={rules:[]},spec={lot:15,records:412,start:7001,end:7412},args={spec,raw,ledger,graph,registry};
 const r=runLot(args);assert.equal(r.records,412);assert.equal(r.summary.proposals,0);assert.equal(r.summary.priorityCounts[2],412);assert.equal(r.summary.automatic_promotion,false);
 assert.throws(()=>runLot({...args,spec:{...spec,records:500}}));assert.throws(()=>runLot({...args,raw:{records:records.slice(1)}}));return true;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.ok(testManifestRunner());
 const [manifest,graphFile,output]=process.argv.slice(2);assert.ok(manifest&&graphFile&&output,"Usage: node PIPELINE_RUN_LOT.mjs manifest.json graph.json output-directory");
 const graph=JSON.parse(readFileSync(graphFile,"utf8")),r=runPinnedManifest(dirname(resolve(manifest)),basename(manifest),graph);
 mkdirSync(output,{recursive:true});for(const [name,value] of Object.entries({summary:r.summary,screen:r.screen,overlay:r.overlay,review_template:r.review_template,review_queue:r.reviewQueue}))writeFileSync(resolve(output,name+".json"),JSON.stringify(value,null,2)+"\n");console.log("MANIFEST_RUN "+JSON.stringify({lot:r.lot,records:r.records,summary:r.summary}));
}
