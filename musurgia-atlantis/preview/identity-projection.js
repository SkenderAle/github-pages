/* Reversible display projection. Raw graph and historical search remain untouched. */
window.atlasIdentityView=function(rows,N,A,rawProjection){
  const aliases=new Map(rows.map(r=>[r.from,r.to])),members=new Map();
  for(const [a,b] of aliases){if(!members.has(b))members.set(b,[]);members.get(b).push(a)}
  const resolve=id=>aliases.get(id)||id;
  function projection(root,p,depth,filter,enabled){
    if(!enabled)return rawProjection(root,p,depth,filter);
    const base=rawProjection(root,p,depth,filter);
    if(!root||!N.has(root)||!['all','near'].includes(p))return base;
    const ids=new Set([resolve(root)]),dist=new Map([[resolve(root),0]]),edges=new Map();
    function add(e,k){
      const a=resolve(e.source),b=resolve(e.target);
      if(a===b)return;
      const remapped=a!==e.source||b!==e.target;
      const x=remapped?{...e,id:'display:'+e.id,source:a,target:b,relation:'raccordo_documentario__'+e.relation,layer:'source_navigation_only',active:false,canonical_approved:false,display_only:true}:e;
      if(remapped&&filter!=='all'&&filter!=='source')return;
      const key=[x.source,x.target,x.relation,x.layer].join('|');
      if(!edges.has(key))edges.set(key,x);
      for(const i of [a,b]){ids.add(i);if(!dist.has(i)||dist.get(i)>k)dist.set(i,k)}
    }
    for(const e of base.edges)add(e,Math.max(base.dist.get(e.source)||0,base.dist.get(e.target)||0));
    // Alias-only paths are one hop. They never become a historical traversal.
    for(const member of members.get(resolve(root))||[]){
      const sub=rawProjection(member,p,1,'all');
      for(const e of sub.edges)add(e,1);
    }
    return {ids,dist,edges:[...edges.values()]};
  }
  return {aliases,resolve,projection};
};
