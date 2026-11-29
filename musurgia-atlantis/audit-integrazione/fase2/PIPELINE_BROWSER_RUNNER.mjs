// Actual Chromium smoke test on an ephemeral, localhost-only audit view.
// Does not install packages, deploy a page, or alter the public GUI.
import {readFileSync,writeFileSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {createServer} from "node:http";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {candidateQ7BSource} from "./Q7B_CORRETTIVO_TASSONOMIA_A440.mjs";
const exec=promisify(execFile);
export async function auditBrowserContract(db,ledger,{syntheticScale=false}={}){
 const dir=new URL("../",import.meta.url);
 const file="VISTA_DB_FEDERATO_Q7B_CANDIDATO_2026-11-28.html";
 const raw=readFileSync(new URL(file,dir)),sha=createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex");
 if(sha!=="0ab95474072f8abb16be2a5e68d5b1c328df5f23")throw Error("Q7B source pin");
 let html=raw.toString("utf8");
 const start=html.indexOf("const $=id=>document.getElementById(id);"),end=html.indexOf('$("searchEntity").addEventListener("input",showEntityResults);');
 if(start<0||end<=start)throw Error("Q7B boundaries");
 html=html.slice(0,start)+candidateQ7BSource(html.slice(start,end))+"\n"+html.slice(end);
 html=html.replace('<script type="module">','<script type="module">\nimport {buildSourceIndexA510,mountSourcePanelA510,appendSourceLinksA510} from "./PIPELINE_BROWSER_PANEL.mjs";');
 const load="const db=await loadFederatedDatabase();state.db=db;";
 if(!html.includes(load))throw Error("load anchor");
 html=html.replace(load,'const db=await (await fetch("/audit-graph.json")).json();state.db=db;const sourceLedger=await (await fetch("/audit-ledger.json")).json();sourceDataA510=buildSourceIndexA510(db,sourceLedger);sourcePanelA510=mountSourcePanelA510(document.querySelector("main aside"),sourceDataA510,selectRoot);');
 html=html.replace("function showNode(n){","let sourceDataA510,sourcePanelA510;\nfunction showNode(n){");
 html=html.replace('const h=$("detail");h.replaceChildren();\n h.append(make("p",workDisplay(n)','const h=$("detail");h.replaceChildren();if(sourceDataA510)appendSourceLinksA510(h,n,sourceDataA510,id=>sourcePanelA510.showById(id));\n h.append(make("p",workDisplay(n)');
 if(syntheticScale){
  if(ledger.rows.length!==7412||db.nodes.length!==14839||db.links.length!==22236)throw Error("Synthetic scale input mismatch");
  const check='if(db.flaminio_records.length!==500||db.counts.orphan_links!==0)throw Error("Integrità non confermata: lotto o archi incompleti");';
  if(!html.includes(check))throw Error("synthetic integrity anchor");
  html=html.replace(check,'if(sourceLedger.rows.length!==7412||db.nodes.length!==14839||db.links.length!==22236)throw Error("Synthetic scale integrity");');
  html=html.replace('status("500/500 schede · "+db.counts.integrated_people+" identità Mundi–Atlantis · "+db.counts.nodes+" nodi · "+db.counts.links+" archi");','status("SYNTHETIC AUDIT ONLY · "+sourceLedger.rows.length+" schede · "+db.nodes.length+" nodi · "+db.links.length+" archi");');
 }
 const anchor=" showNebula();\n}catch(e){";
 if(!html.includes(anchor))throw Error("startup anchor");
 html=html.replace(anchor,` showNebula();
 const results=[],check=(name,fn)=>{try{const detail=fn();results.push({name,pass:true,detail});}catch(e){results.push({name,pass:false,detail:String(e.message||e)});}},assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const ids=()=>new Set(state.rendered.map(n=>n.id));
 check("real Canvas",()=>{const c=document.querySelector("#graph canvas");assert(c&&c.width>0&&c.height>0&&c.getContext("2d"),"Canvas missing");return [c.width,c.height]});
 check("source contract coverage",()=>{assert(sourceDataA510.index.size===sourceLedger.rows.length,"source count");return sourceLedger.rows.length});
 check("no documentary node rendered",()=>{showNebula();assert(state.rendered.every(n=>n.visibility!=="documentary"),"documentary leak");});
 const sourceCounts={},auditNodeIndex=new Map(db.nodes.map(n=>[n.id,n]));
 for(const item of sourceDataA510.index.values())check("source DOM "+item.id,()=>{
  sourcePanelA510.input.value=item.id;sourcePanelA510.input.dispatchEvent(new Event("input"));
  const buttons=sourcePanelA510.list.querySelectorAll("button");assert(buttons.length===1&&buttons[0].dataset.sourceId===item.id,"exact source search");
  buttons[0].click();const d=sourcePanelA510.detail;assert(d.dataset.sourceId===item.id&&d.querySelector("[data-disposition]")?.dataset.disposition===item.disposition,"source status");
  assert(d.querySelector("a")?.getAttribute("href")===item.url,"URL mismatch");
  assert(JSON.stringify(JSON.parse(d.querySelector("[data-raw]").textContent))===JSON.stringify(item.payload),"RAW mismatch");
  assert((d.querySelector("[data-target]")?.dataset.target||null)===item.target,"target mismatch");
  if(item.target){const scratch=document.createElement("div");appendSourceLinksA510(scratch,auditNodeIndex.get(item.target),sourceDataA510,id=>sourcePanelA510.showById(id));const b=[...scratch.querySelectorAll("button")].find(b=>b.dataset.sourceId===item.id);assert(b,"reverse source access");b.click();assert(sourcePanelA510.detail.dataset.sourceId===item.id,"reverse click");}
  sourceCounts[item.disposition]=(sourceCounts[item.disposition]||0)+1;return item.disposition;
 });
 check("source status totals",()=>{const expected={};for(const r of sourceLedger.rows)expected[r.disposition]=(expected[r.disposition]||0)+1;assert(Object.keys(expected).every(k=>sourceCounts[k]===expected[k]),"source totals");return sourceCounts;});
 const samples=new Map();for(const item of sourceDataA510.index.values())if(item.target&&!samples.has(item.lot+":"+item.disposition))samples.set(item.lot+":"+item.disposition,item);
 for(const [kind,item] of samples)check("actual graph source button "+kind,()=>{sourcePanelA510.showById(item.id);sourcePanelA510.detail.querySelector("[data-target]").click();assert(state.root===item.target,"target selection");const button=[...document.querySelectorAll("#detail [data-source-links] button")].find(b=>b.dataset.sourceId===item.id);assert(button,"source details button missing");button.click();assert(sourcePanelA510.detail.dataset.sourceId===item.id,"back to source");return item.id;});
 const report={scope:"Chromium headless, actual DOM and Canvas2D, no physical device or human visual approval",viewport:[innerWidth,innerHeight],userAgent:navigator.userAgent,pass:results.filter(r=>r.pass).length,fail:results.filter(r=>!r.pass).length,results};
 const out=document.createElement("pre");out.id="audit-browser-a490";out.textContent=JSON.stringify(report);document.body.append(out);
}catch(e){`);
 const bin=process.env.CHROME_BIN||["/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium","/usr/bin/chromium-browser"].find(existsSync);
 if(!bin)return {status:"BLOCKED_BROWSER_BINARY_MISSING"};
 const assets=new Map([["/",["text/html",html]],["/audit-graph.json",["application/json",JSON.stringify(db)]],["/audit-ledger.json",["application/json",JSON.stringify(ledger)]]]);
 for(const f of ["DB_UNIFICATO_MUNDI_ATLANTIS_LOTTO01_2026-11-15.mjs","CONTEXT_INDEX_STAGING_2026-11-28.mjs","COMPAT_GRAPH_STAGING_Q7B_2026-11-28.js","INDICE_CONSULTAZIONE_204_Q5_EVENTO_2026-11-28.json"])assets.set("/"+f,[f.endsWith(".json")?"application/json":"text/javascript",readFileSync(new URL(f,dir))]);
 assets.set("/PIPELINE_BROWSER_PANEL.mjs",["text/javascript",readFileSync(new URL("./PIPELINE_BROWSER_PANEL.mjs",import.meta.url))]);
 const server=createServer((req,res)=>{const a=assets.get(new URL(req.url,"http://127.0.0.1").pathname);if(!a){res.writeHead(404);res.end();return;}res.writeHead(200,{"Content-Type":a[0],"Cache-Control":"no-store"});res.end(a[1]);});
 await new Promise((ok,fail)=>{server.once("error",fail);server.listen(0,"127.0.0.1",ok)});
 try{
 const url="http://127.0.0.1:"+server.address().port+"/",reports=[];
 for(const size of ["1280,800","390,844"]){
  try{
   const {stdout}=await exec(bin,["--headless","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--window-size="+size,"--virtual-time-budget="+(syntheticScale?30000:20000),"--dump-dom",url],{timeout:syntheticScale?150000:90000,maxBuffer:32*1024*1024});
   const m=stdout.match(/<pre id="audit-browser-a490">([\s\S]*?)<\/pre>/);
   if(!m)throw Error("Browser report absent: "+(stdout.match(/id="loadStatus"[^>]*>([^<]*)/)?.[1]||"unknown"));
   const decode=x=>x.replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&");
   reports.push({requested_size:size,...JSON.parse(decode(m[1]))});
  }catch(e){reports.push({requested_size:size,fail:1,error:String(e.message||e).slice(0,1500)});}
 }
 return {status:reports.every(r=>r.fail===0)?"PASS_BROWSER_SMOKE_NOT_MANUAL_ACCEPTANCE":"BLOCKED_BROWSER_SMOKE",source_blob:sha,reports};
 }finally{await new Promise(ok=>server.close(ok));}
}
