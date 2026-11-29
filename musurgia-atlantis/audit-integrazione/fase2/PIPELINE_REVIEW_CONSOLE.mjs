// V39–V43: offline editorial review, exact decision exchange, regression, progress.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {appendDecision,validateRegistry,compileReview} from "./PIPELINE_DECISION_HISTORY.mjs";
import {importExchange} from "./PIPELINE_EDITORIAL_WORKBENCH.mjs";
import {semanticAudit} from "./PIPELINE_GUARDED_CATALOG.mjs";
const hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const read=p=>JSON.parse(readFileSync(p,"utf8")),exec=promisify(execFile);
export function taxonomyExchange(set,registry){
 const latest=validateRegistry(registry),setHash=hash(set.proposals);
 const body={schema:"atlantis-taxonomy-exchange-v1",scope:"AUDIT_ONLY",lot:set.lot,graph_digest:set.base_graph_digest,proposal_set_digest:setHash,registry_digest:hash(registry),rows:set.proposals.map(p=>{
  const digest=hash(p),key=hash([set.lot,set.base_graph_digest,setHash,digest]);
  return {id:p.id,proposal_digest:digest,supersedes:latest.get(key)?.entry_digest??null,decision:null,reviewer:null,reason:null,evidence:[]};
 })};
 assert.equal(new Set(body.rows.map(r=>r.id)).size,body.rows.length);assert.equal(compileReview(set,registry).rows.length,body.rows.filter(r=>r.supersedes).length);
 return {...body,exchange_digest:hash(body)};
}
export function importTaxonomy(set,registry,template,completed){
 assert.deepEqual(template,taxonomyExchange(set,registry));
 assert.deepEqual(Object.keys(completed).sort(),Object.keys(template).sort());
 for(const k of Object.keys(template).filter(k=>k!=="rows"))assert.deepEqual(completed[k],template[k]);
 assert.equal(completed.rows.length,template.rows.length);
 let next=structuredClone(registry),imported=0;
 for(const [i,row] of completed.rows.entries()){
  const b=template.rows[i];assert.deepEqual(Object.keys(row).sort(),Object.keys(b).sort());
  for(const k of ["id","proposal_digest","supersedes"])assert.equal(row[k],b[k]);
  if(row.decision===null){assert.deepEqual(row,b);continue;}
  next=appendDecision(next,set,{...row,base_graph_digest:set.base_graph_digest,proposals_digest:template.proposal_set_digest});imported++;
 }
 validateRegistry(next);return {registry:next,summary:{proposals:template.rows.length,imported,automatic_approvals:0,production_promotion:false}};
}
export function reviewRegression(before,after,allowed=[]){
 const nm=new Map(after.nodes.map(n=>[n.id,n])),em=new Map(after.links.map(e=>[e.id,e])),old=new Set(before.links.map(e=>e.id)),expected=new Map(allowed.map(e=>[e.id,e]));
 assert.equal(nm.size,after.nodes.length);assert.equal(em.size,after.links.length);assert.equal(expected.size,allowed.length);
 assert.equal(after.nodes.length,before.nodes.length);for(const n of before.nodes)assert.deepEqual(nm.get(n.id),n);
 for(const e of before.links)assert.deepEqual(em.get(e.id),e);
 const added=after.links.filter(e=>!old.has(e.id));assert.equal(added.length,expected.size);
 for(const e of added){assert.deepEqual(e,expected.get(e.id));assert.notEqual(e.active,true);assert.equal(e.visibility,"musical");}
 const a=semanticAudit(before),b=semanticAudit(after),issues=new Set(a.issues.map(hash)),introduced=b.issues.filter(i=>!issues.has(hash(i)));
 assert.equal(introduced.length,0);for(const k of Object.keys(b.hierarchies)){const oldBlocked=new Set(a.hierarchies[k].blocked_by_cycle);assert.ok(b.hierarchies[k].blocked_by_cycle.every(id=>oldBlocked.has(id)));}
 return {preserved_nodes:before.nodes.length,preserved_edges:before.links.length,added:added.length,new_issues:0,automatic_promotion:false};
}
export function progressReport({packets,recordTemplate,taxTemplate,source,dossiers,exceptions,plan}){
 const total=packets.rows.length,recordsReviewed=recordTemplate.rows.filter(r=>r.supersedes!==null).length,taxReviewed=taxTemplate.rows.filter(r=>r.supersedes!==null).length;
 assert.equal(recordTemplate.rows.length,total);assert.equal(taxTemplate.rows.length,packets.summary.proposals);
 return {schema:"atlantis-editorial-progress-v1",summary:{lot:packets.lot,records:total,record_decisions:recordsReviewed,record_pending:total-recordsReviewed,proposals:taxTemplate.rows.length,proposal_decisions:taxReviewed,proposal_pending:taxTemplate.rows.length-taxReviewed,source_urls_pending:source.pending_urls.length,dossiers:dossiers.summary.dossiers,exceptions:exceptions.summary.exceptions,holds:exceptions.summary.holds,blocked_lot:plan.summary.blocked_lot,production_promotion:false},remaining:["SOURCE_SCREENING","INDIVIDUAL_REVIEW","TAXONOMY_REVIEW","FINAL_GRAPH_BINDING","HUMAN_VISUAL_ACCEPTANCE","EDITORIAL_CLOSURE"],next_lot_allowed:false};
}
function browserApp(){
 const d=JSON.parse(document.getElementById("data").textContent),$=id=>document.getElementById(id);
 const templates={record:structuredClone(d.recordTemplate),tax:structuredClone(d.taxTemplate)};
 const records=d.packets.rows.map(p=>({key:p.source_id,p,text:[p.raw.compositore,p.raw.brano_originale,p.source_id].join(" "),families:p.facets.map(x=>x.facet.key)}));
 const tax=d.packets.rows.flatMap(p=>p.proposals.map(x=>({key:x.proposal.id,p,proposal:x.proposal,text:[p.raw.compositore,p.raw.brano_originale,p.source_id,x.proposal.facet,x.proposal.target].join(" "),families:[x.proposal.facet]})));
 const items={record:records,tax};let selected=null;
 const el=(tag,text)=>{let n=document.createElement(tag);n.textContent=text;return n};
 const getRow=x=>templates[$("mode").value].rows.find(r=>(r.source_id||r.id)===x.key);
 function refreshFamilies(){let f=$("family");f.replaceChildren(el("option","Tutte"));f.firstChild.value="";for(const v of [...new Set(items[$("mode").value].flatMap(x=>x.families))].sort()){let o=el("option",v);o.value=v;f.append(o);}}
 function list(){const m=$("mode").value,q=$("search").value.toLowerCase(),pr=$("priority").value,f=$("family").value,found=items[m].filter(x=>x.text.toLowerCase().includes(q)&&(!pr||String(x.p.priority)===pr)&&(!f||x.families.includes(f)));$("count").textContent=found.length+" voci";$("list").replaceChildren();for(const x of found){const b=el("button",(getRow(x).decision?"✓ ":"")+x.text);b.dataset.key=x.key;b.onclick=()=>show(x);$("list").append(b);}}
 function show(x){selected=x;const p=x.p,r=getRow(x);$("heading").textContent=p.raw.brano_originale+" — "+p.raw.compositore;$("details").replaceChildren(el("p",p.source_id+" · priorità "+p.priority+" · "+p.disposition));try{const u=new URL(p.raw.link_spiegazione);if(["https:","http:"].includes(u.protocol)&&["flaminioonline.it","www.flaminioonline.it"].includes(u.hostname)){const a=el("a","Fonte Flaminio originale");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";$("details").append(a);}}catch{}$("details").append(el("pre",JSON.stringify(x.proposal?{proposal:x.proposal,raw:p.raw,identity:p.identity,signals:p.signals}:p,null,2)));$("form").hidden=false;$("decision").replaceChildren();for(const v of ($("mode").value==="record"?["ACCEPT_CANDIDATE_FOR_REVIEW","REJECT_CANDIDATE","HOLD"]:["APPROVE_PREVIEW","REJECT","HOLD"])){const o=el("option",v);o.value=v;$("decision").append(o);}$("decision").value=r.decision||"HOLD";$("reviewer").value=r.reviewer||"";$("reason").value=r.reason||"";$("evidence").value=r.evidence.join("\n");$("status").textContent="";}
 $("form").onsubmit=e=>{e.preventDefault();if(!selected)return;const reviewer=$("reviewer").value.trim(),reason=$("reason").value.trim(),evidence=$("evidence").value.split("\n").map(s=>s.trim()).filter(Boolean);if(!reviewer||!reason||!evidence.length){$("status").textContent="Revisore, motivazione e fonti obbligatori.";return;}Object.assign(getRow(selected),{decision:$("decision").value,reviewer,reason,evidence});$("status").textContent="Bozza individuale registrata; esportare il JSON.";list();};
 $("clear").onclick=()=>{if(!selected)return;Object.assign(getRow(selected),{decision:null,reviewer:null,reason:null,evidence:[]});show(selected);list();};
 $("mode").onchange=()=>{selected=null;$("form").hidden=true;$("details").replaceChildren();$("heading").textContent="Selezionare una voce";refreshFamilies();list();};
 for(const k of ["search","priority","family"])$(k).oninput=list;
 function download(k){const blob=new Blob([JSON.stringify(templates[k],null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="atlantis-"+k+"-review.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 $("downloadRecord").onclick=()=>download("record");$("downloadTax").onclick=()=>download("tax");
 $("progress").textContent=d.progress.summary.records+" schede · "+d.progress.summary.proposals+" proposte · "+d.progress.summary.exceptions+" eccezioni";
 refreshFamilies();list();
 if(location.hash==="#selftest"){
  const out=el("pre","");out.id="review-test";try{
   if($("list").children.length!==records.length)throw Error("records");
   $("list").firstChild.click();$("reviewer").value="SYNTHETIC";$("reason").value="test";$("evidence").value="fixture";$("form").dispatchEvent(new Event("submit",{cancelable:true}));
   if(templates.record.rows.filter(r=>r.decision!==null).length!==1)throw Error("individual record");
   $("clear").click();if(templates.record.rows.some(r=>r.decision!==null))throw Error("clear");
   $("mode").value="tax";$("mode").dispatchEvent(new Event("change"));if($("list").children.length!==tax.length)throw Error("tax");
   $("family").selectedIndex=1;$("family").dispatchEvent(new Event("input"));if(!$("list").children.length)throw Error("family");
   $("list").firstChild.click();$("reviewer").value="SYNTHETIC";$("reason").value="test";$("evidence").value="fixture";$("form").dispatchEvent(new Event("submit",{cancelable:true}));
   if(templates.tax.rows.filter(r=>r.decision!==null).length!==1)throw Error("individual taxonomy");
   out.textContent="PASS";
  }catch(e){out.textContent="FAIL "+e.message;}document.body.append(out);
 }
}
export function renderReviewHTML({packets,recordTemplate,taxTemplate,progress}){
 const data=JSON.stringify({packets,recordTemplate,taxTemplate,progress}).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
 return '<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Atlantis — revisione offline</title><style>body{font:16px system-ui;max-width:1100px;margin:auto;padding:16px;background:#f5f6f8;color:#182536}main{display:grid;grid-template-columns:minmax(210px,1fr) 2fr;gap:16px}section{background:white;padding:16px;border:1px solid #ccd3dc;border-radius:8px}input,select,textarea,button{font:inherit;max-width:100%;box-sizing:border-box;margin:4px 0;padding:7px}textarea{width:100%}label{display:block}button{cursor:pointer}#list{max-height:65vh;overflow:auto}#list button{display:block;width:100%;text-align:left}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px}h1,h2{margin:0 0 12px}@media(max-width:650px){main{display:block}#list{max-height:32vh}section{margin-bottom:12px}}</style><body><h1>Musurgia Atlantis — revisione offline</h1><p>Solo audit. Nessun salvataggio nel grafo o certificazione automatica. Le bozze non esportate si perdono chiudendo la pagina.</p><p id="progress"></p><main><section><label>Tipo di revisione <select id="mode"><option value="record">Schede documentarie</option><option value="tax">Proposte tassonomiche</option></select></label><label>Ricerca <input id="search" placeholder="Autore, titolo, ID, faccetta"></label><label>Priorità <select id="priority"><option value="">Tutte</option><option>1</option><option>2</option><option>3</option></select></label><label>Famiglia tassonomica <select id="family"><option value="">Tutte</option></select></label><p id="count"></p><div id="list"></div></section><section><h2 id="heading">Selezionare una voce</h2><div id="details"></div><form id="form" hidden><label>Decisione individuale <select id="decision"></select></label><label>Revisore <input id="reviewer" required></label><label>Motivazione <textarea id="reason" required></textarea></label><label>Fonti, una per riga <textarea id="evidence" required></textarea></label><button type="submit">Registra questa decisione</button><button type="button" id="clear">Rimuovi bozza</button></form><p id="status" role="status"></p></section></main><button id="downloadRecord">Esporta revisioni schede JSON</button> <button id="downloadTax">Esporta revisioni tassonomia JSON</button><script type="application/json" id="data">'+data+'</script><script>('+browserApp.toString()+')();</script></body></html>';
}
export async function testReviewBrowser(path){
 const bin=process.env.CHROME_BIN||["/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium","/usr/bin/chromium-browser"].find(existsSync);assert.ok(bin,"Chromium missing");
 const reports=[];
 for(const size of ["1280,800","390,844"]){
  const {stdout}=await exec(bin,["--headless","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--window-size="+size,"--virtual-time-budget=3000","--dump-dom",pathToFileURL(resolve(path)).href+"#selftest"],{timeout:60000,maxBuffer:32*1024*1024});
  assert.ok(stdout.includes('<pre id="review-test">PASS</pre>'),"Review UI failed "+size);reports.push({size,pass:true});
 }
 return reports;
}
export function testTaxExchange(set,registry,graph){
 const t=taxonomyExchange(set,registry),done=structuredClone(t);Object.assign(done.rows[0],{decision:"HOLD",reviewer:"SYNTHETIC",reason:"fixture",evidence:["fixture"]});
 const one=importTaxonomy(set,registry,t,done);assert.equal(one.summary.imported,1);assert.equal(compileReview(set,one.registry).rows.length,1);
 assert.throws(()=>importTaxonomy(set,one.registry,t,done));
 const bad=structuredClone(done);bad.rows[0].proposal_digest="wrong";assert.throws(()=>importTaxonomy(set,registry,t,bad));
 assert.equal(reviewRegression(graph,structuredClone(graph)).new_issues,0);
 const changed=structuredClone(graph);changed.nodes[0].name="tampered";assert.throws(()=>reviewRegression(graph,changed));return true;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [mode,bundle,registryFile,completedFile,output]=process.argv.slice(2);
 assert.ok(["record","tax"].includes(mode)&&bundle&&registryFile&&completedFile&&output,"Usage: node PIPELINE_REVIEW_CONSOLE.mjs record|tax bundle-directory registry.json completed.json new-registry.json");
 const registry=read(registryFile),completed=read(completedFile);
 const result=mode==="record"?importExchange(read(resolve(bundle,"packets.json")),registry,read(resolve(bundle,"record-template.json")),completed):importTaxonomy(read(resolve(bundle,"proposal-set.json")),registry,read(resolve(bundle,"taxonomy-template.json")),completed);
 writeFileSync(output,JSON.stringify(result.registry,null,2)+"\n",{flag:"wx"});console.log(JSON.stringify(result.summary));
}
