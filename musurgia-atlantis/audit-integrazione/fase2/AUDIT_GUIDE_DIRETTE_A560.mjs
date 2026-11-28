// A560: bounded one-pass check of public guides for exceptional source scope.
// No source page body is retained; no musical identity is inferred from a substring.
export async function auditDirectGuidesA560(bindings,ledger,homonyms){
 const raw=new Map(ledger.rows.map(r=>[r.source_id,r]));
 const hom=new Set(homonyms.groups.flatMap(g=>g.records.map(r=>r.source_id)));
 const selected=new Set(bindings.rows.filter(r=>r.guide_scope!=="INDEX_TITLE_CONCORDANCE"||r.disposition!=="IDENTITY_CANDIDATE"||hom.has(r.source_id)).map(r=>r.url));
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
 return {status:"DIRECT_GUIDE_SCREENING_NOT_IDENTITY_CERTIFICATION",scope:"Exceptional titles, shared URLs, HOLD, reuse and homonym groups; sequential requests; literal text screening, not score concordance.",selected_urls:groups.size,records:rows.length,successful_urls:pages.filter(p=>p.http===200).length,counts,pages,rows};
}
