// Pure projection: no raw writes. Unknown plan or any mismatch fails closed to raw.
function createRelSourceProjection(plan,rawClaims,rawLinks,rawHistory,rawMundi){
  const valid=plan?.schema==='rel013-source-display-v1'||plan?.schema==='rel013-source-display-v2'||plan?.schema==='rel013-source-display-v3'||plan?.schema==='rel013-source-display-v4'||plan?.schema==='rel013-source-display-v5'||plan?.schema==='rel013-source-display-v6'||plan?.schema==='rel013-source-display-v7'||plan?.schema==='rel013-source-display-v8'||plan?.schema==='rel013-source-display-v9'||plan?.schema==='rel013-source-display-v10'||plan?.schema==='rel013-source-display-v11'||plan?.schema==='rel013-source-display-v12'||plan?.schema==='rel013-source-display-v13'||plan?.schema==='rel013-source-display-v14'||plan?.schema==='rel013-source-display-v15'||plan?.schema==='rel013-source-display-v16'||plan?.schema==='rel013-source-display-v17'||plan?.schema==='rel013-source-display-v18'||plan?.schema==='rel013-source-display-v19'||plan?.schema==='rel013-source-display-v20'||plan?.schema==='rel013-source-display-v21'||plan?.schema==='rel013-source-display-v22'||plan?.schema==='rel013-source-display-v23'||plan?.schema==='rel013-source-display-v24'||plan?.schema==='rel013-source-display-v25';
  const cm=new Map((valid?plan.claims||[]:[]).map(x=>[x.id,x]));
  const hm=new Map((valid?plan.historical||[]:[]).map(x=>[x.edge_id,x]));
  const gm=new Map((valid?plan.graphActions||[]:[]).map(x=>[x.edge_id,x]));
  const groups=new Map((valid?plan.groups||[]:[]).map(x=>[x.id,x]));
  const reuses=new Map((valid?plan.reuses||[]:[]).map(x=>[x.id,x]));
  const hold=new Map((valid?plan.holds||[]:[]).map(x=>[x.id,x]));
  const claims=new Map(rawClaims.map(c=>[c.id,c])),edges=new Map(rawLinks.map(e=>[e.id,e]));
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const exactGraph=x=>!!x?.edge&&eq(edges.get(x.edge.id),x.edge)&&eq(rawHistory.get(x.edge.id)||null,x.history||null)&&eq(rawMundi.get(x.edge.id)||null,x.mundi||null);
  const exactClaim=(p,c=claims.get(p?.id))=>!!p&&!!c&&eq(p.raw,c);
  const groupByEdge=new Map();for(const g of groups.values())for(const x of g.graph||[])groupByEdge.set(x.edge.id,g);
  const holdByEdge=new Map();for(const g of hold.values())for(const x of g.graph||[])holdByEdge.set(x.edge.id,g);
  const activeGroup=g=>!!g&&eq(claims.get(g.claim),g.raw)&&(g.related_raw||[]).every(c=>eq(claims.get(c.id),c))&&(g.boundary_raw||[]).every(c=>eq(claims.get(c.id),c))&&(g.boundary_graph||[]).every(exactGraph)&&(g.graph||[]).length>0&&g.graph.every(exactGraph);
  const activeHold=(p,c=claims.get(p?.id))=>exactClaim(p,c)&&exactClaim(p)&&(p.graph||[]).every(exactGraph)&&(p.boundary_graph||[]).every(exactGraph)&&(p.boundary_raw||[]).every(q=>eq(claims.get(q.id),q));
  const groupForClaim=c=>{const p=cm.get(c?.id),g=groups.get(p?.context_key);return exactClaim(p,c)&&activeGroup(g)?g:null};
  const groupForGraph=e=>{const g=groupByEdge.get(e?.id);return eq(e,edges.get(e?.id))&&activeGroup(g)?g:null};
  function claimReuse(c){
    const r=reuses.get(c?.id);
    const finalReuse={R038:['F048',['F057']],R296:['F006',[]],R451:['F003',['F021']],R188:['R835',[]],R537:['F013',[]]};
    if(Object.hasOwn(finalReuse,c?.id)){
      const [canonical,other]=finalReuse[c.id];
      if(!r||!exactClaim(r,c)||!exactClaim(r)||r.qualified_count!==1||r.qualified?.length!==1||r.qualified[0].id!==canonical||r.graph?.length!==0||r.groups?.length!==0||r.boundary_graph?.length!==0||r.boundary_raw?.length!==other.length||!eq(r.boundary_raw.map(q=>q.id),other))return false;
      const q=r.qualified[0],pair=x=>[c.source,c.target].includes(x.source)&&[c.source,c.target].includes(x.target);
      const actual=rawClaims.filter(pair).map(x=>x.id).sort(),required=[c.id,canonical,...other].sort();
      return eq(actual,required)&&!rawLinks.some(pair)&&eq(cm.get(canonical),q)&&exactClaim(q)&&!q.context_key&&r.boundary_raw.every(x=>eq(claims.get(x.id),x));
    }
    return !!r&&exactClaim(r,c)&&exactClaim(r)&&(r.graph||[]).every(exactGraph)&&(r.qualified_count===undefined?r.qualified.length===2:r.qualified_count===1&&r.qualified.length===1&&(r.id==='R888'||r.id==='R875'||r.id==='F035'||r.id==='R816')&&r.qualified[0].id===(r.id==='R888'?'F025':r.id==='R875'?'F058':r.id==='F035'?'R010':'F031')&&(r.id!=='R816'||(r.graph.length===0&&r.groups.length===0&&r.boundary_graph.length===0&&r.boundary_raw.length===1&&r.boundary_raw[0].id==='F028'&&eq(cm.get('F028')?.raw,r.boundary_raw[0])))&&(r.id!=='F035'||(r.graph.length===1&&r.graph[0].edge.id==='e05333'&&r.groups.length===1&&r.groups[0].id==='finalgraph:R010'&&r.qualified[0].context_key==='finalgraph:R010')))&&(r.boundary_graph||[]).every(exactGraph)&&(r.boundary_raw||[]).every(q=>eq(claims.get(q.id),q))&&r.qualified.every(q=>eq(cm.get(q.id),q)&&exactClaim(q)&&(!q.context_key||activeGroup(groups.get(q.context_key))))&&(r.groups||[]).every(g=>eq(groups.get(g.id),g)&&activeGroup(g));
  }
  function claimHold(c){return activeHold(hold.get(c?.id),c)||claimReuse(c)}
  function graphHold(e){const p=holdByEdge.get(e?.id);return eq(e,edges.get(e?.id))&&activeHold(p)}
  function claimDisplay(c){
    const p=cm.get(c?.id);if(!exactClaim(p,c)||p.context_key&&!groupForClaim(c))return c;
    let q={...c,description:p.description,period:p.period,references:[...p.references],...(p.display_type?{display_type:p.display_type}:{})};
    if(p.display_source&&p.display_target){q={...q,category:p.category||c.category,display_direction_qualified:true,display_orientation:{source:p.display_source,target:p.display_target}}}
    return q;
  }
  function historicalDisplay(id,e=edges.get(id)){
    const r=rawHistory.get(id),p=hm.get(id);if(!p||!eq(r,p.raw)||!e||['source','target','relation'].some(k=>e[k]!==p.graphEdge[k]))return r;
    if(p.action==='replace_exact_migrated_work_metadata_for_distinct_predicate'&&(!['e01630','e01631'].includes(id)||!eq(e,p.graphEdge)||!eq(edges.get(id),p.graphEdge)))return r;
    return {...r,evidence_urls:r.evidence_urls.map(x=>x===p.old?p.new:x)};
  }
  const actionForGraph=e=>{
    const a=gm.get(e?.id),c=cm.get(a?.claim);
    return a&&exactClaim(c)&&eq(e,a.exact.edge)&&exactGraph(a.exact)?a:null;
  };
  const dedup=x=>[...new Set(x.filter(Boolean))];
  function groupSources(g,e){
    const m=rawMundi.get(e.id),h=rawHistory.get(e.id);
    // A formerly uncertain teacher predicate is not a source for the newly documented fact.
    return dedup([...(g.references||[]),...(g.claim==='R543'||g.vetted_only===true?[]:[...(m?.sources||[]),...(h?.evidence_urls||[])])]);
  }
  function mundiDisplay(e){
    const m=rawMundi.get(e.id),g=groupForGraph(e),a=actionForGraph(e);
    if(g)return {...(m||{edge_id:e.id,class:'documentato',status:'documentato'}),class:'documentato',status:'documentato',group:g.family,kind:g.type,forward:g.description,reverse:g.description,sources:groupSources(g,e),relSourceFamily:g.family};
    if(!a)return m;
    const sources=a.mode==='supplement_display_sources'?dedup([...(m.sources||[]),...a.display_sources]):[...a.display_sources];
    return {...m,sources,...(a.display_forward?{forward:a.display_forward,reverse:a.display_reverse}:{})};
  }
  return {valid,claimDisplay,claimHold,claimReuse,graphHold,historicalDisplay,mundiDisplay,groupForClaim,groupForGraph,groupSources,actionForGraph,exactGraph,rawClaims:claims,rawEdges:edges};
}

