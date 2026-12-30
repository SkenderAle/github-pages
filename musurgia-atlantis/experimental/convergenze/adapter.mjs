// CONVERGENZE002 — read-only adapter for the public Atlantis graph.
export function literal(html,name){
  const m=html.match(new RegExp("^\\s*const "+name+"=(.*);$","m"));
  if(!m)throw Error("Dati Atlantis non riconosciuti: "+name);
  return JSON.parse(m[1]);
}
export function normalizeGraph({D,geo,epo,historical,mundi,rel,extra=[]}){
  const nodes=new Map(),edges=new Map();
  const addNode=n=>{if(n?.id&&!nodes.has(n.id))nodes.set(n.id,n);};
  for(const n of [...D.nodes,...extra])addNode(n);
  const editorial=n=>!n||["capitoli","capitolo"].includes(n.category)||String(n.id).startsWith("cap:");
  const documentary=n=>n&&(n.category==="documentazione"||n.layer==="source_navigation_only");
  const eligible=id=>nodes.has(id)&&!nodes.get(id).hold&&!editorial(nodes.get(id));
  const add=e=>{if(eligible(e.source)&&eligible(e.target)&&e.source!==e.target&&!edges.has(e.id))edges.set(e.id,e);};
  const H=new Map(historical.map(x=>[x.edge_id,x])),M=new Map(mundi.map(x=>[x.edge_id,x]));
  const generic=/^(menziona|tratta_|rimanda_|analizza_o_richiama|condivide_|sviluppa_o_illumina|documenta_o_trasforma|indice_|intestazione_|record_nell_)/;
  const contexts=/^(appartenenza|ambito[-_]geografico|genere|forma|periodo|epoca|scuola|classificazione|categoria|organico)(?:$|[-_])/i;
  for(const e of D.links){
    if(e.active===false||e.id==="e01769"||!eligible(e.source)||!eligible(e.target))continue;
    const h=H.get(e.id),m=M.get(e.id),p=e.relation||"Collegamento",a=nodes.get(e.source),b=nodes.get(e.target);
    const isContext=contexts.test(p)||m?.class==="contestuale"||contexts.test(m?.kind||"");
    const isHistorical=e.layer==="existing_graph"&&(e.active===true||h)&&!documentary(a)&&!documentary(b)&&!generic.test(p);
    const isMundi=["documentato","con_riserve"].includes(m?.class)&&!documentary(a)&&!documentary(b)&&!generic.test(p);
    let kind,uncertain=false,status;
    if(documentary(a)||documentary(b)||e.layer==="source_navigation_only"){kind="documentary";status="Incidenza documentaria; non prova relazione musicologica";}
    else if(isContext){kind="context";status="Contesto originale / classificazione; non relazione personale";uncertain=!h&&m?.class!=="documentato"&&e.active!==true;}
    else if(isHistorical||isMundi){kind="relations";uncertain=!h&&e.active!==true&&m?.class!=="documentato";status=h?.quality_gate||m?.class||"Attestazione storica attiva";}
    else continue;
    add({id:"graph:"+e.id,originalId:e.id,source:e.source,target:e.target,kind,uncertain,label:m?.forward||p.replace(/_/g," "),reverseLabel:m?.reverse||null,originalPredicate:p,status,sources:[...new Set([...(h?.evidence_urls||[]),...(m?.sources||[])])],origin:"grafo"});
  }
  for(const row of rel){
    for(const c of row.claims||[]){
      if(c.public_relation_hold)continue;
      const orientation=c.display_orientation;
      const valid=c.display_direction_qualified&&orientation&&orientation.source!==orientation.target&&[c.source,c.target].includes(orientation.source)&&[c.source,c.target].includes(orientation.target);
      const source=valid?orientation.source:c.source,target=valid?orientation.target:c.target;
      if(![row.a,row.b].includes(source)||![row.a,row.b].includes(target)||source===target)continue;
      // Original direction is preserved separately from optional display orientation.
      add({id:"rel:"+c.id,originalId:c.id,source,target,kind:"relations",uncertain:!/^Alta$/i.test(c.confidence||""),label:c.display_type||c.type||c.category,...(/^Maestro→alliev[oa]$/.test(c.type||"")||c.display_direction_qualified?{rawLabel:c.type||c.category,rawEndpoints:[c.source,c.target]}:{}),description:c.display_type?String(c.description||"").replace(/^Maestro→alliev[oa](?:\s*[:—–-]\s*|$)/i,"").trim():c.description,...(c.display_type?{rawDescription:c.description}:{}),period:c.period,status:"Attendibilità redazionale: "+(c.confidence||"non precisata"),sources:c.references||[],originalDirection:c.original_order||null,displayOrientation:c.display_orientation||null,overlap:c.overlap||[],origin:"REL013"});
    }
  }
  for(const a of geo.areas)addNode({id:a.id,name:a.label,category:"area geografica",layer:"geo"});
  for(const p of geo.pairs){
    for(const [type,rows] of [["Appartenenza culturale",p.cultural],["Soggiorno / attività",p.stays]]){
      for(const [i,r] of (rows||[]).entries())add({id:"geo:"+p.identity_id+":"+p.area_id+":"+type+":"+i,source:p.identity_id,target:p.area_id,kind:"context",uncertain:false,label:type,description:r.period_as_written||null,status:r.editorial_id?"Fonte bibliografica":"Classificazione geografica editoriale · riga "+(r.source_row??"non indicata"),sources:r.sources||[],origin:"geografia"});
    }
  }
  // Geographic circulation is distinct from residence or cultural belonging.
  add({id:"geo:reception:n00270:francia",source:"n00270",target:"geo:area:francia",kind:"context",uncertain:false,label:"Committenza e circolazione del repertorio",description:"Sinfonie parigine nn. 82–87, commissionate dal Concert de la Société Olympique, composte nel 1785–1786 a distanza; non implica soggiorno in Francia.",status:"Circolazione musicale",sources:["https://www.joseph-haydn.art/en/sinfoniae/86"],origin:"geografia"});
  const epochIds=new Map();
  for(const e of epo.nodes){
    const id=e.graph_id&&eligible(e.graph_id)?e.graph_id:"epoch:"+e.key;
    epochIds.set(e.key,id);addNode({id,name:e.label,category:"epoca / contesto",layer:"epoch"});
  }
  for(const [i,e] of epo.edges.entries()){
    if(e.type==="navigation_not_subsumption"||!epochIds.has(e.source))continue;
    const attest=e.attestations||[],checked=attest.some(a=>/^source_checked/.test(a.status||""));
    add({id:"epoch:"+i,source:e.target,target:epochIds.get(e.source),kind:"context",uncertain:!checked,label:"Inquadramento storico",status:checked?"Cronologia documentata; non necessariamente appartenenza stilistica":"Inquadramento candidato / editoriale",sources:[...new Set(attest.flatMap(a=>a.sources||[]))],origin:"epoche",attestations:attest});
  }
  // GEOIDENT001: canonical geographic entity, distinct evidence per edge.
  const norm=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('it');
  const areaByName=new Map(geo.areas.map(a=>[norm(a.label),a.id]));
  const aliases={};
  for(const n of nodes.values()){
    const canonical=areaByName.get(norm(n.name));
    if(!canonical||canonical===n.id||!eligible(n.id))continue;
    const cat=norm(n.category);
    if(/person|compositor|librett|oper[ae]|brano|genere|forma|epoca|document/.test(cat))continue;
    const inc=[...edges.values()].filter(e=>e.source===n.id||e.target===n.id);
    const geoCategory=/geograf|nazi|paes|luog|area/.test(cat);
    const geoPredicate=inc.some(e=>e.kind==='context'&&/geograf|nazi|paes|appartenenza/.test(norm(e.originalPredicate||e.label)));
    if(!geoCategory&&!geoPredicate)continue;
    aliases[n.id]=canonical;
  }
  const mapId=id=>aliases[id]||id;
  const teacher=e=>e.kind==="relations"&&(
    e.origin==="grafo"&&/^maestro-allievo(?:$|-)/.test(e.originalPredicate||"")||
    e.origin==="REL013"&&/^Maestro→alliev[oa]$/.test(e.rawLabel||"")&&(!e.label||e.label===e.rawLabel||e.label==="Docente → frequentante dei corsi")
  );
  const teacherGroups=new Map(),projected=[];
  for(const e of edges.values()){
    if(!teacher(e)){projected.push(e);continue;}
    const key=e.source+"|"+e.target;
    if(!teacherGroups.has(key))teacherGroups.set(key,[]);
    teacherGroups.get(key).push(e);
  }
  for(const group of teacherGroups.values()){
    const preferred=group.find(e=>e.origin==="grafo")||group[0];
    if(group.length===1){projected.push(preferred);continue;}
    const descriptions=[...new Set(group.map(e=>e.description).filter(Boolean))];
    const periods=[...new Set(group.map(e=>e.period).filter(Boolean))];
    const sourceLinks=[...new Set(group.flatMap(e=>e.sources||[]))];
    projected.push({...preferred,description:descriptions.join(" · ")||preferred.description,period:periods.join(" · ")||preferred.period,
      sources:sourceLinks,originalIds:[...new Set(group.map(e=>e.originalId))],
      relationAttestations:group.map(e=>({...e})),uncertain:group.every(e=>e.uncertain)});
  }

  return {nodes:[...nodes.values()].filter(n=>eligible(n.id)&&!aliases[n.id]),edges:projected.map(e=>({...e,source:mapId(e.source),target:mapId(e.target),...(aliases[e.source]||aliases[e.target]?{originalEndpoints:[e.source,e.target]}:{})})).filter(e=>e.source!==e.target),geoAliases:aliases};
}
function loadScript(url){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=url;s.onload=resolve;s.onerror=()=>reject(Error("Risorsa non caricata: "+url));document.head.append(s);});}
import {addWorkProjection} from "./work-projection-r7.mjs";
export async function loadAtlantis(){
  const url=new URL("../index.html",location.href),resp=await fetch(url,{cache:"no-cache"});if(!resp.ok)throw Error("HTML Atlantis non disponibile");const html=await resp.text();
  const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(x=>/preview\/data-\d+\.js|preview\/mundi-view-\d+\.js|rel013-overlay\.js/.test(x));
  if(!sources.some(x=>/data-000/.test(x))||!sources.some(x=>/rel013-overlay/.test(x)))throw Error("Manifest Atlantis non riconosciuto");
  window.__previewChunks=[];
  for(const s of sources){const u=new URL(s,url);if(u.origin!==location.origin)throw Error("Origine dati inattesa");await loadScript(u.href);}
  const bytes=Uint8Array.from(atob(window.__previewChunks.join("")),c=>c.charCodeAt(0));delete window.__previewChunks;
  const D=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
  const h=html.match(/const historicalEvidence=new Map\((\[[^\n]*\])\.map/);if(!h)throw Error("Attestazioni storiche non riconosciute");
  const extra=html.match(/const extra=(\[[^\n]*?\]);const ids/);
  const result=normalizeGraph({D,geo:literal(html,"geoData"),epo:literal(html,"epoData"),historical:JSON.parse(h[1]),mundi:window.atlasMundiRows||[],rel:window.atlasRel013||[],extra:extra?JSON.parse(extra[1]):[]});
  // Runtime overlays and full M046 work trees need an explicit adapter before a complete-corpus claim.
  return {...addWorkProjection(result),geoAliases:result.geoAliases};
}
