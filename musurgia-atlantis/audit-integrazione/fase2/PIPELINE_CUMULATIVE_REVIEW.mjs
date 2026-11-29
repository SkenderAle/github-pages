// V24–V28: cumulative advisory analysis and full synthetic musical scale.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {runLot} from "./PIPELINE_RUN_LOT.mjs";
import {screenLot} from "./PIPELINE_RULE_ENGINE.mjs";
import {assembleLot,pendingLedger,identitySuggestions} from "./PIPELINE_GRAPH_ASSEMBLY.mjs";
import {buildBrowserContract} from "./PIPELINE_BROWSER_CONTRACT.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const put=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
// Rule signals for pending records are detached from identities: no overlay is generated from the probe.
export function draftLot({spec,raw,previous=[],ledger=pendingLedger(raw),graph,registry,curated=[]}){
 const before=hash(graph),run=runLot({spec,raw,previous,ledger,graph,registry,curated});
 const pending=new Set(ledger.rows.filter(r=>r.disposition==="REVIEW_PENDING").map(r=>r.source_id));
 const probe=screenLot({raw,previous,ledger:{rows:ledger.rows.map(r=>pending.has(r.source_id)?{...r,disposition:"IDENTITY_CANDIDATE"}:r)},graph,registry,curated:[]});
 const hints=probe.rows.filter(r=>pending.has(r.source_id)).map(r=>({source_id:r.source_id,facets:r.facets.map(f=>({key:f.key,dimension:f.dimension,evidence_field:f.evidence_field,evidence:f.evidence,target_hint:f.target,active:false})),flags:r.flags,status:"RAW_RULE_HINT_NOT_WORK_BINDING"}));
 assert.ok(run.overlay.proposals.every(p=>!pending.has(p.source_id)&&p.active===false));
 assert.equal(hash(graph),before);
 return {run,hints,identity:identitySuggestions(graph,raw),summary:{records:run.records,pending:pending.size,raw_hint_records:hints.filter(r=>r.facets.length).length,proposals:run.overlay.proposals.length,automatic_merges:0,automatic_approvals:0}};
}
// Cross-lot collection candidates need a scoped catalogue and explicit numbered member.
export function collectionCandidates(lots){
 const groups=new Map(),seen=new Set();
 for(const {lot,raw} of lots)for(const r of raw.records){
  assert.ok(!seen.has(r.source_id));seen.add(r.source_id);assert.equal(Number(r.original_csv.lotto),lot);
  const p=r.original_csv,a=norm(p.compositore),heading=norm(p.genere_forma_flaminio);
  const m=String(p.numero_originale??"").match(/^\s*(op\.?|woo\.?|bwv|kv|k\.?|hob\.?|d\.?)\s*([0-9]+[a-z]?(?::[0-9]+)?)\s*(?:[,; ]+\s*)?(?:n\.?|no\.?|nr\.?)\s*(\d+)\s*$/i);
  if(!a||!heading||!m||Number(m[3])<1)continue;
  const key=JSON.stringify([a,heading,norm(m[1]),m[2].toLowerCase()]);
  put(groups,key,{lot,source_id:r.source_id,ordinal:Number(m[3]),raw_catalogue:p.numero_originale,title:p.brano_originale});
 }
 const rows=[...groups].map(([key,members])=>({key,members,lots:[...new Set(members.map(m=>m.lot))].sort((a,b)=>a-b),ordinal_collision:new Set(members.map(m=>m.ordinal)).size!==members.length,status:"COLLECTION_CANDIDATE_NOT_IDENTITY",automatic_relation:false}));
 return {rows,summary:{records:seen.size,groups:rows.length,cross_lot_groups:rows.filter(r=>r.lots.length>1).length,automatic_relations:0}};
}
// Keep exact evidence, target and scope separate. Different endpoints are conflicts, not equivalences.
export function cumulativeTaxonomy(runs,crosswalk){
 const groups=new Map(),scopes=new Map(),ids=new Set(),lots=new Set(),held=new Set(crosswalk.groups.filter(g=>g.canonical===null).flatMap(g=>g.ids));
 let count=0;
 for(const run of runs){assert.ok(!lots.has(run.lot));lots.add(run.lot);for(const r of run.screen.rows){assert.ok(!ids.has(r.source_id));ids.add(r.source_id);for(const f of r.facets){
  const scope=JSON.stringify([f.dimension,f.key]),options=crosswalk.rules.filter(t=>t.dimension===f.dimension&&t.key===f.key);
  const target=f.target??null, blocked=held.has(target)||options.some(t=>t.status==="HOLD_SCOPE");
  const item={lot:run.lot,source_id:r.source_id,facet:f,target,blocked,options};
  put(groups,JSON.stringify([scope,target,f.evidence_field,f.evidence,blocked]),item);put(scopes,scope,item);count++;
 }}}
 const rows=[...groups].map(([key,items])=>({key,items,status:"REVIEW_ONLY",automatic_equivalence:false}));
 const conflicts=[...scopes].flatMap(([key,items])=>{const targets=[...new Set(items.map(i=>i.target))];return targets.length>1||items.some(i=>i.blocked)?[{key,targets,source_ids:[...new Set(items.map(i=>i.source_id))],status:"SCOPE_OR_ENDPOINT_REVIEW"}]:[];});
 assert.equal(rows.reduce((n,r)=>n+r.items.length,0),count);
 return {rows,conflicts,summary:{lots:lots.size,facets:count,groups:rows.length,conflicts:conflicts.length,automatic_equivalences:0}};
}
// Exact signal grouping never propagates an editorial decision.
export function groupReview(runs){
 const groups=new Map(),ids=new Set(),lots=new Set();let signals=0;
 for(const run of runs){assert.ok(!lots.has(run.lot));lots.add(run.lot);for(const r of run.reviewQueue){assert.ok(!ids.has(r.source_id));ids.add(r.source_id);for(const s of r.signals){
  const key=JSON.stringify([r.priority,s.kind,s.detail]);
  put(groups,key,{lot:run.lot,source_id:r.source_id,signal:s,decision:null});signals++;
 }}}
 const rows=[...groups].map(([key,items])=>({key,items,automatic_approval:false})).sort((a,b)=>a.key.localeCompare(b.key));
 assert.equal(rows.reduce((n,g)=>n+g.items.length,0),signals);
 return {rows,summary:{lots:lots.size,records:ids.size,signals,groups:rows.length,decisions:0,automatic_approvals:0}};
}
const proposal=(id,source,target,relation,extra={})=>({id,source,target,relation,status:"PROPOSED_NOT_ACTIVE",active:false,...extra});
const candidate=(id,name,category,extra={})=>({id,name,category,visibility:"preview_only",...extra});
function fixture(lot){
 const start=(lot-1)*500+1,n=Math.min(500,7412-start+1);
 return {records:Array.from({length:n},(_,i)=>{const position=start+i,source_id="flaminio:excel:"+position;
 return {position,source_id,original_csv:{compositore:"Synthetic author",brano_originale:"Synthetic work "+position,genere_forma_flaminio:"Synthetic genre",numero_originale:"Op. "+Math.ceil(position/600)+" n. "+((position-1)%600+1),link_spiegazione:"https://www.flaminioonline.it/Guide/fixture-"+position+".html",id_sorgente:source_id,riga_excel:String(position),posizione_linkati:String(position),lotto:String(lot)}};})};
}
export function fullMusicalScale(withPayload=false){
 let graph={nodes:[],links:[],counts:{nodes:0,links:0}},lots=[],raws=[],known=new Set();
 const author="synthetic:author",genre="synthetic:genre";
 for(let lot=1;lot<=15;lot++){
  const raw=fixture(lot),ledger={rows:raw.records.map(r=>({source_id:r.source_id,provenance:r.original_csv,disposition:"IDENTITY_CANDIDATE"}))},pkg={works:[],collections:[],authorities:[],taxonomy:[],edges:[]};
  if(lot===1){pkg.authorities.push(candidate(author,"Synthetic author","persone"));pkg.taxonomy.push(candidate(genre,"Synthetic genre","generi_forme"));}
  for(const r of raw.records){
   const p=r.position,w="synthetic:work:"+p,c="synthetic:collection:"+Math.ceil(p/600);
   if(!known.has(c)){known.add(c);pkg.collections.push(candidate(c,"Synthetic collection "+Math.ceil(p/600),"opere"));}
   pkg.works.push(candidate(w,r.original_csv.brano_originale,"opere",{provenance:[{layer:"flaminio_lot"+String(lot).padStart(2,"0"),original_id:r.source_id,payload:r.original_csv}]}));
   pkg.edges.push(proposal(w+":author",author,w,"compone"),proposal(w+":genre",w,genre,"appartiene_al_genere_o_forma"),proposal(w+":member",w,c,"parte_di_raccolta",{member:(p-1)%600+1}));
  }
  const prior=graph,next=assembleLot({base:graph,lot,raw,ledger,package:pkg,mode:"isolated-audit-preview"});graph=next.graph;lots.push({lot,ledger});raws.push({lot,raw});
  assert.deepEqual(graph.nodes.slice(0,prior.nodes.length),prior.nodes);assert.deepEqual(graph.links.slice(0,prior.links.length),prior.links);
  assert.equal(next.summary.work_candidates,raw.records.length);assert.equal(next.summary.automatic_merges,0);
 }
 const contract=buildBrowserContract(graph,lots),collections=collectionCandidates(raws);
 assert.equal(contract.rows.length,7412);assert.equal(new Set(contract.rows.map(r=>r.target)).size,7412);
 assert.ok(contract.rows.every(r=>r.target&&r.disposition==="IDENTITY_CANDIDATE"));
 assert.equal(graph.nodes.length,14839);assert.equal(graph.links.length,22236);
 assert.equal(new Set(graph.links.map(e=>JSON.stringify([e.source,e.target,e.relation]))).size,graph.links.length);
 assert.ok(graph.links.every(e=>e.active===false&&e.status==="PROPOSED_NOT_ACTIVE"));
 assert.equal(collections.summary.groups,13);assert.ok(collections.summary.cross_lot_groups>0);
 const summary={synthetic:true,lots:15,records:contract.rows.length,nodes:graph.nodes.length,links:graph.links.length,works:7412,collections:known.size,cross_lot_groups:collections.summary.cross_lot_groups,automatic_approvals:0,production_promotion:false};
 return withPayload?{summary,graph,contract}:summary;
}
export function testCumulative(){
 const raw=fixture(15),graph={nodes:[],links:[]},registry={rules:[{key:"test",dimension:"genere",field:"heading",pattern:"synthetic genre",target:"missing"}]};
 const d=draftLot({spec:{lot:15,start:7001,end:7412,records:412},raw,graph,registry});
 assert.equal(d.summary.pending,412);assert.equal(d.summary.raw_hint_records,412);assert.equal(d.summary.proposals,0);
 assert.throws(()=>collectionCandidates([{lot:15,raw},{lot:15,raw}]));
 return true;
}
