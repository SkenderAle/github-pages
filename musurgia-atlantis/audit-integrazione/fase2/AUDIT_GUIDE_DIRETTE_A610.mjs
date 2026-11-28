// A560: bounded one-pass check of public guides for exceptional source scope.
// No source page body is retained; no musical identity is inferred from a substring.
export async function auditDirectGuidesA610(bindings,ledger,previous,offset=0,limit=60){
 const raw=new Map(ledger.rows.map(r=>[r.source_id,r]));
 const seen=new Set(previous.pages.filter(p=>p.http===200).map(p=>p.url));
 const residual=[...new Set(bindings.rows.map(r=>r.url))].filter(u=>!seen.has(u)).sort();
 if(!Number.isInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>60)throw Error("Invalid tranche");
 const selected=new Set(residual.slice(offset,offset+limit));
 const groups=new Map();
 for(const r of bindings.rows){if(!selected.has(r.url))continue;if(!groups.has(r.url))groups.set(r.url,[]);groups.get(r.url).push(r);}
 const entities=s=>String(s).replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>{try{return String.fromCodePoint(n[0].toLowerCase()==="x"?parseInt(n.slice(1),16):Number(n))}catch{return " "}}).replace(/&([a-z]+);/gi,(m,n)=>({amp:"&",quot:'"',apos:"'",nbsp:" ",aacute:"á",agrave:"à",eacute:"é",egrave:"è",iacute:"í",igrave:"ì",oacute:"ó",ograve:"ò",uacute:"ú",ugrave:"ù",auml:"ä",ouml:"ö",uuml:"ü",szlig:"ß",rsquo:"'",lsquo:"'",ndash:"-",mdash:"-"}[n.toLowerCase()]??" "));
 const plain=s=>entities(String(s).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
 const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/ß/g,"ss").replace(/[^\p{L}\p{N}]/gu,"");
 const title=s=>norm(String(s??"").replace(/^\s*(?:n\.\s*)?\d+[.,)]?\s+/i,"").replace(/\s*\([^)]*\)\s*$/,""));
 const pages=[],rows=[];
 for(const [url,list] of groups){
  let u;try{u=new URL(url);if(u.protocol!=="https:"||u.hostname!=="www.flaminioonline.it"||!u.pathname.startsWith("/Guide/"))throw Error("URL outside scope");
   const res=await fetch(url,{signal:AbortSignal.timeout(9000),headers:{"User-Agent":"Musurgia Atlantis bounded source-scope audit"},redirect:"follow"});if(!res.ok)throw Error("HTTP "+res.status);
   const dest=new URL(res.url);if(!["flaminioonline.it","www.flaminioonline.it"].includes(dest.hostname))throw Error("Unexpected redirect");
   const bytes=await res.arrayBuffer();if(bytes.byteLength>2000000)throw Error("Page size limit");
   let html=new TextDecoder("utf-8").decode(bytes);const charset=html.match(/charset\s*=\s*["']?([\w-]+)/i)?.[1];if(charset&&/1252|8859/i.test(charset))html=new TextDecoder("windows-1252").decode(bytes);
   const pageTitle=plain(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"");
   const body=plain(html),bodyNorm=norm(body),headingNorm=norm(pageTitle);
   pages.push({url,final_url:res.url,http:res.status,page_title:pageTitle,bytes:bytes.byteLength,rows:list.length});
   for(const r of list){
    const p=raw.get(r.source_id)?.provenance||{},names=[r.target_title,r.original_title,p.parte].filter(Boolean).map(title).filter(t=>t.length>=4);
    const titleHit=names.some(t=>bodyNorm.includes(t)),headingHit=names.some(t=>headingNorm.includes(t));
    const catalog=String(r.catalogue||"").trim(),catalogHit=catalog?bodyNorm.includes(norm(catalog)):null;
    const indexHit=r.index_labels.filter(x=>norm(x).length>12).some(x=>bodyNorm.includes(norm(x)));
    rows.push({source_id:r.source_id,url,disposition:r.disposition,guide_scope:r.guide_scope,expected_title:r.target_title||r.original_title,catalogue:catalog,page_title:pageTitle,body_title_match:titleHit,heading_title_match:headingHit,catalogue_literal_match:catalogHit,index_label_literal_match:indexHit,status:r.disposition==="HOLD"?"HOLD_PRESERVED":titleHit?"TITLE_PRESENT_IN_GUIDE_REVIEW_SCOPE":"GUIDE_CONTENT_SCOPE_REVIEW",manual_identity:false});
   }
  }catch(e){pages.push({url,rows:list.length,error:String(e.message||e)});for(const r of list)rows.push({source_id:r.source_id,url,disposition:r.disposition,guide_scope:r.guide_scope,status:"FETCH_FAILED_NOT_VERIFIED",manual_identity:false});}
  await new Promise(r=>setTimeout(r,250));
 }
 const counts={};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;
 return {status:"DIRECT_GUIDE_SCREENING_NOT_IDENTITY_CERTIFICATION",scope:"Residual URLs, sorted, bounded sequential tranche; literal screening only.",offset,limit,total_residual:residual.length,selected_urls:groups.size,records:rows.length,successful_urls:pages.filter(p=>p.http===200).length,counts,pages,rows};
}

import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {resolve} from "node:path";
import assert from "node:assert/strict";
const read=(name,sha)=>{const b=readFileSync(new URL(name,import.meta.url));assert.equal(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),sha);return JSON.parse(b);};
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
const b=read("LOTTO03_A540_BINDINGS_FONTI_500_2026-11-28.json","7cbf1832a202ed72eff5a609a964414e501c232e");
const l=read("LOTTO03_A250_LEDGER_REVISIONE_500_2026-11-28.json","6f83de85543dc18fa0ceccd1b9651b19bacfe8de");
const p=read("LOTTO03_A560_GUIDE_DIRETTE_RISULTATI_2026-11-28.json","4f141d379afc51cf7e91028ed3bc6536698e0d63");
const result=await auditDirectGuidesA610(b,l,p,Number(process.argv[2]??0),60);assert.equal(result.total_residual,339);console.log("A610_RESULT "+JSON.stringify(result));if(result.successful_urls!==result.selected_urls)process.exitCode=1;
}
