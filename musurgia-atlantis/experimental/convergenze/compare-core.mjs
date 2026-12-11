// CONVERGENZE001: pure comparison core, input graph adapter pending.
export function compareGraph(nodes, edges, a,b,opts={}) {
  const N=new Map(nodes.map(n=>[n.id,n]));
  const valid=id=>N.has(id)&&!N.get(id).hold;
  if(a===b||!valid(a)||!valid(b))throw Error("Select two distinct eligible nodes");
  const mode=opts.mode||"relations", depth=Math.max(1,Math.min(3,Number(opts.depth)||1));
  const allow=e=>e.kind===mode&&(!e.uncertain||opts.includeUncertain===true)&&valid(e.source)&&valid(e.target)&&e.source!==e.target;
  const E=edges.filter(allow).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
  const adj=new Map(),add=(id,e)=>{if(!adj.has(id))adj.set(id,[]);adj.get(id).push(e)};
  for(const e of E){add(e.source,e);add(e.target,e);}
  const other=(e,id)=>e.source===id?e.target:e.source;
  function bfs(root,blocked) {
    const found=new Map([[root,{distance:0,previous:null,edge:null}]]),queue=[root];
    for(let i=0;i<queue.length;i++){const u=queue[i],d=found.get(u).distance;if(d>=depth)continue;
      for(const e of adj.get(u)||[]){const v=other(e,u);if(v===blocked||found.has(v))continue;found.set(v,{distance:d+1,previous:u,edge:e});queue.push(v);}}
    return found;
  }
  function path(found,end){let id=end;const nodes=[id],steps=[];while(found.get(id).previous!==null){const r=found.get(id),prev=r.previous;steps.unshift({from:prev,to:id,edge:r.edge,againstOriginal:r.edge.source!==prev});nodes.unshift(prev);id=prev;}return {nodes,steps};}
  const aa=bfs(a,b),bb=bfs(b,a);
  const direct=E.filter(e=>(e.source===a&&e.target===b)||(e.source===b&&e.target===a));
  const common=[...aa.keys()].filter(id=>id!==a&&id!==b&&bb.has(id)).map(id=>({id,distanceA:aa.get(id).distance,distanceB:bb.get(id).distance,pathA:path(aa,id),pathB:path(bb,id)})).sort((x,y)=>x.distanceA+x.distanceB-y.distanceA-y.distanceB||Math.max(x.distanceA,x.distanceB)-Math.max(y.distanceA,y.distanceB)||x.id.localeCompare(y.id));
  const shared=common.filter(c=>c.distanceA===1&&c.distanceB===1);
  return {mode,depth,direct,shared,common,shortestIndirect:common.length?Math.min(...common.map(c=>c.distanceA+c.distanceB)):null};
}
