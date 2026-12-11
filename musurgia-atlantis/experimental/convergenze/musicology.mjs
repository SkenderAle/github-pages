// CONVERGENZE009 musicology: pair-local projection of curated crosswalk, never changes original graph.
export function projectMusicology(crosswalk,authorKeys,nodes,a,b){
 const valid=new Map(nodes.map(n=>[n.id,n]));
 if(a===b||!valid.has(a)||!valid.has(b)||valid.get(a).hold||valid.get(b).hold)return {nodes:[],edges:[]};
 if(crosswalk?.schema!=="atlantis-convergence-crosswalk-v1")throw Error("Unsupported crosswalk");
 const ak=authorKeys.get(a),bk=authorKeys.get(b);if(!ak||!bk||ak===bk)return {nodes:[],edges:[]};
 const out={nodes:[],edges:[]},seen=new Set(valid.keys());
 for(const g of crosswalk.shared||[]){
  if(!["genre","genre_ensemble"].includes(g.kind)||!/^musicology:[a-z_]+:[a-z0-9-]+$/.test(g.id))throw Error("Invalid category");
  const aa=g.attestations.filter(v=>v.author===ak),bb=g.attestations.filter(v=>v.author===bk);
  if(!aa.length||!bb.length)continue;
  if(seen.has(g.id))throw Error("Musicology identity collision "+g.id);seen.add(g.id);
  const kind=g.kind==="genre"?"genre":"genre_ensemble";
  out.nodes.push({id:g.id,name:g.label,category:kind,derived:true});
  for(const [id,rows] of [[a,aa],[b,bb]])for(const [i,row] of rows.entries()){
   if(!/^[a-z0-9-]+$/.test(row.author)||!Array.isArray(row.path)||!row.branch_key||!row.catalogue_rows)throw Error("Invalid branch evidence");
   const url="https://github.com/SkenderAle/github-pages/blob/"+crosswalk.baseline+"/musurgia-atlantis/experimental/taxonomy-m046-"+row.author+".json";
   out.edges.push({id:g.id+":"+id+":"+i,source:id,target:g.id,kind,uncertain:row.row_kinds.some(k=>k!=="work"),label:"Repertorio · "+g.label,description:row.path.join(" → ")+" · "+row.catalogue_rows+" righe catalografiche (non numero di opere distinte)",status:"Convergenza tassonomica; non attesta influenza, rapporto personale o identità di opere",origin:"M046 · "+row.branch_key,originalId:row.branch_key,sources:[url]});
  }
 }
 return out;
}
