// V19: generic documentary and candidate graph assembly. All musical claims remain preview-only.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {deriveAppendPatch,applyAppendPatch} from "./PIPELINE_CUMULATIVE_PATCH.mjs";
import {buildBrowserContract} from "./PIPELINE_BROWSER_CONTRACT.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const layerFor=lot=>"flaminio_lot"+String(lot).padStart(2,"0");
const dispositions=new Set(["REVIEW_PENDING","HOLD","IDENTITY_CANDIDATE","REUSE_CANDIDATE","HOLDOUT_EXCLUDED"]);
const normalize=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const orderedName=s=>normalize(s).split(" ").filter(Boolean).sort().join(" ");
const addIndex=(m,k,v)=>{if(!k)return;if(!m.has(k))m.set(k,new Set());m.get(k).add(v);};
export function makeDocumentary(lot,raw){
 assert.ok(Number.isInteger(lot)&&lot>=1&&lot<=15);
 const start=(lot-1)*500+1,end=Math.min(lot*500,7412),layer=layerFor(lot);
 assert.equal(raw.records.length,end-start+1);
 const seen=new Set();
 const nodes=raw.records.map((r,i)=>{
  const p=r.original_csv;assert.equal(r.position,start+i);assert.equal(p.posizione_linkati,String(r.position));assert.equal(p.lotto,String(lot));
  assert.match(r.source_id,/^flaminio:excel:\d+$/);assert.equal(p.id_sorgente,r.source_id);assert.equal(r.source_id,"flaminio:excel:"+p.riga_excel);assert.ok(!seen.has(r.source_id));seen.add(r.source_id);
  const u=new URL(p.link_spiegazione);assert.ok(["https:","http:"].includes(u.protocol)&&["www.flaminioonline.it","flaminioonline.it"].includes(u.hostname)&&!u.username&&!u.password);
  assert.equal(typeof p.brano_originale,"string");assert.equal(typeof p.compositore,"string");
  return {id:"flaminio::"+r.source_id,name:p.brano_originale,category:"documentazione",visibility:"documentary",layer,subtype:"source_record_not_certified_work",provenance:[{layer,original_id:r.source_id,payload:structuredClone(p)}]};
 });
 return {nodes,links:[]};
}
export function pendingLedger(raw){return {rows:raw.records.map(r=>({source_id:r.source_id,provenance:structuredClone(r.original_csv),disposition:"REVIEW_PENDING"}))};}
export function assembleLot({base,lot,raw,ledger=pendingLedger(raw),package:pkg={},mode="off"}){
 if(mode==="off")return base;assert.equal(mode,"isolated-audit-preview");
 const before=hash(base),doc=makeDocumentary(lot,raw),docs=new Map(doc.nodes.map(n=>[n.provenance[0].original_id,n])),lm=new Map(ledger.rows.map(r=>[r.source_id,r]));
 assert.equal(lm.size,ledger.rows.length);assert.equal(lm.size,docs.size);
 for(const [id,n] of docs){const l=lm.get(id);assert.ok(l&&dispositions.has(l.disposition));assert.deepEqual(l.provenance,n.provenance[0].payload);}
 const nodes=new Map(base.nodes.map(n=>[n.id,n])),edges=new Set(base.links.map(e=>e.id)),newNodes=[],newLinks=[],sourceIds=new Set();
 assert.equal(nodes.size,base.nodes.length);assert.equal(edges.size,base.links.length);
 for(const n of base.nodes)if(n.category==="documentazione")for(const q of n.provenance||[]){if(q.original_id)sourceIds.add(q.original_id);}
 for(const id of docs.keys())assert.ok(!sourceIds.has(id),"duplicate documentary source "+id);
 const addNode=n=>{assert.ok(!nodes.has(n.id),"node collision "+n.id);nodes.set(n.id,n);newNodes.push(n);};
 const addEdge=e=>{assert.ok(!edges.has(e.id),"edge collision "+e.id);edges.add(e.id);newLinks.push(e);};
 for(const n of doc.nodes)addNode(n);
 const works=new Map(),reuses=new Set(),collections=new Set(),layer=layerFor(lot);
 for(const n0 of pkg.works||[]){
  const n=structuredClone(n0);assert.equal(n.category,"opere");assert.equal(n.visibility,"preview_only");
  const q=n.provenance?.[0];assert.ok(q&&n.provenance.length===1&&lm.get(q.original_id)?.disposition==="IDENTITY_CANDIDATE"&&!works.has(q.original_id));
  assert.deepEqual(q.payload,lm.get(q.original_id).provenance);works.set(q.original_id,n.id);addNode({...n,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});
 }
 for(const n0 of pkg.collections||[]){const n=structuredClone(n0);assert.equal(n.category,"opere");assert.equal(n.visibility,"preview_only");assert.ok(!(n.provenance||[]).some(q=>docs.has(q.original_id)),"collection cannot masquerade as source work");collections.add(n.id);addNode({...n,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});}
 for(const n0 of pkg.taxonomy||[]){const n=structuredClone(n0);assert.equal(n.category,"generi_forme");assert.equal(n.visibility,"preview_only");addNode({...n,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});}
 for(const n0 of pkg.authorities||[]){const n=structuredClone(n0);assert.equal(n.visibility,"preview_only");assert.ok(!n.category||n.category==="persone");addNode({...n,category:"persone",visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});}
 const redirect=id=>base.semantic_a7?.redirect?.[id]||id;
 const musical=new Set(newNodes.filter(n=>n.visibility==="musical").map(n=>n.id));
 for(const e0 of pkg.edges||[]){const e=structuredClone(e0);assert.equal(e.status,"PROPOSED_NOT_ACTIVE");assert.notEqual(e.active,true);assert.notEqual(e.relation,"riferimento_documentario");const s=redirect(e.source),t=redirect(e.target);assert.ok(musical.has(s)||musical.has(t),"no unrelated base-to-base edge");addEdge({...e,source:s,target:t,visibility:"musical",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});}
 for(const r of pkg.reuses||[]){const d=docs.get(r.source_id),t=redirect(r.target_id);assert.ok(d&&lm.get(r.source_id)?.disposition==="REUSE_CANDIDATE"&&!reuses.has(r.source_id));assert.equal(nodes.get(t)?.category,"opere");assert.deepEqual(r.provenance,lm.get(r.source_id).provenance);reuses.add(r.source_id);addEdge({id:layer+"::preview:documentary:"+r.source_id.split(":").pop(),source:d.id,target:t,relation:"riferimento_documentario",visibility:"documentary",quality:"AUDIT_PREVIEW_NOT_CERTIFIED"});}
 for(const l of lm.values()){
  assert.equal(works.has(l.source_id),l.disposition==="IDENTITY_CANDIDATE");
  assert.equal(reuses.has(l.source_id),l.disposition==="REUSE_CANDIDATE");
 }
 if(pkg.node_order){
  const ordered=new Map(newNodes.map(n=>[n.id,n]));assert.equal(pkg.node_order.length,newNodes.length-doc.nodes.length);assert.equal(new Set(pkg.node_order).size,pkg.node_order.length);
  assert.ok(pkg.node_order.every(id=>ordered.get(id)?.visibility==="musical"));
  newNodes.splice(doc.nodes.length,newNodes.length-doc.nodes.length,...pkg.node_order.map(id=>ordered.get(id)));
 }
 const candidate={...base,nodes:[...base.nodes,...newNodes],links:[...base.links,...newLinks]};
 const patch=deriveAppendPatch(base,candidate),graph=applyAppendPatch(base,patch,mode);assert.equal(hash(base),before);
 const bindings=[...(pkg.reuses||[])].map(r=>({source_id:r.source_id,target:redirect(r.target_id)}));
 const contract=buildBrowserContract(graph,[{lot,ledger,bindings}]);assert.equal(contract.rows.length,raw.records.length);
 assert.ok(contract.rows.filter(r=>["REVIEW_PENDING","HOLD","HOLDOUT_EXCLUDED"].includes(r.disposition)).every(r=>r.target===null));
 return {graph,patch,contract,ledger,summary:{lot,records:docs.size,work_candidates:works.size,collections:collections.size,reuses:reuses.size,holds:ledger.rows.filter(r=>r.disposition==="HOLD").length,pending:ledger.rows.filter(r=>r.disposition==="REVIEW_PENDING").length,added_nodes:newNodes.length,added_edges:newLinks.length,automatic_merges:0,production_promotion:false}};
}
// Names and titles are search keys, not identity proof. Exact token-order variants also remain advisory.
export function identitySuggestions(graph,raw){
 const names=new Map(),titles=new Map(),source=new Map(),auth=new Map();
 for(const n of graph.nodes){if(n.category==="persone"){for(const name of [n.name,...(Array.isArray(n.aliases)?n.aliases.filter(a=>typeof a==="string"):[])])addIndex(names,orderedName(name),n.id);}if(n.category==="opere"&&n.visibility!=="documentary"){addIndex(titles,normalize(n.name),n.id);for(const q of n.provenance||[])addIndex(source,q.original_id,n.id);}}
 for(const e of graph.links)if(["compone","elabora_melodia_tradizionale","contribuisce_alla_composizione"].includes(e.relation))addIndex(auth,e.target,e.source);
 const rows=raw.records.map(r=>{const p=r.original_csv,people=[...(names.get(orderedName(p.compositore))||[])].sort(),same=[...(titles.get(normalize(p.brano_originale))||[])].sort(),existing=[...(source.get(r.source_id)||[])].sort();return {source_id:r.source_id,authority_candidates:people,work_title_candidates:same.map(id=>({id,authority_overlap:[...(auth.get(id)||[])].filter(a=>people.includes(a))})),same_source_candidates:existing,status:"REVIEW_REQUIRED",automatic_merge:false};});
 return {schema:"atlantis-identity-suggestions-v1",rows,summary:{records:rows.length,authority_unique:rows.filter(x=>x.authority_candidates.length===1).length,authority_ambiguous:rows.filter(x=>x.authority_candidates.length>1).length,authority_unresolved:rows.filter(x=>!x.authority_candidates.length).length,work_title_matches:rows.filter(x=>x.work_title_candidates.length).length,automatic_merges:0}};
}
export function syntheticCatalogTest(){
 let graph={nodes:[],links:[],counts:{nodes:0,links:0}},lots=[],total=0;
 for(let lot=1;lot<=15;lot++){
  const start=(lot-1)*500+1,n=Math.min(500,7412-start+1);
  const raw={records:Array.from({length:n},(_,i)=>{const position=start+i,source_id="flaminio:excel:"+position;return {source_id,position,original_csv:{compositore:"Synthetic fixture",brano_originale:"Fixture "+position,link_spiegazione:"https://www.flaminioonline.it/Guide/fixture-"+position+".html",id_sorgente:source_id,riga_excel:String(position),posizione_linkati:String(position),lotto:String(lot)}};})};
  const prev=graph,result=assembleLot({base:graph,lot,raw,mode:"isolated-audit-preview"});graph=result.graph;lots.push({lot,ledger:result.ledger});total+=n;
  assert.equal(prev.nodes.length,total-n);assert.equal(graph.nodes.length,total);assert.equal(graph.links.length,0);
  assert.throws(()=>assembleLot({base:graph,lot,raw,mode:"isolated-audit-preview"}));
 }
 const contract=buildBrowserContract(graph,lots);assert.equal(contract.rows.length,7412);assert.ok(contract.rows.every(r=>r.target===null&&r.disposition==="REVIEW_PENDING"));return {synthetic:true,lots:15,records:total,nodes:graph.nodes.length,links:graph.links.length,contract_rows:contract.rows.length,production_promotion:false};
}
