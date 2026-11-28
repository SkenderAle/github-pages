// Offline, deterministic, reusable lot preflight; no network and no graph activation.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {basename,resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
const here=dirname(fileURLToPath(import.meta.url)),out=resolve(process.argv[3]||"audit-output");
const read=p=>{assert.equal(basename(p.file),p.file);const b=readFileSync(resolve(here,p.file));assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),p.sha,p.file);return JSON.parse(b)};
const name=process.argv[2]||"PIPELINE_LOT03_MANIFEST.json";assert.equal(basename(name),name);
const m=JSON.parse(readFileSync(resolve(here,name),"utf8")),b=read(m.bindings),l=read(m.ledger);
const ids=new Map(b.rows.map(r=>[r.source_id,r])),ledger=new Map(l.rows.map(r=>[r.source_id,r])),urls=new Set(b.rows.map(r=>r.url));
assert.equal(ids.size,m.records);assert.equal(b.rows.length,m.records);assert.equal(ledger.size,m.records);assert.equal(l.rows.length,m.records);assert.equal(urls.size,m.urls);assert.ok([...ids].every(([id,r])=>ledger.has(id)&&r.disposition===ledger.get(id).disposition));
const pages=new Map(),records=new Map(),exceptions=[];
for(const p of m.prior){const r=read(p);assert.equal(r.records,r.rows.length);assert.equal(r.selected_urls,r.pages.length);assert.equal(r.successful_urls,r.pages.filter(x=>x.http===200).length);for(const page of r.pages){assert.ok(urls.has(page.url),page.url);if(page.http===200){assert.ok(!pages.has(page.url),"duplicate successful URL "+page.url);pages.set(page.url,page);}}for(const row of r.rows){assert.equal(ids.get(row.source_id)?.url,row.url);if(row.status==="FETCH_FAILED_NOT_VERIFIED")continue;assert.ok(!records.has(row.source_id),"duplicate successful row "+row.source_id);assert.ok(pages.has(row.url));records.set(row.source_id,row);if(row.status!=="TITLE_PRESENT_IN_GUIDE_REVIEW_SCOPE")exceptions.push({type:"SOURCE_SCOPE",...row});}}
for(const r of b.rows){if(pages.has(r.url))assert.ok(records.has(r.source_id),"missing row for archived URL "+r.source_id);if(r.disposition==="HOLD")exceptions.push({type:"IDENTITY_HOLD",source_id:r.source_id,url:r.url});}
const remaining=[...urls].filter(u=>!pages.has(u)).sort(),tranches=[];
for(let i=0;i<remaining.length;i+=m.network.maxPerTranche)tranches.push({number:tranches.length+1,urls:remaining.slice(i,i+m.network.maxPerTranche)});
const facets=new Map();for(const t of m.taxonomy){const data=read(t);for(const r of data.rows){assert.ok(ids.has(r.source_id||"flaminio:excel:"+r.id.split(":").pop()));assert.equal(r.active,false);for(const f of r.facets||[]){if(!facets.has(f))facets.set(f,[]);facets.get(f).push(r.id);}for(const note of r.flags||r.notes||[])exceptions.push({type:"TAXONOMY_REVIEW",id:r.id,note});}}
const summary={schema:"atlantis-pipeline-report-v1",lot:m.lot,records:m.records,total_urls:m.urls,checked_urls:pages.size,checked_records:records.size,pending_urls:remaining.length,pending_records:m.records-records.size,tranches:tranches.map(t=>({number:t.number,count:t.urls.length})),facet_keys:facets.size,exception_rows:exceptions.length,network:"OFFLINE_ONLY",lot_status:"OPEN_REQUIRES_HISTORICAL_AND_VISUAL_ACCEPTANCE"};
mkdirSync(out,{recursive:true});for(const [name,obj] of Object.entries({summary,plan:{lot:m.lot,tranches},exceptions,facets:Object.fromEntries(facets)}))writeFileSync(resolve(out,name+".json"),JSON.stringify(obj,null,2)+"\n");console.log("PIPELINE_RESULT "+JSON.stringify(summary));