// CONVERGENZE002 — read-only adapter for the public Atlantis graph.
export function literal(html,name){
  const m=html.match(new RegExp("^\\s*const "+name+"=(.*);$","m"));
  if(!m)throw Error("Dati Atlantis non riconosciuti: "+name);
  return JSON.parse(m[1]);
}
export function normalizeGraph({D,geo,epo,historical,mundi,rel,extra=[],relSourcePlan=null}){
  const nodes=new Map(),edges=new Map();
  const addNode=n=>{if(n?.id&&!nodes.has(n.id))nodes.set(n.id,n);};
  for(const n of [...D.nodes,...extra])addNode(n);
  const editorial=n=>!n||["capitoli","capitolo"].includes(n.category)||String(n.id).startsWith("cap:");
  const documentary=n=>n&&(n.category==="documentazione"||n.layer==="source_navigation_only");
  const eligible=id=>nodes.has(id)&&!nodes.get(id).hold&&!editorial(nodes.get(id));
  const add=e=>{if(eligible(e.source)&&eligible(e.target)&&e.source!==e.target&&!edges.has(e.id))edges.set(e.id,e);};
  const H=new Map(historical.map(x=>[x.edge_id,x])),M=new Map(mundi.map(x=>[x.edge_id,x]));
  const projection=createRelSourceProjection(relSourcePlan,rel.flatMap(r=>r.claims||[]),D.links,H,M);
  const sourceClaimDisplay=c=>projection.claimDisplay(c);
  const sourceHistDisplay=(id,e)=>projection.historicalDisplay(id,e);
  const generic=/^(menziona|tratta_|rimanda_|analizza_o_richiama|condivide_|sviluppa_o_illumina|documenta_o_trasforma|indice_|intestazione_|record_nell_)/;
  const contexts=/^(appartenenza|ambito[-_]geografico|genere|forma|periodo|epoca|scuola|classificazione|categoria|organico)(?:$|[-_])/i;
  for(const e of D.links){
    if(e.active===false||e.id==="e01769"||projection.graphHold(e)||!eligible(e.source)||!eligible(e.target))continue;
    const h=sourceHistDisplay(e.id,e),m=projection.mundiDisplay(e),p=e.relation||"Collegamento",a=nodes.get(e.source),b=nodes.get(e.target);
    const isContext=contexts.test(p)||m?.class==="contestuale"||contexts.test(m?.kind||"");
    const isHistorical=e.layer==="existing_graph"&&(e.active===true||h)&&!documentary(a)&&!documentary(b)&&!generic.test(p);
    const isMundi=["documentato","con_riserve"].includes(m?.class)&&!documentary(a)&&!documentary(b)&&!generic.test(p);
    let kind,uncertain=false,status;
    if(documentary(a)||documentary(b)||e.layer==="source_navigation_only"){kind="documentary";status="Incidenza documentaria; non prova relazione musicologica";}
    else if(isContext){kind="context";status="Contesto originale / classificazione; non relazione personale";uncertain=!h&&m?.class!=="documentato"&&e.active!==true;}
    else if(isHistorical||isMundi){kind="relations";uncertain=!h&&e.active!==true&&m?.class!=="documentato";status=h?.quality_gate||m?.class||"Attestazione storica attiva";}
    else continue;
    const group=projection.groupForGraph(e),action=projection.actionForGraph(e);
    const rawGraphAttestation=(group||action)?{rawAttestation:{edge:e,history:H.get(e.id)||null,mundi:M.get(e.id)||null},rawEndpoints:[e.source,e.target]}:{};
    if(group){add({id:"graph:"+e.id,originalId:e.id,source:group.source,target:group.target,kind:"relations",uncertain:false,label:group.type,reverseLabel:group.type,originalPredicate:p,status:"Documentato",description:group.description,period:group.period,sources:projection.groupSources(group,e),origin:"grafo",...(group.teacher?{exactTeacher:true}:{contextKey:group.id}),displayFamily:group.family,...rawGraphAttestation});continue;}
    add({id:"graph:"+e.id,originalId:e.id,source:e.source,target:e.target,kind,uncertain,label:m?.forward||p.replace(/_/g," "),reverseLabel:m?.reverse||null,originalPredicate:p,status,sources:[...new Set([...(h?.evidence_urls||[]),...(m?.sources||[])])],origin:"grafo",...rawGraphAttestation});
  }
  for(const row of rel){
    for(const rawClaim of row.claims||[]){
      if(rawClaim.public_relation_hold||projection.claimHold(rawClaim))continue;
      const c=sourceClaimDisplay(rawClaim),group=projection.groupForClaim(rawClaim),directVerified=c!==rawClaim&&relSourcePlan?.claims?.some(p=>p.id===c.id&&(p.scope==="direct"||p.scope==="reception"||p.scope==="editorial"||p.scope==="event"||p.scope==="librettist"||p.scope==="stage-film"||p.scope==="credit"||p.scope==="court"||p.scope==="joint"||p.scope==="peer"||p.scope==="romantic"||p.scope==="modern"||p.scope==="partners"||p.scope==="poets"||p.scope==="historical"||p.scope==="finalgraph"||p.scope==="bachresidual"||p.scope==="bdresidual"||p.scope==="berliozresidual"||p.scope==="bizetresidual"||p.scope==="brderesidual"||p.scope==="gouresidual"||p.scope==="offresidual"||p.scope==="brussresidual"||p.scope==="romresidual"||p.scope==="wagresidual"||p.scope==="cbresidual"||p.scope==="bwresidual"||p.scope==="rbresidual"||p.scope==="koresidual"||p.scope==="msresidual"||p.scope==="ocresidual"||p.scope==="gsresidual"||p.scope==="ghresidual"||p.scope==="vrresidual"||p.scope==="lcresidual"||p.scope==="pdresidual"||p.scope==="etresidual"||p.scope==="bsresidual"||p.scope==="rwresidual"||p.scope==="ieresidual"||p.scope==="csresidual"||p.scope==="cvresidual"||p.scope==="itresidual"||p.scope==="mwresidual"||p.scope==="ecresidual"||p.scope==="moresidual"||p.scope==="rrresidual"));
      const orientation=c.display_orientation;
      const valid=c.display_direction_qualified&&orientation&&orientation.source!==orientation.target&&[c.source,c.target].includes(orientation.source)&&[c.source,c.target].includes(orientation.target);
      const source=valid?orientation.source:c.source,target=valid?orientation.target:c.target;
      if(![row.a,row.b].includes(source)||![row.a,row.b].includes(target)||source===target)continue;
      // Original direction is preserved separately from optional display orientation.
      add({id:"rel:"+c.id,originalId:c.id,source,target,kind:"relations",uncertain:!directVerified&&!/^Alta$/i.test(c.confidence||""),label:c.display_type||c.type||c.category,...(/^Maestro→alliev[oa]$/.test(c.type||"")||c.display_direction_qualified?{rawLabel:c.type||c.category,rawEndpoints:[c.source,c.target]}:{}),description:c.display_type?String(c.description||"").replace(/^Maestro→alliev[oa](?:\s*[:—–-]\s*|$)/i,"").trim():c.description,...(c.display_type||c!==rawClaim?{rawDescription:rawClaim.description}:{}),...(c!==rawClaim?{rawAttestation:{...rawClaim}}:{}),period:c.period,status:directVerified?"Documentato":"Attendibilità redazionale: "+(c.confidence||"non precisata"),sources:c.references||[],...(group?{...(group.teacher?{exactTeacher:true}:{contextKey:group.id}),displayFamily:group.family}:c!==rawClaim&&c.category!==rawClaim.category?{displayFamily:relSourcePlan?.claims?.some(p=>p.id===c.id&&(p.scope==="reception"||p.scope==="editorial"||p.scope==="event"||p.scope==="librettist"||p.scope==="stage-film"||p.scope==="credit"||p.scope==="court"||p.scope==="joint"||p.scope==="peer"||p.scope==="romantic"||p.scope==="modern"||p.scope==="partners"||p.scope==="poets"||p.scope==="historical"||p.scope==="finalgraph"||p.scope==="bachresidual"||p.scope==="bdresidual"||p.scope==="berliozresidual"||p.scope==="bizetresidual"||p.scope==="brderesidual"||p.scope==="gouresidual"||p.scope==="offresidual"||p.scope==="brussresidual"||p.scope==="romresidual"||p.scope==="wagresidual"||p.scope==="cbresidual"||p.scope==="bwresidual"||p.scope==="rbresidual"||p.scope==="koresidual"||p.scope==="msresidual"||p.scope==="ocresidual"||p.scope==="gsresidual"||p.scope==="ghresidual"||p.scope==="vrresidual"||p.scope==="lcresidual"||p.scope==="pdresidual"||p.scope==="etresidual"||p.scope==="bsresidual"||p.scope==="rwresidual"||p.scope==="ieresidual"||p.scope==="csresidual"||p.scope==="cvresidual"||p.scope==="itresidual"||p.scope==="mwresidual"||p.scope==="ecresidual"||p.scope==="moresidual"||p.scope==="rrresidual"))?({"Familiari":"family","Formativa":"formation","Collaborazione artistica":"collaboration","Influenza e ricezione":"reception","Istituzionale":"institution","Editoriale":"editorial","Concerti ed eventi":"encounter","Corrispondenza":"correspondence","Mecenatismo":"patronage","Contesti documentati":"context"})[c.category]:({"Familiari":"family","Formativa":"formation","Collaborazione artistica":"collaboration","Influenza e ricezione":"reception","Istituzionale":"institution"})[c.category]}:{}),originalDirection:c.original_order||null,displayOrientation:c.display_orientation||null,overlap:c.overlap||[],origin:"REL013"});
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
    e.exactTeacher===true||e.origin==="grafo"&&/^maestro-allievo(?:$|-)/.test(e.originalPredicate||"")||
    e.origin==="REL013"&&/^Maestro→alliev[oa]$/.test(e.rawLabel||"")&&(!e.label||e.label===e.rawLabel||e.label==="Docente → frequentante dei corsi")
  );
  const teacherGroups=new Map(),contextGroups=new Map(),projected=[];
  for(const e of edges.values()){
    if(e.contextKey){if(!contextGroups.has(e.contextKey))contextGroups.set(e.contextKey,[]);contextGroups.get(e.contextKey).push(e);continue;}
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

  for(const group of contextGroups.values()){
    const preferred=group.find(e=>e.origin==="grafo")||group[0];
    const sources=[...new Set(group.flatMap(e=>e.sources||[]))];
    projected.push({...preferred,sources,originalIds:[...new Set(group.map(e=>e.originalId))],relationAttestations:group.map(e=>({...e})),uncertain:group.every(e=>e.uncertain)});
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
  const result=normalizeGraph({D,geo:literal(html,"geoData"),epo:literal(html,"epoData"),historical:JSON.parse(h[1]),mundi:window.atlasMundiRows||[],rel:window.atlasRel013||[],extra:extra?JSON.parse(extra[1]):[],relSourcePlan:/^\s*const relSourceDisplayPlan=/m.test(html)?literal(html,"relSourceDisplayPlan"):null});
  // Runtime overlays and full M046 work trees need an explicit adapter before a complete-corpus claim.
  return {...addWorkProjection(result),geoAliases:result.geoAliases};
}
