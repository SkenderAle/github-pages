export function buildSourceIndexA510(db,contract){const nodes=new Map(db.nodes.map(n=>[n.id,n])),index=new Map(),byWork=new Map();if(contract.schema!=="atlantis-browser-contract-v1")throw Error("contract");for(const item of contract.rows){const n=nodes.get(item.documentaryId);if(index.has(item.id)||n?.category!=="documentazione"||!n.provenance?.some(p=>p.original_id===item.id&&JSON.stringify(p.payload)===JSON.stringify(item.payload)))throw Error("source "+item.id);if(item.target&&nodes.get(item.target)?.category!=="opere")throw Error("target "+item.id);index.set(item.id,item);if(item.target){if(!byWork.has(item.target))byWork.set(item.target,[]);byWork.get(item.target).push(item);}}return {index,byWork};}
export function mountSourcePanelA510(host,data,onTarget){
 const el=(tag,text)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=String(text);return x;};
 const norm=x=>String(x??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
 const items=[...data.index.values()].sort((a,b)=>a.position-b.position);
 const panel=el("details");panel.id="a510-source-panel";
 panel.append(el("summary","Archivio Flaminio — verifica cumulativa"),el("p","Fonti originali e identità candidate. Le attribuzioni sospese non sono opere certificate."));
 const input=el("input");input.type="search";input.id="a510-source-search";input.placeholder="ID, posizione, autore, titolo";
 const label=el("label","Cerca una scheda documentaria");label.htmlFor=input.id;
 const list=el("div");list.id="a510-source-results";const detail=el("div");detail.id="a510-source-detail";
 const count=el("p");count.id="a510-source-count";
 function show(item){
  detail.replaceChildren();detail.dataset.sourceId=item.id;detail.append(el("h3",item.title),el("p",item.id+" · posizione "+item.position),el("p","Intestazione originale: "+item.author));
  const status=el("p",item.disposition==="HOLD"?"HOLD — identità o attribuzione sospesa":item.disposition==="REUSE_CANDIDATE"?"Riferimento documentario candidato — non fusione":item.disposition==="IDENTITY_CANDIDATE"?"Identità candidata — non certificata":"Record documentario — revisione aperta");status.dataset.disposition=item.disposition;detail.append(status);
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
 const h=document.createElement("h3");h.textContent="Schede Flaminio — audit cumulativo";p.append(h);
 for(const r of records){const b=document.createElement("button");b.textContent=r.id+" · "+r.disposition;b.dataset.sourceId=r.id;b.onclick=()=>open(r.id);p.append(b);}
 host.append(p);
}
