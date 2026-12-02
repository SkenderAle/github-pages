/* T834: focus filters based solely on recorded edges and source headings. */
window.atlasFocusFilters=function(proj,root,N,R,A,controls){
  const first=[...proj.ids].filter(id=>proj.dist.get(id)===1);
  const genreCategory=n=>n&&['generi_forme','generi-forme','genere','forma','nodo-di-senso'].includes(n.category);
  const personCategory=n=>n&&['persone','persona','compositori'].includes(n.category);
  const workCategory=n=>n&&['opere','opera','versione-opera','parte-di-opera','produzione','allestimento'].includes(n.category);
  const group=id=>{const n=N.get(id);return R.has(id)||workCategory(n)?'works':personCategory(n)?'people':genreCategory(n)?'genres':n?.layer==='source_navigation_only'?'source':n?.category==='documentazione'?'source':'other'};
  const direct=new Map();
  for(const e of proj.edges){
    if(e.source!==root&&e.target!==root)continue;
    const id=e.source===root?e.target:e.source;
    if(!direct.has(id))direct.set(id,[]);
    direct.get(id).push(e);
  }
  function labels(id){
    const labels=new Set(),r=R.get(id);
    if(r?.heading)labels.add('Fonte: '+r.heading);
    if(workCategory(N.get(id))){
      for(const e of A.get(id)||[]){
        const other=N.get(e.source===id?e.target:e.source);
        if(genreCategory(other)&&!other.hold)labels.add('Genere collegato: '+other.name);
      }
    }
    return labels;
  }
  const relations=new Set(),types=new Set();
  for(const id of first){
    for(const e of direct.get(id)||[])relations.add(e.relation);
    if(group(id)==='works')for(const s of labels(id))types.add(s);
  }
  function options(select,values,placeholder,display){
    const old=select.value;
    const valuesSorted=[...values].sort((a,b)=>a.localeCompare(b,'it'));
    const signature=JSON.stringify(valuesSorted);
    if(select.dataset.signature!==signature){
      select.replaceChildren(new Option(placeholder,''));
      for(const v of valuesSorted)select.add(new Option(display(v),v));
      select.dataset.signature=signature;
      if(values.has(old))select.value=old;
    }
  }
  options(controls.relation,relations,'Tutte le relazioni specifiche',s=>s.replace(/_/g,' '));
  options(controls.genre,types,'Tutte le tipologie di opere',s=>s);
  const g=controls.group.value,t=controls.genre.value,r=controls.relation.value;
  if(!g&&!t&&!r)return proj;
  const ids=new Set(),dist=new Map(),edges=[];
  if(!root||!proj.ids.has(root))return {ids,dist,edges};
  ids.add(root);dist.set(root,0);
  for(const id of first){
    if(g&&group(id)!==g)continue;
    if(t&&(!labels(id).has(t)||group(id)!=='works'))continue;
    const es=(direct.get(id)||[]).filter(e=>!r||e.relation===r);
    if(es.length){ids.add(id);dist.set(id,1);edges.push(...es)}
  }
  const maxDepth=Math.max(1,...proj.dist.values());
  for(let k=2;k<=maxDepth;k++){
    for(const e of proj.edges){
      const a=proj.dist.get(e.source),b=proj.dist.get(e.target);
      let from,to;
      if(a===k-1&&b===k){from=e.source;to=e.target}
      else if(b===k-1&&a===k){from=e.target;to=e.source}
      else continue;
      if(!ids.has(from))continue;
      ids.add(to);dist.set(to,k);edges.push(e);
    }
  }
  return {ids,dist,edges};
};
/* Focus-local geometry is illustrative, with root fixed at the origin. */
window.atlasLocalCoords=function(nodes,root){
  const out=new Map([[root,[0,0,0]]]);
  const others=nodes.filter(n=>n.id!==root).sort((a,b)=>a.category.localeCompare(b.category)||a.id.localeCompare(b.id));
  const n=others.length,golden=Math.PI*(3-Math.sqrt(5));
  others.forEach((v,i)=>{
    const y=1-2*(i+.5)/Math.max(1,n),r=Math.sqrt(Math.max(0,1-y*y)),a=i*golden;
    out.set(v.id,[.84*r*Math.cos(a),.84*y,.84*r*Math.sin(a)]);
  });
  return out;
};
