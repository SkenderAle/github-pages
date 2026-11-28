// A510: inspectable documentary layer, no new musical assertions.
export function buildSourceIndexA510(db,ledger){
 const nodes=new Map(db.nodes.map(n=>[n.id,n])),rows=new Map(ledger.rows.map(r=>[r.source_id,r]));
 const sources=db.nodes.filter(n=>n.visibility==="documentary"&&n.provenance?.[0]?.layer==="flaminio_lot03");
 const works=new Map();
 for(const n of db.nodes){if(n.id.startsWith("flaminio_lot03::preview:work:")){const id=n.provenance?.[0]?.original_id;if(!id||works.has(id))throw Error("Duplicate candidate source "+id);works.set(id,n);}}
 const reuse=new Map();
 for(const e of db.links){if(e.id.startsWith("flaminio_lot03::preview:documentary:")){if(reuse.has(e.source)||e.visibility!=="documentary"||e.relation!=="riferimento_documentario")throw Error("Invalid reuse "+e.id);reuse.set(e.source,e.target);}}
 const index=new Map(),byWork=new Map();
 for(const n of sources){
  const p=n.provenance[0],r=rows.get(p.original_id);if(!r||index.has(p.original_id)||JSON.stringify(p.payload)!==JSON.stringify(r.provenance))throw Error("Source mismatch "+n.id);
  const disposition=r.disposition;
  const target=disposition==="IDENTITY_CANDIDATE"?works.get(p.original_id)?.id:disposition==="REUSE_CANDIDATE"?reuse.get(n.id):null;
  if(disposition==="HOLD"?(works.has(p.original_id)||reuse.has(n.id)):(!target||nodes.get(target)?.category!=="opere"))throw Error("Mapping "+p.original_id);
  const url=new URL(p.payload.link_spiegazione);if(!["http:","https:"].includes(url.protocol)||!["flaminioonline.it","www.flaminioonline.it"].includes(url.hostname))throw Error("Unexpected source URL "+p.original_id);
  const item={id:p.original_id,documentaryId:n.id,position:r.position,author:r.author,title:r.title,disposition,target:target||null,targetName:target?nodes.get(target).name:null,url:p.payload.link_spiegazione,payload:p.payload,decision:r.decision,review:r.a250_hold_review||null};
  index.set(item.id,item);
  if(target){if(!byWork.has(target))byWork.set(target,[]);byWork.get(target).push(item);}
 }
 if(index.size!==500||rows.size!==500||works.size!==489||reuse.size!==6)throw Error("Source coverage");
 return {index,byWork};
}
export function mountSourcePanelA510(host,data,onTarget){
 const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=String(text);return x;};
 const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
 const items=[...data.index.values()].sort((a,b)=>a.position-b.position);
 const panel=el("details");panel.id="a510-source-panel";
 panel.append(el("summary","Archivio Flaminio — Lotto 03 (500 schede)"),el("p","Fonti originali e identità candidate. Le attribuzioni sospese non sono opere certificate."));
 const input=el("input");input.type="search";input.id="a510-source-search";input.placeholder="ID, posizione, autore, titolo";
 const label=el("label","Cerca una scheda documentaria");label.htmlFor=input.id;
 const list=el("div");list.id="a510-source-results";const detail=el("div");detail.id="a510-source-detail";
 const count=el("p");count.id="a510-source-count";
 function show(item){
  detail.replaceChildren();detail.dataset.sourceId=item.id;detail.append(el("h3",item.title),el("p",item.id+" · posizione "+item.position),el("p","Intestazione originale: "+item.author));
  const status=el("p",item.disposition==="HOLD"?"HOLD — identità o attribuzione sospesa":item.disposition==="REUSE_CANDIDATE"?"Riferimento documentario candidato — non fusione":"Identità candidata — non certificata");status.dataset.disposition=item.disposition;detail.append(status);
  const a=el("a","Guida Flaminio originale");a.href=item.url;a.target="_blank";a.rel="noopener noreferrer";a.dataset.sourceId=item.id;detail.append(a);
  const raw=el("pre",JSON.stringify(item.payload,null,2));raw.style.whiteSpace="pre-wrap";raw.dataset.raw="true";detail.append(raw);
  detail.append(el("p",JSON.stringify({decision:item.decision,review:item.review})));
  if(item.target){const b=el("button","Esplora "+item.targetName);b.dataset.target=item.target;b.onclick=()=>onTarget(item.target);detail.append(b);}
 }
 function search(q){
  const n=norm(q),exact=data.index.get(q.trim()),result=exact?[exact]:items.filter(x=>!n||[x.id,x.position,x.author,x.title].some(v=>norm(v).includes(n)));
  list.replaceChildren();count.textContent=result.length+" schede trovate"+(result.length>30?" · prime 30":"");
  for(const item of result.slice(0,30)){const b=el("button",item.position+" · "+item.title);b.type="button";b.dataset.sourceId=item.id;b.onclick=()=>show(item);list.append(b);}
  return result;
 }
 input.addEventListener("input",()=>search(input.value));panel.append(label,input,count,list,detail);host.append(panel);search("");
 return {panel,input,list,detail,search,show,showById(id){const item=data.index.get(id);if(!item)throw Error("Unknown source");panel.open=true;input.value=id;search(id);show(item);}};
}
export function appendSourceLinksA510(host,node,data,open){
 const records=data.byWork.get(node.id)||[];
 if(!records.length)return;
 const p=document.createElement("section");p.dataset.sourceLinks="a510";
 const h=document.createElement("h3");h.textContent="Schede Flaminio (Lotto 03)";p.append(h);
 for(const r of records){const b=document.createElement("button");b.textContent=r.id+" · "+r.disposition;b.dataset.sourceId=r.id;b.onclick=()=>open(r.id);p.append(b);}
 host.append(p);
}
