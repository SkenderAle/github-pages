// A530: compare original links to the author's current public guide index.
// Nine sequential requests maximum; no per-guide crawling, no mutation of source URLs.
export async function auditGuideIndexesA530(ledger){
 const grouped=new Map();
 for(const r of ledger.rows){const u=new URL(r.provenance.link_spiegazione),slug=u.pathname.match(/^\/Guide\/([^/]+)\//)?.[1];if(!slug||!/^[A-Za-z]+$/.test(slug))throw Error("Unexpected path "+r.source_id);if(!grouped.has(slug))grouped.set(slug,[]);grouped.get(slug).push(r);}
 const canonical=u=>{const a=new URL(u);return a.hostname.toLowerCase().replace(/^www\./,"")+a.pathname+a.search;};
 const decode=s=>s.replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;/gi,"'");
 const results=[],authors=[];
 for(const [slug,rows] of grouped){
  const index="https://www.flaminioonline.it/Guide/"+slug+"-Guide.html";
  try{
   const res=await fetch(index,{signal:AbortSignal.timeout(12000),headers:{"User-Agent":"Musurgia Atlantis source-index audit (9 public index pages)"}});
   if(!res.ok)throw Error("HTTP "+res.status);
   const html=await res.text(),links=new Map();
   for(const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a\s*>/gi)){
    try{const u=new URL(decode(m[1]??m[2]??m[3]),res.url),key=canonical(u.href),label=decode(m[4].replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim());if(!links.has(key))links.set(key,[]);links.get(key).push(label.slice(0,150));}catch{}
   }
   for(const r of rows){const url=r.provenance.link_spiegazione,labels=links.get(canonical(url))||[];results.push({source_id:r.source_id,url,index,status:labels.length?"URL_LISTED_IN_AUTHOR_INDEX":"NOT_LISTED_EXACT_PATH_REVIEW",labels});}
   authors.push({slug,index,http:res.status,records:rows.length,listed:rows.filter(r=>links.has(canonical(r.provenance.link_spiegazione))).length});
  }catch(e){
   authors.push({slug,index,records:rows.length,error:String(e.message||e)});
   for(const r of rows)results.push({source_id:r.source_id,url:r.provenance.link_spiegazione,index,status:"INDEX_FETCH_FAILED_NOT_VERIFIED"});
  }
  await new Promise(resolve=>setTimeout(resolve,350));
 }
 const counts={};for(const r of results)counts[r.status]=(counts[r.status]||0)+1;
 return {status:"INDEX_MEMBERSHIP_ONLY_NOT_GUIDE_CONTENT",scope:"Nine author-index requests; exact case-sensitive path (scheme and www normalized); does not certify page availability or scope.",records:results.length,distinct_urls:new Set(results.map(r=>r.url)).size,counts,authors,rows:results};
}
