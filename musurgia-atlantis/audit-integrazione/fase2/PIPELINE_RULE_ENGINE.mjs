import assert from "node:assert/strict";
const txt=x=>String(x??"").trim();
const norm=x=>txt(x).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ").trim();
const titleKey=x=>norm(x).replace(/[^\p{L}\p{N}]+/gu," ").trim();
const catalogue=x=>norm(x).replace(/\bop\.\s*/g,"op ").replace(/\bwoo\.?\s*/g,"woo ").replace(/\s+/g," ").trim();
const organico=x=>txt(x).match(/Organico(?: prima versione)?:\s*(.*?)(?= Composizione:| Edizione:| Prima esecuzione:| Dedica:|$)/i)?.[1]||"";
const bucket=(map,key,value)=>{if(!key)return;if(!map.has(key))map.set(key,[]);map.get(key).push(value);};
export function screenLot({raw,previous,ledger,graph,registry,curated=[]}){
 const before=JSON.stringify(raw),lm=new Map(ledger.rows.map(r=>[r.source_id,r]));
 const graphIds=new Map(graph.nodes.map(n=>[n.id,n]));assert.equal(graphIds.size,graph.nodes.length);
 const all=[...previous.flatMap(x=>x.records),...raw.records], seen=new Set(),byTitle=new Map(),byNum=new Map(),byURL=new Map();
 for(const r of all){assert.ok(!seen.has(r.source_id),"duplicate RAW source ID");seen.add(r.source_id);const p=r.original_csv;assert.equal(p.id_sorgente,r.source_id);assert.equal(Number(p.posizione_linkati),r.position);assert.equal(r.source_id,"flaminio:excel:"+p.riga_excel);
  const a=titleKey(p.compositore),t=titleKey(p.brano_originale),n=catalogue(p.numero_originale);if(a&&t)bucket(byTitle,a+"|"+t,r.source_id);if(a&&n)bucket(byNum,a+"|"+n,r.source_id);bucket(byURL,txt(p.link_spiegazione),r.source_id);
 }
 const workTitle=new Map(),authors=new Map(),graphSource=new Map();
 for(const e of graph.links)if(["compone","elabora_melodia_tradizionale"].includes(e.relation))bucket(authors,e.target,e.source);
 for(const n of graph.nodes.filter(n=>n.category==="opere")){bucket(workTitle,titleKey(n.name),n.id);for(const p of n.provenance||[])if(p.original_id)bucket(graphSource,p.original_id,n.id);}
 const compiled=registry.rules.map(r=>({...r,re:new RegExp(r.pattern,"i")}));
 const rows=[],reviews=[];
 for(const r of raw.records){const p=r.original_csv,l=lm.get(r.source_id);assert.ok(l&&JSON.stringify(l.provenance)===JSON.stringify(p),"RAW mismatch "+r.source_id);
  const a=titleKey(p.compositore),t=titleKey(p.brano_originale),n=catalogue(p.numero_originale),org=organico(p.dettagli_originali),workIds=new Set(graphSource.get(r.source_id)||[]),role=graph.links.some(e=>workIds.has(e.target)&&e.relation==="elabora_melodia_tradizionale")?"elabora_melodia_tradizionale":"",fields={organico:norm(org),title:norm(p.brano_originale),heading:norm(p.genere_forma_flaminio),headingTitle:norm(p.genere_forma_flaminio+" "+p.brano_originale),role};
  let facets=[],flags=[];
  if(l.disposition==="IDENTITY_CANDIDATE"){for(const rule of compiled){if(!rule.re.test(fields[rule.field]))continue;if(rule.require&&!new RegExp(rule.require.pattern,"i").test(fields[rule.require.field]))continue;if(rule.exclude&&new RegExp(rule.exclude.pattern,"i").test(fields[rule.exclude.field]))continue;if(facets.some(f=>f.key===rule.key))continue;if(rule.key==="pianoforte-solo"&&/quattro mani|due pianoforti/.test(fields.headingTitle))continue;if(rule.key==="serenata-orchestrale"&&!/orchestra/.test(fields.headingTitle))continue;if(rule.target&&graphIds.get(rule.target)?.category!=="generi_forme")flags.push("MISSING_OR_WRONG_CANONICAL_ENDPOINT:"+rule.target);
   facets.push({key:rule.key,target:rule.target&&graphIds.get(rule.target)?.category==="generi_forme"?rule.target:null,dimension:rule.dimension,evidence_field:rule.field,evidence:rule.field==="organico"?org:rule.field==="title"?p.brano_originale:rule.field==="role"?role:p.genere_forma_flaminio,active:false});}
   if(!facets.length)flags.push("NO_SAFE_RULE_MATCH");
  }else flags.push("NON_IDENTITY_CANDIDATE_NO_MUSICAL_PROPOSALS");
  if(/mottett/i.test(p.genere_forma_flaminio)&&/senza accompagnamento/i.test(org))flags.push("DO_NOT_INFER_MOTET_FROM_RAW_HEADING_ALONE");
  const rawMatches={same_author_title:(byTitle.get(a+"|"+t)||[]).filter(id=>id!==r.source_id),same_author_number:n?(byNum.get(a+"|"+n)||[]).filter(id=>id!==r.source_id):[],shared_url:(byURL.get(txt(p.link_spiegazione))||[]).filter(id=>id!==r.source_id)};
  const self=new Set(graphSource.get(r.source_id)||[]),graphMatches=(workTitle.get(t)||[]).filter(id=>!self.has(id)).map(id=>({id,author_ids:authors.get(id)||[],status:"TITLE_MATCH_REVIEW_ONLY"}));
  if(rawMatches.same_author_title.length||rawMatches.same_author_number.length||graphMatches.length)flags.push("IDENTITY_COLLISION_REVIEW");
  if(rawMatches.shared_url.length)flags.push("SHARED_GUIDE_NOT_IDENTITY");
  const row={source_id:r.source_id,position:r.position,disposition:l.disposition,facets,flags,rawMatches,graphMatches,active:false,merge_approved:false};rows.push(row);if(flags.length)reviews.push({source_id:r.source_id,flags});
 }
 const byId=new Map(rows.map(r=>[r.source_id,r]));let expected=0,matched=0,curatedRows=0;const gaps=[];
 for(const x of curated)for(const r of x.rows){const id=r.source_id||"flaminio:excel:"+r.id.split(":").pop(),v=byId.get(id);if(!v)continue;curatedRows++;for(const f of r.facets){expected++;if(v.facets.some(y=>y.key===f))matched++;else gaps.push({id,facet:f});}}
 assert.equal(JSON.stringify(raw),before);assert.equal(rows.length,raw.records.length);assert.ok(rows.filter(r=>r.disposition!=="IDENTITY_CANDIDATE").every(r=>r.facets.length===0));
 const summary={records:rows.length,with_candidates:rows.filter(r=>r.facets.length).length,candidate_facets:rows.reduce((a,r)=>a+r.facets.length,0),canonical_endpoint_candidates:rows.reduce((a,r)=>a+r.facets.filter(f=>f.target).length,0),review_rows:reviews.length,collision_rows:rows.filter(r=>r.flags.includes("IDENTITY_COLLISION_REVIEW")).length,shared_guide_rows:rows.filter(r=>r.rawMatches.shared_url.length).length,curatedRows,curatedFacets:expected,matchedCuratedFacets:matched,unmatchedCuratedFacets:expected-matched,auto_merges:0,auto_activations:0};
 return {status:"CANDIDATES_ONLY_NOT_HISTORICAL_CERTIFICATION",summary,rows,reviews,gaps};
}
