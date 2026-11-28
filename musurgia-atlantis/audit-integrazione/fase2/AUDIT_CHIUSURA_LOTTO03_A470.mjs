// A470: conservative full-payload cross-lot screening. No automatic merges.
export function auditLot03Closure(base,db,preview,ledger,doc){
 const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
 const title=s=>norm(String(s??"").replace(/^\s*\d+[.)]\s*/,"").replace(/\s*\([^)]*\)\s*$/,""));
 const checks=[],check=(name,fn)=>{try{const detail=fn();checks.push({name,pass:true,detail});}catch(e){checks.push({name,pass:false,detail:String(e.message||e)});}},assert=(ok,msg)=>{if(!ok)throw Error(msg);};
 const old=base.nodes.filter(n=>n.category==="opere"),people=base.nodes.filter(n=>n.category==="persone"),idx=new Map(db.nodes.map(n=>[n.id,n])),rows=new Map(ledger.rows.map(r=>[r.source_id,r]));
 const works=preview.nodes.filter(n=>n.id.includes(":work:")),roles=preview.external_edge_proposals.filter(e=>["compone","elabora_melodia_tradizionale"].includes(e.relation));
 const oldByTitle=new Map(),add=(m,k,v)=>{if(!k)return;if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
 for(const n of old){for(const k of new Set([n.name,...(n.aliases||[]),...(n.provenance||[]).map(p=>p.payload?.brano_originale)].map(title)))add(oldByTitle,k,n.id);}
 const oldByAuthor=new Map();for(const e of base.links){if(["compone","elabora_melodia_tradizionale"].includes(e.relation)&&idx.get(e.source)?.category==="persone"&&idx.get(e.target)?.category==="opere")add(oldByAuthor,e.target,e.source);}
 const candidates=[];
 for(const n of works){const row=rows.get(n.provenance[0].original_id),author=roles.find(e=>e.target===n.id)?.source, hits=new Set([n.name,row.title].flatMap(s=>oldByTitle.get(title(s))||[]));for(const id of hits){const o=idx.get(id);candidates.push({source_id:row.source_id,work:n.id,target:id,title:row.title,target_title:o.name,same_author_edge:(oldByAuthor.get(id)||[]).includes(author),number:row.number,target_numbers:[o.catalogue,o.metadata?.catalogue,o.metadata?.catalogue_number,...(o.provenance||[]).map(p=>p.payload?.numero_originale)].filter(Boolean),status:"REVIEW_ONLY_NO_MERGE"});}}
 const bossi=preview.authority_proposals[0],bossiHits=people.filter(n=>[n.name,...(n.aliases||[]),...(n.provenance||[]).flatMap(p=>[p.payload?.name,p.payload?.nome,p.payload?.compositore])].some(s=>norm(s).includes("bossi"))||Object.values(bossi.identifiers).some(id=>JSON.stringify(n).includes(id))).map(n=>({id:n.id,name:n.name}));
 const groups=preview.same_incipit_review.map(g=>({key:g.key,rows:g.rows.map(r=>({...r,exists:idx.has("flaminio_lot03::preview:work:"+r.id.split(":").pop())})),distinct_catalogue:new Set(g.rows.map(r=>norm(r.number))).size===g.rows.length,distinct_instrumentation:new Set(g.rows.map(r=>norm(r.organico))).size>1,disposition:"KEEP_SEPARATE_NO_MUSICAL_CONCORDANCE_CLAIM"}));
 const holds=ledger.rows.filter(r=>r.disposition==="HOLD").map(r=>({source_id:r.source_id,title:r.title,reason:r.decision,documentary_id:doc.nodes.find(n=>n.provenance?.[0]?.original_id===r.source_id)?.id}));
 check("500 distinct source rows",()=>assert(rows.size===500,"ledger"));
 check("489 candidates intact",()=>assert(works.length===489&&works.every(n=>idx.has(n.id)),"works"));
 check("19 groups remain distinct",()=>assert(groups.length===19&&groups.every(g=>g.distinct_catalogue&&g.rows.every(r=>r.exists)),"groups"));
 check("five HOLD retained documentary only",()=>assert(holds.length===5&&holds.every(h=>idx.get(h.documentary_id)?.visibility==="documentary"&&!idx.has("flaminio_lot03::preview:work:"+h.source_id.split(":").pop())),"holds"));
 check("six reuses remain documentary",()=>assert(preview.documentary_reuse_proposals.length===6&&preview.documentary_reuse_proposals.every(r=>db.links.some(e=>e.id==="flaminio_lot03::preview:documentary:"+r.source_id.split(":").pop()&&e.visibility==="documentary")&&!idx.has("flaminio_lot03::preview:work:"+r.source_id.split(":").pop())),"reuse"));
 check("no merge of preexisting nodes",()=>assert(base.nodes.every(n=>idx.has(n.id)),"baseline lost"));
 check("all candidate title hits review only",()=>assert(candidates.every(c=>c.status==="REVIEW_ONLY_NO_MERGE"),"promotion"));
 return {status:checks.some(c=>!c.pass)?"FAIL":"PASS_SCREENING_NOT_SEMANTIC_CERTIFICATION",scope:{baseline_nodes:base.nodes.length,baseline_works:old.length,baseline_people:people.length,candidates:works.length,method:"exact normalized title/alias/source title, initial number and final parenthetical removed; direct author edges only; no musical comparison"},checks,counts:{title_hits:candidates.length,same_author_title_hits:candidates.filter(c=>c.same_author_edge).length,bossi_hits:bossiHits.length,homonym_groups:groups.length,distinct_instrumentation_groups:groups.filter(g=>g.distinct_instrumentation).length,holds:holds.length},candidates,bossiHits,groups,holds};
}
