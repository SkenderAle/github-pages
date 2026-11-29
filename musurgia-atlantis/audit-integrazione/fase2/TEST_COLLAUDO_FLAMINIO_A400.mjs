import {taxonomyExchange,importTaxonomy,reviewRegression,progressReport,renderReviewHTML,testReviewBrowser,testTaxExchange} from "./PIPELINE_REVIEW_CONSOLE.mjs";
import {mkdirSync as mkdirConsole} from "node:fs";
import {composerDossiers,taxonomyPrecedents,exceptionQueue,exportExchange,importExchange,testExchange,benchmarkWorkbench} from "./PIPELINE_EDITORIAL_WORKBENCH.mjs";
import {semanticAudit,collisionAudit,emptyRecordRegistry,recordDecisionCoverage,catalogPlan,testGuardedCatalog} from "./PIPELINE_GUARDED_CATALOG.mjs";
import {draftLot,collectionCandidates,cumulativeTaxonomy,groupReview,fullMusicalScale,testCumulative} from "./PIPELINE_CUMULATIVE_REVIEW.mjs";
import {inspectStructures,reconcileTaxonomy,makeReviewPackets,testStructuralReview} from "./PIPELINE_REVIEW_PACKETS.mjs";
import {assembleLot,makeDocumentary,identitySuggestions,syntheticCatalogTest} from "./PIPELINE_GRAPH_ASSEMBLY.mjs";
import {familyWorklist,compileReview,testReviewHistory} from "./PIPELINE_DECISION_HISTORY.mjs";
import {testHandoff} from "./PIPELINE_HANDOFF.mjs";
import {runBatch,writeBatch,testBatch} from "./PIPELINE_BATCH.mjs";
import {deriveAppendPatch,applyAppendPatch,testAppendPatch} from "./PIPELINE_CUMULATIVE_PATCH.mjs";
import {buildBrowserContract} from "./PIPELINE_BROWSER_CONTRACT.mjs";
import {auditBrowserContract} from "./PIPELINE_BROWSER_RUNNER.mjs";
import {adaptArchivedLedger} from "./PIPELINE_RUN_LOT.mjs";
import {runPinnedManifest,testManifestRunner} from "./PIPELINE_RUN_LOT.mjs";
import {shareTaxonomy} from "./PIPELINE_SHARED_TAXONOMY.mjs";
import {applyReviewedOverlay,emptyReview,testReviewedOverlay} from "./PIPELINE_APPLY_REVIEWED.mjs";
import {inspectGlobalEndpoints} from "./PIPELINE_GLOBAL_ENDPOINTS.mjs";
import {auditHoldout} from "./PIPELINE_HOLDOUT.mjs";
import {proposeOverlay,testProposalEngine} from "./PIPELINE_OVERLAY_PROPOSALS.mjs";
import {screenLot} from "./PIPELINE_RULE_ENGINE.mjs";
import {applyA650} from "./APPLICA_A650_TASSONOMIA.mjs";
import {auditDirectGuidesA560} from "./AUDIT_GUIDE_DIRETTE_A560.mjs";
import {auditGuideIndexesA530} from "./AUDIT_GUIDE_LOTTO03_A530.mjs";
import {auditBrowserLot03} from "./TEST_BROWSER_LOTTO03_A490.mjs";
import {auditLot03Closure} from "./AUDIT_CHIUSURA_LOTTO03_A470.mjs";
import {auditQ7B} from "./TEST_Q7B_LOTTO03_A420.mjs";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {buildUnifiedDatabase,sourcePaths,projectForViewer} from "../DB_UNIFICATO_MUNDI_ATLANTIS_LOTTO01_2026-11-15.mjs";
import {withLot02A17,candidatePins} from "./LOTTO02_LOADER_A17_PREVIEW_2026-11-28.mjs";
import {applyLot03A400} from "./APPLICA_LOTTO03_A400_PREVIEW.mjs";
import {applyReviewA25} from "./APPLICA_REVISIONE_A25.mjs";
import {applyReviewA24} from "./APPLICA_REVISIONE_A24.mjs";
import {applyReviewA21} from "./APPLICA_REVISIONE_A21.mjs";
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,"../../..");
const read=(p,pin)=>{const b=readFileSync(p);const actual=createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");assert.equal(actual,pin,p);return b;};
const cert=JSON.parse(readFileSync(resolve(here,"../CERTIFICAZIONE_FASE1_2026-11-28.json"),"utf8"));
const gate=JSON.parse(readFileSync(resolve(here,"LOTTO02_A17_GATE_PREVIEW_2026-11-28.json"),"utf8"));
const report={schema:"flaminio-ci-v1",lot:3,node:process.version,checks:[],modes:{},status:"FAIL"};
const check=(name,fn)=>{try{fn();report.checks.push({name,pass:true});}catch(e){report.checks.push({name,pass:false,detail:String(e)});}};
try{
for(const p of cert.pins)read(resolve(root,p.path),p.sha);
for(const [file,key] of [["LOTTO02_OVERLAY_LOADER_A4_2026-11-28.mjs","loader_a4"],["APPLICA_CROSSWALK_A7_2026-11-28.mjs","applicator_a7"],["LOTTO02_LOADER_A17_PREVIEW_2026-11-28.mjs","loader_a17"]])read(resolve(here,file),gate.inputs[key]);
const data=Object.fromEntries(sourcePaths.map(({key,path})=>[key,JSON.parse(read(resolve(root,path),cert.pins.find(p=>p.key===key).sha))]));
const base=buildUnifiedDatabase(data),before=JSON.stringify(base);
const overlays=candidatePins.map(({path,blob})=>JSON.parse(read(resolve(here,path),blob)));
const apply=mode=>withLot02A17(base,mode,overlays[0],overlays[1],overlays[2],overlays.slice(3));
check("baseline cardinality",()=>{assert.equal(base.nodes.length,2897);assert.equal(base.links.length,8743);assert.equal(base.flaminio_records.length,500);});
check("off identity",()=>assert.equal(apply("off"),base));
const modes=[["corroborated-preview",3711,9373,268],["full-review-preview",3849,9738,401]];
for(const [mode,nc,ec,sc] of modes){
 const g=apply(mode),ids=new Set(g.nodes.map(n=>n.id)),edges=new Set(g.links.map(e=>e.id));
 report.modes[mode]={nodes:g.nodes.length,links:g.links.length,...g.lot02_a17};
 check(mode+" expected counts",()=>{assert.equal(g.nodes.length,nc);assert.equal(g.links.length,ec);assert.equal(g.lot02_a17.candidate_source_nodes,sc);});
 check(mode+" integrity",()=>{assert.equal(ids.size,g.nodes.length);assert.equal(edges.size,g.links.length);assert.ok(g.links.every(e=>ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target));});
 check(mode+" old records unchanged",()=>assert.deepEqual(g.flaminio_records,base.flaminio_records));
 check(mode+" baseline provenance retained",()=>{const alias=g.semantic_a7.redirect;const index=new Map(g.nodes.map(n=>[n.id,n]));for(const n of base.nodes){const t=index.get(alias[n.id]||n.id);assert.ok(t,n.id);for(const p of n.provenance||[])assert.ok(t.provenance?.some(q=>JSON.stringify(q)===JSON.stringify(p)),n.id);}});
 check(mode+" documentary source coverage",()=>{const docs=overlays[0].nodes;assert.equal(docs.length,500);for(const n of docs){const t=g.nodes.find(x=>x.id===n.id);assert.ok(t,n.id);assert.deepEqual(t.provenance,n.provenance);}});
 const roots=g.nodes.filter(n=>/^(Johann Sebastian Bach|Wolfgang Amadeus Mozart|Ludwig van Beethoven|Giovanni Bononcini|Ernest Bloch|Sonata|Concerto|Suite|Cantata|Musica da camera)$/i.test(n.name)&&["persone","generi_forme"].includes(n.category));
 check(mode+" roots found",()=>assert.ok(roots.length>=5));
 for(const n of roots)for(let depth=1;depth<=5;depth++)check(mode+" projection "+n.id+" "+depth,()=>{const p=projectForViewer(g,{rootId:n.id,depth});const s=new Set(p.nodes.map(x=>x.id));assert.ok(s.has(n.id));assert.ok(p.nodes.every(x=>x.visibility!=="documentary"));assert.ok(p.links.every(e=>s.has(e.source)&&s.has(e.target)));});
}
const review=JSON.parse(read(resolve(here,"LOTTO02_A21_REVISIONE.json"),"bfb721eddfdb50edbc30b83c8864ff4576d7d4e5"));
const overlayBefore=JSON.stringify(overlays);
const revised=applyReviewA21(overlays,review);
const a21=mode=>withLot02A17(base,mode,revised[0],revised[1],revised[2],revised.slice(3));
const oldFull=apply("full-review-preview");
const oldLimited=apply("corroborated-preview");
const newFull=a21("full-review-preview"),newLimited=a21("corroborated-preview");
const targets=new Set(review.decisions.map(d=>d.id));
const oldNodes=new Map(oldFull.nodes.map(n=>[n.id,n]));
check("A21 original overlays unchanged",()=>assert.equal(JSON.stringify(overlays),overlayBefore));
check("A21 full graph cardinality",()=>{assert.equal(newFull.nodes.length,3849);assert.equal(newFull.links.length,9739);});
check("A21 reviewed coverage",()=>{assert.equal(newLimited.lot02_a17.candidate_source_nodes,275);assert.equal(newLimited.lot02_a17.index_only_deferred,126);});
for(const g of [newFull,newLimited]){
 const ids=new Set(g.nodes.map(n=>n.id));
 check("A21 "+g.lot02_a17.mode+" integrity",()=>{assert.equal(ids.size,g.nodes.length);assert.equal(new Set(g.links.map(e=>e.id)).size,g.links.length);assert.ok(g.links.every(e=>ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target));});
 check("A21 "+g.lot02_a17.mode+" preserves raw payloads",()=>{for(const n of g.nodes)if(oldNodes.has(n.id))assert.deepEqual(n.provenance,oldNodes.get(n.id).provenance);});
 check("A21 "+g.lot02_a17.mode+" patch present",()=>assert.ok(g.links.some(e=>e.id===review.taxonomy_patch.id)));
 for(const d of review.decisions)check("A21 "+g.lot02_a17.mode+" "+d.id,()=>{const n=g.nodes.find(n=>n.id===d.id);assert.ok(n);assert.ok(d.aliases.every(a=>n.aliases.includes(a)));assert.ok(d.independent_evidence.every(u=>n.metadata.evidence_urls.includes(u)));assert.ok(!n.metadata.quality.includes("PENDING_INDEPENDENT_REVIEW"));});
}
check("A21 all previous limited nodes retained",()=>{const ids=new Set(newLimited.nodes.map(n=>n.id));assert.ok(oldLimited.nodes.every(n=>ids.has(n.id)));});
check("A21 full graph adds only one edge",()=>{const prior=new Set(oldFull.links.map(e=>e.id));assert.deepEqual(newFull.links.filter(e=>!prior.has(e.id)).map(e=>e.id),[review.taxonomy_patch.id]);});
report.a21={reviewed:7,remaining:126,full:{nodes:newFull.nodes.length,links:newFull.links.length},limited:{nodes:newLimited.nodes.length,links:newLimited.links.length},status:"STRUCTURAL_PREVIEW_ONLY"};

read(resolve(here,"APPLICA_REVISIONE_A24.mjs"),"9223d24a7f899b96c800dd71e9b2f7073d36bd98");
const r23=JSON.parse(read(resolve(here,"LOTTO02_A23_CONFRONTO_OVERLAY_2026-11-28.json"),"cf4b29c35a79b808f9b0e6e452602d4bcc171b0f"));
const a21Before=JSON.stringify(revised),a24overlays=applyReviewA24(revised,r23);
const a24=mode=>withLot02A17(base,mode,a24overlays[0],a24overlays[1],a24overlays[2],a24overlays.slice(3));
const f24=a24("full-review-preview"),l24=a24("corroborated-preview"),selected=r23.rows.filter(r=>r.status==="IDENTITY_AND_SCOPE_CORROBORATED_PENDING_CI");
check("A24 A21 unchanged",()=>assert.equal(JSON.stringify(revised),a21Before));
check("A24 coverage",()=>{assert.equal(l24.lot02_a17.candidate_source_nodes,318);assert.equal(l24.lot02_a17.index_only_deferred,83);assert.equal(f24.nodes.length,newFull.nodes.length);assert.equal(f24.links.length,newFull.links.length);});
check("A24 preserves previous limited graph",()=>{const n=new Set(l24.nodes.map(n=>n.id)),e=new Set(l24.links.map(e=>e.id));assert.ok(newLimited.nodes.every(x=>n.has(x.id)));assert.ok(newLimited.links.every(x=>e.has(x.id)));});
for(const g of [f24,l24]){
 const ids=new Set(g.nodes.map(n=>n.id)),emap=new Map(g.links.map(e=>[e.id,e])),nmap=new Map(g.nodes.map(n=>[n.id,n]));
 check("A24 "+g.lot02_a17.mode+" integrity",()=>{assert.equal(ids.size,g.nodes.length);assert.equal(emap.size,g.links.length);assert.ok(g.links.every(e=>ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target));});
 for(const d of selected)check("A24 "+g.lot02_a17.mode+" "+d.id,()=>{const n=nmap.get(d.id);assert.ok(n);assert.ok(n.metadata.evidence_urls.includes(d.independent_record));assert.deepEqual(n.provenance,oldNodes.get(n.id).provenance);assert.ok(d.edge_ids.every(id=>emap.has(id)&&!emap.get(id).quality.includes("PENDING_INDEPENDENT_REVIEW")));});
}
check("A24 held exceptions remain excluded",()=>{for(const d of r23.rows.filter(r=>r.status==="HOLD_REVIEW"))assert.ok(!l24.nodes.some(n=>n.id===d.id));});
report.a24={reviewed:43,remaining:83,full:{nodes:f24.nodes.length,links:f24.links.length},limited:{nodes:l24.nodes.length,links:l24.links.length},status:"STRUCTURAL_PREVIEW_ONLY"};


read(resolve(here,"APPLICA_REVISIONE_A25.mjs"),"ff9138eb6004be0a7bfba95b39f90850e47a4bc8");
const r25=JSON.parse(read(resolve(here,"LOTTO02_A25_RESIDUI_CLORI_2026-11-28.json"),"49d3a77def29307c2764f8249da12561e07d184c"));
const prior24=JSON.stringify(a24overlays),o25=applyReviewA25(a24overlays,r25),a25=mode=>withLot02A17(base,mode,o25[0],o25[1],o25[2],o25.slice(3)),f25=a25("full-review-preview"),l25=a25("corroborated-preview");
check("A25 preserves A24",()=>assert.equal(JSON.stringify(a24overlays),prior24));
check("A25 coverage",()=>{assert.equal(l25.lot02_a17.candidate_source_nodes,398);assert.equal(l25.lot02_a17.index_only_deferred,3);assert.equal(f25.nodes.length,f24.nodes.length);assert.equal(f25.links.length,f24.links.length);});
for(const g of [f25,l25]){
 const ids=new Set(g.nodes.map(n=>n.id)),emap=new Map(g.links.map(e=>[e.id,e])),nmap=new Map(g.nodes.map(n=>[n.id,n]));
 check("A25 "+g.lot02_a17.mode+" integrity",()=>{assert.equal(ids.size,g.nodes.length);assert.equal(emap.size,g.links.length);assert.ok(g.links.every(e=>ids.has(e.source)&&ids.has(e.target)&&e.source!==e.target));});
 check("A25 "+g.lot02_a17.mode+" serenata correction",()=>{assert.ok(!ids.has(r25.parent_patch.id));assert.equal(nmap.get(r25.parent_patch.replacement_id).metadata.year,1693);assert.ok(r25.parent_patch.affected_edges.every(id=>[emap.get(id).source,emap.get(id).target].includes(r25.parent_patch.replacement_id)));});
 for(const d of r25.rows.filter(r=>r.status!=="HOLD_REVIEW"))check("A25 "+g.lot02_a17.mode+" "+d.id,()=>{const n=nmap.get(d.id);assert.ok(n);assert.ok(d.evidence.every(u=>n.metadata.evidence_urls.includes(u)));assert.deepEqual(n.provenance,oldNodes.get(n.id).provenance);assert.ok(d.edge_ids.every(id=>emap.has(id)&&!emap.get(id).quality.includes("PENDING_INDEPENDENT_REVIEW")));});
}
check("A25 held exceptions excluded",()=>{for(const d of r25.rows.filter(r=>r.status==="HOLD_REVIEW"))assert.ok(!l25.nodes.some(n=>n.id===d.id));});
report.a25={reviewed:80,remaining:3,full:{nodes:f25.nodes.length,links:f25.links.length},limited:{nodes:l25.nodes.length,links:l25.links.length},status:"STRUCTURAL_PREVIEW_ONLY"};


read(resolve(here,"APPLICA_LOTTO03_A400_PREVIEW.mjs"),"89543452d95350676e373272ea07959d0cfc137b");
const doc03=JSON.parse(read(resolve(here,"LOTTO03_A43_OVERLAY_DOCUMENTARIO_2026-11-28.json"),"3a38827f8293d61eec8f33abaf6a7165fa9bff96"));
const preview03=JSON.parse(read(resolve(here,"LOTTO03_A350_GRAFO_PREVIEW_RUOLI_TASSONOMIA_2026-11-28.json"),"ac31bb2b61f9170d7402017a96d673922d2cacbd"));
const ledger03=JSON.parse(read(resolve(here,"LOTTO03_A250_LEDGER_REVISIONE_500_2026-11-28.json"),"6f83de85543dc18fa0ceccd1b9651b19bacfe8de"));
const old25=JSON.stringify(l25),a400=applyLot03A400(l25,"isolated-audit-preview",doc03,preview03,ledger03),a400nodes=new Map(a400.nodes.map(n=>[n.id,n]));
const added400=a400.links.slice(l25.links.length);
check("A400 off exact identity",()=>assert.equal(applyLot03A400(l25,"off",doc03,preview03,ledger03),l25));
check("A400 A25 immutable",()=>assert.equal(JSON.stringify(l25),old25));
check("A400 counts",()=>{assert.equal(a400.nodes.length,4891);assert.equal(a400.links.length,10934);assert.equal(added400.length,1213);});
check("A400 IDs and endpoints",()=>{assert.equal(a400nodes.size,a400.nodes.length);assert.equal(new Set(a400.links.map(e=>e.id)).size,a400.links.length);assert.ok(a400.links.every(e=>a400nodes.has(e.source)&&a400nodes.has(e.target)&&e.source!==e.target));});
check("A400 raw documentary exact",()=>{for(const n of doc03.nodes)assert.deepEqual(a400nodes.get(n.id),n);});
check("A400 roles and documentary",()=>{assert.equal(added400.filter(e=>e.relation==="elabora_melodia_tradizionale").length,48);assert.equal(added400.filter(e=>e.visibility==="documentary").length,6);});
check("A400 HOLD not musical",()=>{for(const r of ledger03.rows.filter(r=>r.disposition==="HOLD"))assert.ok(!a400nodes.has("flaminio_lot03::preview:work:"+r.source_id.split(":").pop()));});
const roots400=[...new Set(preview03.external_edge_proposals.filter(e=>["compone","elabora_melodia_tradizionale"].includes(e.relation)).map(e=>e.source)),...preview03.taxonomy_node_proposals.map(n=>n.id)];
check("A400 expected roots",()=>assert.equal(roots400.length,12));
for(const rootId of roots400)for(let depth=1;depth<=5;depth++)check("A400 projection "+rootId+" "+depth,()=>{const p=projectForViewer(a400,{rootId,depth});const ids=new Set(p.nodes.map(n=>n.id));assert.ok(ids.has(rootId));assert.ok(p.nodes.every(n=>n.visibility!=="documentary"));assert.ok(p.links.every(e=>ids.has(e.source)&&ids.has(e.target)));});
check("A400 vocal family reaches all four works at depth 2",()=>{const ids=new Set(projectForViewer(a400,{rootId:preview03.taxonomy_node_proposals[0].id,depth:2}).nodes.map(n=>n.id));for(const n of ["8204","8205","8209","8756"])assert.ok(ids.has("flaminio_lot03::preview:work:"+n));});
report.a400={nodes:a400.nodes.length,links:a400.links.length,added:added400.length,roots:roots400.length,redirected:a400.lot03_a400.redirected,status:"STRUCTURAL_PREVIEW_ONLY"};

// A420: Q7B is a separate diagnostic; failures explicitly prevent GUI certification, not structural certification.
try{report.q7b=auditQ7B(a400,preview03);report.q7b.status=report.q7b.fail?"BLOCKED_Q7B":"PASS_LOGIC_ONLY";}catch(e){report.q7b={status:"BLOCKED_Q7B_EXECUTION",error:String(e.stack||e)};}
writeFileSync("flaminio-q7b-a420-report.json",JSON.stringify(report.q7b,null,2)+"\n");
try{const q=auditQ7B(a400,preview03,"A440");report.q7b_a440={...q,status:q.fail?"BLOCKED_Q7B_CANDIDATE":"PASS_LOGIC_ONLY_NOT_DEPLOYED"};const prior=new Map((report.q7b.checks||[]).map(c=>[c.name,c]));report.q7b_a440.regressions=q.checks.filter(c=>!c.pass&&prior.get(c.name)?.pass).map(c=>c.name);}catch(e){report.q7b_a440={status:"BLOCKED_Q7B_EXECUTION",error:String(e.stack||e)};}
writeFileSync("flaminio-q7b-a440-report.json",JSON.stringify(report.q7b_a440,null,2)+"\n");
try{report.a470=auditLot03Closure(l25,a400,preview03,ledger03,doc03);}catch(e){report.a470={status:"FAIL",error:String(e.stack||e)};}
writeFileSync("flaminio-a470-closure-report.json",JSON.stringify(report.a470,null,2)+"\n");
check("A470 conservative closure screening",()=>assert.equal(report.a470.status,"PASS_SCREENING_NOT_SEMANTIC_CERTIFICATION"));
try{report.a490=await auditBrowserLot03(a400,ledger03);}catch(e){report.a490={status:"BLOCKED_BROWSER_EXECUTION",error:String(e.stack||e)};}
writeFileSync("flaminio-a490-browser-report.json",JSON.stringify(report.a490,null,2)+"\n");
report.a530=JSON.parse(read(resolve(here,"LOTTO03_A530_GUIDE_INDICI_RISULTATI_2026-11-28.json"),"73575b3c03d8de2d49b0de2ce27754591ddffc9c"));
const bindingsA560=JSON.parse(read(resolve(here,"LOTTO03_A540_BINDINGS_FONTI_500_2026-11-28.json"),"7cbf1832a202ed72eff5a609a964414e501c232e"));
const homonymsA560=JSON.parse(read(resolve(here,"LOTTO03_A545_OMONIMIE_CONCORDANZE_2026-11-28.json"),"00649e08bf02b9a04c813c78bcddc17575dc1dcb"));
// Explicit manual invocation only for a fresh network audit; ordinary pushes reuse archived evidence.
report.a560=process.env.FLAMINIO_A560_REFRESH==="1"?await auditDirectGuidesA560(bindingsA560,ledger03,homonymsA560):JSON.parse(read(resolve(here,"LOTTO03_A560_GUIDE_DIRETTE_RISULTATI_2026-11-28.json"),"4f141d379afc51cf7e91028ed3bc6536698e0d63"));
check("A560 archived evidence coverage",()=>{assert.equal(report.a560.records,156);assert.equal(report.a560.selected_urls,102);assert.equal(report.a560.successful_urls,102);assert.equal(report.a560.counts.HOLD_PRESERVED,5);});
writeFileSync("flaminio-a560-direct-guide-report.json",JSON.stringify(report.a560,null,2)+"\n");
writeFileSync("flaminio-a530-index-report.json",JSON.stringify(report.a530,null,2)+"\n");

const vocal630=JSON.parse(read(resolve(here,"LOTTO03_A630_TASSONOMIA_VOCALE_149_2026-11-28.json"),"5b87f45ce2fb59cd0d97feabfacb27f2d45aa849"));
const concepts640=a400.nodes.filter(n=>["generi_forme","strumenti","organici"].includes(n.category));
const norm640=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const queries640={"coro-a-cappella":/cappella|coro senza accompagnamento/,"quartetto-vocale-pianoforte":/quartetto vocal/,"coro-con-pianoforte-alternativo":/coro.*pianoforte|coral.*pianoforte/,"coro-orchestra":/coro.*orchestra|coral.*orchestra/,"coro-strumenti":/coro.*strument|coral.*accompagn/,"voce-pianoforte":/voce.*pianoforte|lied|lirica da camera/,"voce-strumento-obbligato-pianoforte":/voce.*obbligat|voce.*strument/,"elaborazione-canto-popolare":/popolar|folksong|volkslied/,"ciclo-vocale-pianoforte":/ciclo.*vocal|ciclo.*lied/,"te-deum":/te deum/,"requiem-non-liturgico":/requiem/,"ciclo-corale-natalizio":/natal|carol/};
report.a640={status:"CANONICAL_NODE_CANDIDATE_SEARCH_NOT_ACTIVATED",facets:Object.entries(queries640).map(([key,re])=>({key,matches:concepts640.filter(n=>re.test(norm640(n.name))).map(n=>({id:n.id,name:n.name,category:n.category,subtype:n.subtype}))})),britten:a400.nodes.filter(n=>n.category==="opere"&&/folk\s*song|folk song|canzoni popolari/i.test(n.name??"")).map(n=>({id:n.id,name:n.name,authors:a400.links.filter(e=>e.target===n.id&&["compone","elabora_melodia_tradizionale"].includes(e.relation)).map(e=>e.source)}))};
check("A640 vocal coverage and endpoints",()=>{assert.equal(vocal630.rows.length,149);assert.equal(new Set(vocal630.rows.map(r=>r.id)).size,149);assert.ok(vocal630.rows.every(r=>a400nodes.has(r.id)&&r.active===false));assert.ok(vocal630.rows.every(r=>r.facets.every(f=>Object.hasOwn(queries640,f))));});
console.log("A640_RESULT "+JSON.stringify(report.a640));

const overlay650=JSON.parse(readFileSync(resolve(here,"LOTTO03_A650_OVERLAY_TASSONOMICO_2026-11-28.json"),"utf8"));
const before650=JSON.stringify(a400),g650=applyA650(a400,overlay650,"isolated-audit-preview");
check("A650 reversible",()=>{assert.equal(applyA650(a400,overlay650,"off"),a400);assert.equal(JSON.stringify(a400),before650);});
check("A650 counts",()=>{assert.equal(g650.nodes.length,a400.nodes.length+14);assert.equal(g650.links.length,a400.links.length+225);});
for(const n of overlay650.nodes)check("A650 reachability "+n.id,()=>{const reached=new Set(projectForViewer(g650,{rootId:n.id,depth:1}).nodes.map(x=>x.id));assert.ok(overlay650.edges.filter(e=>e.target===n.id).every(e=>reached.has(e.source)));});
for(const c of overlay650.collections)check("A650 collection "+c.id,()=>{const reached=new Set(projectForViewer(g650,{rootId:c.id,depth:1}).nodes.map(x=>x.id));assert.ok(c.members.every(x=>reached.has(x)));});
report.a650={nodes:g650.nodes.length,links:g650.links.length,facets:overlay650.nodes.length,collections:overlay650.collections.length,status:"ISOLATED_PREVIEW"};
const p650={...preview03,taxonomy_node_proposals:[...preview03.taxonomy_node_proposals,...overlay650.nodes]};
try{report.a650_q7b=auditQ7B(g650,p650,"A440");}catch(e){report.a650_q7b={status:"BLOCKED",error:String(e.stack||e)};}
try{report.a650_browser=await auditBrowserLot03(g650,ledger03);}catch(e){report.a650_browser={status:"BLOCKED",error:String(e.stack||e)};}
writeFileSync("flaminio-a650-q7b-report.json",JSON.stringify(report.a650_q7b,null,2)+"\n");
writeFileSync("flaminio-a650-browser-report.json",JSON.stringify(report.a650_browser,null,2)+"\n");


const rulesV2=JSON.parse(readFileSync(resolve(here,"PIPELINE_TAXONOMY_RULES.json"),"utf8"));
const rawV2=JSON.parse(read(resolve(here,"FLAMINIO_LOTTO03_500_RAW_2026-11-28.json"),"e69c79560cefe1ff936fc4d82214c360addfd824"));
const prevV2=JSON.parse(read(resolve(here,"FLAMINIO_LOTTO02_500_RAW_2026-11-28.json"),"522e4fd5fa7ce9d64fa9920527b6e50f64171df3"));
const instV2=JSON.parse(read(resolve(here,"LOTTO03_A660_TASSONOMIA_STRUMENTALE_66_2026-11-28.json"),"bf043a0af59620f07c59aff65014d9b7259355c2"));
const rulesResult=screenLot({raw:rawV2,previous:[prevV2],ledger:ledger03,graph:g650,registry:rulesV2,curated:[vocal630,instV2]});
writeFileSync("flaminio-rules-v2-report.json",JSON.stringify(rulesResult,null,2)+"\n");
report.pipeline_v2=rulesResult.summary;
console.log("RULE_ENGINE_RESULT "+JSON.stringify(rulesResult.summary));
check("V2 rule coverage and no activation",()=>{assert.equal(rulesResult.rows.length,500);assert.equal(rulesResult.summary.auto_merges,0);assert.equal(rulesResult.summary.auto_activations,0);assert.ok(rulesResult.summary.with_candidates>0);});
check("V2 four hands not solo",()=>{const x=rulesResult.rows.find(r=>r.source_id==="flaminio:excel:7815");assert.ok(x.facets.some(f=>f.key==="pianoforte-quattro-mani"));assert.ok(!x.facets.some(f=>f.key==="pianoforte-solo"));});
check("V2 HOLD and reuse excluded",()=>{assert.equal(rulesResult.rows.filter(r=>r.disposition!=="IDENTITY_CANDIDATE").length,11);assert.ok(rulesResult.rows.filter(r=>r.disposition!=="IDENTITY_CANDIDATE").every(r=>r.facets.length===0));});
check("V2 deterministic replay",()=>assert.deepEqual(screenLot({raw:rawV2,previous:[prevV2],ledger:ledger03,graph:g650,registry:rulesV2,curated:[vocal630,instV2]}),rulesResult));
check("V4 benchmark no coverage regression",()=>assert.ok(rulesResult.summary.matchedCuratedFacets>=193));
check("V4 concerto not concertante conflation",()=>{const x=rulesResult.rows.find(r=>r.source_id==="flaminio:excel:7542");assert.ok(x.facets.some(f=>f.key==="concertante-due-solisti"));assert.ok(!x.facets.some(f=>f.key.startsWith("concerto-")));});
check("V4 inherited traditional melody facet",()=>{const x=rulesResult.rows.find(r=>r.source_id==="flaminio:excel:8112");assert.ok(x.facets.some(f=>f.key==="elaborazione-canto-popolare"));});
check("V3 proposal unit tests",()=>assert.ok(testProposalEngine()));
const proposedV3=proposeOverlay({graph:g650,screen:rulesResult,ledger:ledger03,lot:3});
writeFileSync("flaminio-overlay-v3-report.json",JSON.stringify(proposedV3,null,2)+"\n");
report.pipeline_v3=proposedV3.summary;
console.log("OVERLAY_ENGINE_RESULT "+JSON.stringify(proposedV3.summary));
check("V3 proposal safety",()=>{assert.equal(proposedV3.summary.excluded,11);assert.equal(proposedV3.summary.created_nodes,0);assert.equal(proposedV3.summary.activated_edges,0);assert.equal(proposedV3.summary.merged_identities,0);assert.equal(new Set(proposedV3.proposals.map(e=>e.id)).size,proposedV3.proposals.length);assert.ok(proposedV3.proposals.every(e=>e.active===false&&e.status==="REVIEW_REQUIRED"));});
check("V3 deterministic replay",()=>assert.deepEqual(proposeOverlay({graph:g650,screen:rulesResult,ledger:ledger03,lot:3}),proposedV3));
const a3Holdout=JSON.parse(read(resolve(here,"LOTTO02_AUDIT_A3_TASSONOMIA_ORGANICI_2026-11-28.json"),"5ef91653957831c54bad1fbe1973895e6fc47e63"));
const holdout=auditHoldout({raw:prevV2,a3:a3Holdout,graph:l25,registry:rulesV2});
writeFileSync("flaminio-holdout-lot02-report.json",JSON.stringify(holdout,null,2)+"\n");
report.pipeline_holdout=holdout.summary;
console.log("HOLDOUT_RESULT "+JSON.stringify(holdout.summary));
console.log("HOLDOUT_SAMPLE "+JSON.stringify(holdout.sample));
console.log("RULE_GAPS "+JSON.stringify(rulesResult.gaps));
check("V5 independent lot safety",()=>{assert.equal(holdout.summary.records,500);assert.equal(holdout.summary.prior_holds,16);assert.equal(holdout.summary.auto_activations,0);assert.equal(holdout.summary.auto_merges,0);assert.ok(holdout.summary.predicted_facets>0);});
check("V5 holdout deterministic replay",()=>assert.deepEqual(auditHoldout({raw:prevV2,a3:a3Holdout,graph:l25,registry:rulesV2}),holdout));
check("V6 reviewed overlay unit safety",()=>assert.ok(testReviewedOverlay()));
const reviewV6=emptyReview(g650,proposedV3),reviewedV6=applyReviewedOverlay(g650,proposedV3,reviewV6,"isolated-audit-preview");
writeFileSync("flaminio-review-v6-template-report.json",JSON.stringify(reviewV6,null,2)+"\n");
const endpointsV6=inspectGlobalEndpoints(g650,rulesV2);
writeFileSync("flaminio-global-endpoints-v6-report.json",JSON.stringify(endpointsV6,null,2)+"\n");
console.log("ENDPOINTS_V6 "+JSON.stringify(endpointsV6));
report.pipeline_v6={approved:reviewedV6.pipeline_review.approved,unreviewed:reviewedV6.pipeline_review.unreviewed,unchanged:reviewedV6.links.length===g650.links.length,production_promotion:false};
check("V6 no fabricated real approvals",()=>{assert.equal(report.pipeline_v6.approved,0);assert.equal(report.pipeline_v6.unreviewed,proposedV3.proposals.length);assert.ok(report.pipeline_v6.unchanged);assert.equal(applyReviewedOverlay(g650,proposedV3,reviewV6),g650);});
const sharedV7=shareTaxonomy(l25,g650,overlay650),holdoutV7=auditHoldout({raw:prevV2,a3:a3Holdout,graph:sharedV7,registry:rulesV2});
writeFileSync("flaminio-shared-taxonomy-v7-report.json",JSON.stringify(holdoutV7,null,2)+"\n");
report.pipeline_v7={...holdoutV7.summary,added_concepts:sharedV7.nodes.length-l25.nodes.length,added_hierarchy:sharedV7.links.length-l25.links.length};
console.log("SHARED_TAXONOMY_V7 "+JSON.stringify(report.pipeline_v7));
check("V7 shared taxonomy no work import",()=>{assert.equal(report.pipeline_v7.added_concepts,12);assert.equal(report.pipeline_v7.added_hierarchy,9);assert.equal(holdoutV7.summary.eligible,holdout.summary.eligible);assert.ok(holdoutV7.summary.unresolved<=holdout.summary.unresolved);assert.equal(sharedV7.nodes.filter(n=>n.category==="opere").length,l25.nodes.filter(n=>n.category==="opere").length);});
check("V11 final 412 lot synthetic",()=>assert.ok(testManifestRunner()));
const runnerTiming=[];
for(const [lot,g] of [[2,sharedV7],[3,g650]]){
 const start=performance.now(),manifest="PIPELINE_RUN_LOT0"+lot+".json",run=runPinnedManifest(here,manifest,g);
 runnerTiming.push({lot,ms:Math.round(performance.now()-start)});
 writeFileSync("flaminio-manifest-lot0"+lot+"-report.json",JSON.stringify(run,null,2)+"\n");
 check("V11 lot "+lot+" deterministic",()=>assert.deepEqual(runPinnedManifest(here,manifest,g),run));
 check("V11 lot "+lot+" safety",()=>{assert.equal(run.records,500);assert.equal(run.summary.auto_merges,0);assert.equal(run.summary.auto_activations,0);assert.equal(run.summary.automatic_promotion,false);if(lot===3){assert.deepEqual(run.screen,rulesResult);assert.deepEqual(run.overlay,proposedV3);}});
 console.log("MANIFEST_V11 "+JSON.stringify({lot,summary:run.summary}));
}
report.pipeline_v11={lots:[2,3],last_lot_synthetic:412,timing_ms:runnerTiming,production_promotion:false};
check("V12 patch negative fixtures",()=>assert.ok(testAppendPatch()));
const patch12=deriveAppendPatch(a400,g650),replayed12=applyAppendPatch(a400,patch12,"isolated-audit-preview");
check("V12 A650 append replay exact nodes and edges",()=>{assert.deepEqual(replayed12.nodes,g650.nodes);assert.deepEqual(replayed12.links,g650.links);assert.equal(applyAppendPatch(a400,patch12),a400);});
const ledger2V12=adaptArchivedLedger(prevV2,a3Holdout,sharedV7);
const contract12=buildBrowserContract(g650,[{lot:2,ledger:ledger2V12},{lot:3,ledger:ledger03,bindings:bindingsA560.rows}]);
check("V12 cumulative source coverage",()=>{assert.equal(contract12.rows.length,1000);assert.equal(new Set(contract12.rows.map(r=>r.id)).size,1000);assert.ok(contract12.rows.filter(r=>r.disposition==="HOLD").every(r=>r.target===null));});
let browser12;try{browser12=await auditBrowserContract(g650,contract12);}catch(e){browser12={status:"BLOCKED",error:String(e.stack||e)};}
writeFileSync("flaminio-cumulative-browser-v12-report.json",JSON.stringify(browser12,null,2)+"\n");
report.pipeline_v12={sources:contract12.rows.length,patch_nodes:patch12.nodes.length,patch_links:patch12.links.length,browser_status:browser12.status,browser_counts:browser12.reports?.map(x=>({pass:x.pass,fail:x.fail,requested_size:x.requested_size})),production_promotion:false};
console.log("CUMULATIVE_V12 "+JSON.stringify(report.pipeline_v12));
check("V12 cumulative browser contract",()=>{assert.equal(browser12.status,"PASS_BROWSER_SMOKE_NOT_MANUAL_ACCEPTANCE");assert.equal(browser12.reports.length,2);assert.ok(browser12.reports.every(x=>x.fail===0&&x.pass>=1000));});
check("V13 batch unit tests",()=>assert.ok(testBatch()));
const plan13=JSON.parse(readFileSync(resolve(here,"PIPELINE_BATCH_FIXTURE.json"),"utf8")),graphs13={lot02_shared_taxonomy:sharedV7,lot03_cumulative_preview:g650};
const batch13=runBatch(here,plan13,key=>graphs13[key]);
check("V13 cross-lot replay and group conservation",()=>{assert.equal(batch13.records,1000);assert.deepEqual(batch13.lots,[2,3]);for(const run of batch13.runs)assert.deepEqual(run,JSON.parse(readFileSync("flaminio-manifest-lot0"+run.lot+"-report.json","utf8")));assert.ok(batch13.groups.length>0);assert.ok(batch13.groups.every(g=>g.automatic_approval===false));assert.equal(batch13.summary.next_lot_allowed,false);});
check("V13 determinism",()=>assert.deepEqual(runBatch(here,plan13,key=>graphs13[key]),batch13));
writeBatch("audit-output/batch-v13",batch13);
report.pipeline_v13=batch13.summary;
console.log("BATCH_V13 "+JSON.stringify(report.pipeline_v13));
check("V16 V17 decision registry selftest",()=>assert.ok(testReviewHistory()));
check("V18 handoff selftest",()=>assert.ok(testHandoff()));
const registry17=JSON.parse(readFileSync(resolve(here,"PIPELINE_DECISION_REGISTRY.json"),"utf8"));
const work16=familyWorklist(batch13.runs,registry17);
check("V16 every candidate accounted",()=>{assert.equal(work16.summary.facets,batch13.runs.reduce((n,r)=>n+r.screen.summary.candidate_facets,0));assert.ok(work16.summary.families>0);});
check("V17 actual decisions not invented",()=>{assert.equal(work16.summary.registry_entries,0);assert.equal(work16.summary.exact_decisions,0);assert.equal(work16.summary.automatic_approvals,0);assert.ok(batch13.runs.every(r=>compileReview(r.overlay,registry17).rows.length===0));});
writeFileSync("audit-output/taxonomy-worklist-v16.json",JSON.stringify(work16,null,2)+"\n");
report.pipeline_v16_v17=work16.summary;
report.pipeline_v18_selftest=testHandoff();
console.log("WORKLIST_V16_V17 "+JSON.stringify(work16.summary));
const raw19=rawV2,pack19={node_order:[...preview03.nodes,...preview03.taxonomy_node_proposals,...preview03.authority_proposals].map(n=>n.id),works:preview03.nodes.filter(n=>n.id.includes(":work:")),collections:preview03.nodes.filter(n=>n.id.includes(":collection:")),taxonomy:preview03.taxonomy_node_proposals,authorities:preview03.authority_proposals,edges:[...preview03.links,...preview03.external_edge_proposals,...preview03.taxonomy_hierarchy_proposals],reuses:preview03.documentary_reuse_proposals};
const generic19=assembleLot({base:l25,lot:3,raw:raw19,ledger:ledger03,package:pack19,mode:"isolated-audit-preview"});
check("V19 documentary reconstruction exact",()=>assert.deepEqual(makeDocumentary(3,raw19).nodes,doc03.nodes));
check("V19 real lot equivalence",()=>{assert.deepEqual(generic19.graph.nodes,a400.nodes);assert.deepEqual(generic19.graph.links,a400.links);assert.equal(generic19.summary.records,500);assert.equal(generic19.summary.work_candidates,489);assert.equal(generic19.summary.holds,5);assert.equal(generic19.summary.reuses,6);assert.equal(assembleLot({base:l25,lot:3,raw:raw19}),l25);});
const pending19=assembleLot({base:l25,lot:3,raw:raw19,mode:"isolated-audit-preview"});
check("V19 RAW only mode never invents works",()=>{assert.equal(pending19.summary.pending,500);assert.equal(pending19.summary.added_nodes,500);assert.equal(pending19.summary.added_edges,0);assert.ok(pending19.contract.rows.every(r=>r.target===null));});
check("V19 no unreviewed work import",()=>assert.throws(()=>assembleLot({base:l25,lot:3,raw:raw19,package:pack19,mode:"isolated-audit-preview"})));
const hints20=identitySuggestions(l25,raw19),scale20=syntheticCatalogTest();
check("V20 identity screening advisory",()=>{assert.equal(hints20.rows.length,500);assert.ok(hints20.rows.every(r=>r.automatic_merge===false));assert.equal(scale20.records,7412);assert.equal(scale20.links,0);});
writeFileSync("audit-output/identity-suggestions-v20.json",JSON.stringify(hints20,null,2)+"\n");
writeFileSync("audit-output/synthetic-catalog-v20.json",JSON.stringify(scale20,null,2)+"\n");
report.pipeline_v19={...generic19.summary,raw_only:pending19.summary.pending,exact_replay:JSON.stringify(generic19.graph.nodes)===JSON.stringify(a400.nodes)&&JSON.stringify(generic19.graph.links)===JSON.stringify(a400.links)};
report.pipeline_v20={...hints20.summary,scale:scale20};
console.log("GRAPH_V19 "+JSON.stringify(report.pipeline_v19));
console.log("SCALE_V20 "+JSON.stringify(report.pipeline_v20));
check("V21 structural fixtures",()=>assert.ok(testStructuralReview()));
const structures21=inspectStructures(generic19.graph,raw19,pack19.collections);
check("V21 real collections and membership accounting",()=>{assert.equal(structures21.summary.collections,52);assert.equal(structures21.summary.memberships,227);assert.equal(structures21.summary.automatic_relations,0);});
const cw22=JSON.parse(read(resolve(here,"CROSSWALK_TASSONOMICO_GLOBALE_A7_2026-11-28.json"),"725c6889cb4dcc3cf6f08b376b5b8ac54e882f51"));
const tax22=reconcileTaxonomy(g650,cw22,rulesV2);
check("V22 archived crosswalk and scope HOLD preserved",()=>{assert.equal(tax22.summary.groups,cw22.groups.length);assert.equal(tax22.summary.held_groups,2);assert.equal(tax22.summary.automatic_equivalences,0);});
const packets23=makeReviewPackets({run:batch13.runs.find(r=>r.lot===3),raw:raw19,identity:hints20,structure:structures21,crosswalk:tax22});
check("V23 complete individually addressable review packets",()=>{assert.equal(packets23.rows.length,500);assert.equal(new Set(packets23.rows.map(r=>r.packet_digest)).size,500);assert.equal(packets23.summary.proposals,118);assert.ok(packets23.rows.every(r=>r.decision===null&&r.reviewer===null&&r.evidence.length===0));});
for(const [name,value] of Object.entries({"structure-review-v21":structures21,"taxonomy-crosswalk-v22":tax22,"review-packets-v23":packets23}))writeFileSync("audit-output/"+name+".json",JSON.stringify(value,null,2)+"\n");
report.pipeline_v21=structures21.summary;report.pipeline_v22=tax22.summary;report.pipeline_v23=packets23.summary;
console.log("STRUCTURE_V21 "+JSON.stringify(report.pipeline_v21));console.log("CROSSWALK_V22 "+JSON.stringify(report.pipeline_v22));console.log("PACKETS_V23 "+JSON.stringify(report.pipeline_v23));
check("V24 pending RAW rule hints remain unbound",()=>assert.ok(testCumulative()));
const draft24=draftLot({spec:{lot:3,start:1001,end:1500,records:500},raw:raw19,previous:[prevV2],ledger:ledger03,graph:g650,registry:rulesV2});
check("V24 real proposal replay",()=>assert.deepEqual(draft24.run.overlay,proposedV3));
const collections25=collectionCandidates([{lot:2,raw:prevV2},{lot:3,raw:raw19}]),taxonomy26=cumulativeTaxonomy(batch13.runs,tax22),groups27=groupReview(batch13.runs),payload28=fullMusicalScale(true),scale28=payload28.summary;
check("V25 cross-lot collection evidence",()=>{assert.equal(collections25.summary.records,1000);assert.equal(collections25.summary.automatic_relations,0);});
check("V26 exact facet conservation",()=>assert.equal(taxonomy26.summary.facets,work16.summary.facets));
check("V27 signal conservation",()=>assert.equal(groups27.summary.signals,batch13.runs.reduce((n,r)=>n+r.reviewQueue.reduce((m,q)=>m+q.signals.length,0),0)));
check("V28 full musical scale",()=>{assert.equal(scale28.records,7412);assert.equal(scale28.links,22236);assert.equal(scale28.production_promotion,false);});
for(const [version,value] of [[24,draft24],[25,collections25],[26,taxonomy26],[27,groups27],[28,{summary:scale28}]]){
 report["pipeline_v"+version]=value.summary;writeFileSync("audit-output/cumulative-v"+version+".json",JSON.stringify(value,null,2)+"\n");console.log("CUMULATIVE_V"+version+" "+JSON.stringify(value.summary));
}
const semantics29=semanticAudit(g650),synthetic29=semanticAudit(payload28.graph);
check("V29 full scale semantic audit",()=>{assert.equal(synthetic29.summary.issues,0);assert.equal(synthetic29.summary.cycle_blocked,0);assert.equal(synthetic29.summary.edges,22236);});
const collisions30=collisionAudit(g650,[{lot:2,raw:prevV2},{lot:3,raw:raw19}]);
check("V30 cumulative collision evidence",()=>{assert.equal(collisions30.summary.records,1000);assert.equal(collisions30.summary.automatic_merges,0);});
const recordRegistry31=JSON.parse(readFileSync(resolve(here,"PIPELINE_RECORD_DECISIONS.json"),"utf8")),decisions31=recordDecisionCoverage(recordRegistry31,packets23);
check("V31 record decisions fail closed",()=>{assert.ok(testGuardedCatalog(packets23.rows[0]));assert.equal(decisions31.summary.records,500);assert.equal(decisions31.summary.exact_decisions,0);assert.equal(decisions31.summary.registry_entries,0);});
const plan33=catalogPlan({closedPrefix:2});
check("V33 catalog stops at open lot",()=>{assert.equal(plan33.summary.blocked_lot,3);assert.equal(plan33.summary.locked_lots,12);assert.equal(plan33.summary.extraction_performed,false);});
let browser32;try{browser32=await auditBrowserContract(payload28.graph,payload28.contract,{syntheticScale:true});}catch(e){browser32={status:"BLOCKED",error:String(e.stack||e)};}
writeFileSync("audit-output/full-browser-v32.json",JSON.stringify(browser32,null,2)+"\n");
const browserSummary32={synthetic:true,records:7412,status:browser32.status,reports:browser32.reports?.map(x=>({pass:x.pass,fail:x.fail,requested_size:x.requested_size,error:x.error})),production_promotion:false};
check("V32 full synthetic Chromium source contract",()=>{assert.equal(browser32.status,"PASS_BROWSER_SMOKE_NOT_MANUAL_ACCEPTANCE");assert.equal(browser32.reports.length,2);assert.ok(browser32.reports.every(x=>x.fail===0&&x.pass>=7412));});
for(const [v,value] of [[29,{summary:{...semantics29.summary,synthetic_issues:synthetic29.summary.issues,synthetic_cycle_blocked:synthetic29.summary.cycle_blocked},real:semantics29,synthetic:synthetic29}],[30,collisions30],[31,decisions31],[32,{summary:browserSummary32}],[33,plan33]]){
 report["pipeline_v"+v]=value.summary;writeFileSync("audit-output/guarded-v"+v+".json",JSON.stringify(value,null,2)+"\n");console.log("GUARDED_V"+v+" "+JSON.stringify(value.summary));
}
const dossiers34=composerDossiers(packets23),precedents35=taxonomyPrecedents(packets23,registry17),exceptions36=exceptionQueue(packets23),exchange37=exportExchange(packets23,recordRegistry31);
check("V34 composer dossier conservation",()=>{assert.equal(dossiers34.summary.records,500);assert.equal(dossiers34.summary.facets,packets23.summary.facets);assert.equal(dossiers34.summary.proposals,118);});
check("V35 taxonomy precedent isolation",()=>{assert.equal(precedents35.summary.proposals,118);assert.equal(precedents35.summary.automatic_approvals,0);});
check("V36 archived HOLD preserved",()=>{assert.equal(exceptions36.summary.holds,5);assert.equal(exceptions36.summary.automatic_resolutions,0);});
check("V37 review exchange roundtrip and tamper rejection",()=>assert.ok(testExchange(packets23)));
const import37=importExchange(packets23,recordRegistry31,exchange37,exchange37),bench38=benchmarkWorkbench(packets23,recordRegistry31,registry17);
check("V37 no fabricated decisions",()=>assert.equal(import37.summary.imported,0));
check("V38 deterministic editorial benchmarks",()=>{assert.equal(bench38.summary.stages,4);assert.equal(bench38.summary.deterministic,true);});
for(const [v,value] of [[34,dossiers34],[35,precedents35],[36,exceptions36],[37,{summary:import37.summary,template:exchange37}],[38,bench38]]){
 report["pipeline_v"+v]=value.summary;writeFileSync("audit-output/editorial-v"+v+".json",JSON.stringify(value,null,2)+"\n");console.log("EDITORIAL_V"+v+" "+JSON.stringify(value.summary));
}
const set40=batch13.runs.find(r=>r.lot===3).overlay,tax40=taxonomyExchange(set40,registry17),import40=importTaxonomy(set40,registry17,tax40,tax40);
check("V40 individual taxonomy exchange",()=>{assert.ok(testTaxExchange(set40,registry17,g650));assert.equal(import40.summary.imported,0);});
const regression41=reviewRegression(g650,structuredClone(g650));
check("V41 review regression baseline",()=>{assert.equal(regression41.new_issues,0);assert.equal(regression41.preserved_nodes,g650.nodes.length);});
const resume42=JSON.parse(readFileSync("audit-output/source-resume-v15.json","utf8")),progress42=progressReport({packets:packets23,recordTemplate:exchange37,taxTemplate:tax40,source:resume42,dossiers:dossiers34,exceptions:exceptions36,plan:plan33});
check("V42 honest progress",()=>{assert.equal(progress42.summary.records,500);assert.equal(progress42.summary.proposal_pending,118);assert.equal(progress42.summary.record_pending,500);assert.equal(progress42.summary.source_urls_pending,219);assert.equal(progress42.next_lot_allowed,false);});
const bundle43="audit-output/review-console-v43";mkdirConsole(bundle43,{recursive:true});
for(const [name,value] of Object.entries({"packets":packets23,"proposal-set":set40,"record-template":exchange37,"taxonomy-template":tax40,"progress":progress42}))writeFileSync(bundle43+"/"+name+".json",JSON.stringify(value,null,2)+"\n");
writeFileSync(bundle43+"/index.html",renderReviewHTML({packets:packets23,recordTemplate:exchange37,taxTemplate:tax40,progress:progress42}));
const reports39=await testReviewBrowser(bundle43+"/index.html");
report.pipeline_v39={records:packets23.rows.length,proposals:tax40.rows.length,browser:reports39,production_promotion:false};
report.pipeline_v40=import40.summary;report.pipeline_v41=regression41;report.pipeline_v42=progress42.summary;
report.pipeline_v43={bundle_files:6,blocked_lot:plan33.summary.blocked_lot,next_lot_allowed:false,production_promotion:false};
for(let v=39;v<=43;v++)console.log("CONSOLE_V"+v+" "+JSON.stringify(report["pipeline_v"+v]));
check("V39 browser review interface",()=>assert.ok(reports39.length===2&&reports39.every(r=>r.pass)));
check("base unchanged",()=>assert.equal(JSON.stringify(base),before));
}catch(e){report.checks.push({name:"execution",pass:false,detail:String(e.stack||e)});}
report.pass=report.checks.filter(c=>c.pass).length;report.fail=report.checks.length-report.pass;report.status=report.fail?"FAIL":"PASS_STRUCTURAL_PREVIEW_NOT_GUI_CERTIFIED";
writeFileSync("flaminio-a400-ci-report.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));if(report.fail)process.exitCode=1;
