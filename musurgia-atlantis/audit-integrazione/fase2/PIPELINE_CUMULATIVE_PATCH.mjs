// Generic append-only audit graph patch; no semantic approval implied.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
const digest=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const typed={compone:["persone","opere"],elabora_melodia_tradizionale:["persone","opere"],contribuisce_alla_composizione:["persone","opere"],appartiene_al_genere_o_forma:["opere","generi_forme"],parte_di_raccolta:["opere","opere"],genere_contiene_sottogenere:["generi_forme","generi_forme"],riferimento_documentario:["documentazione","opere"]};
export function deriveAppendPatch(base,candidate){
 const nm=new Map(candidate.nodes.map(n=>[n.id,n])),em=new Map(candidate.links.map(e=>[e.id,e]));assert.equal(nm.size,candidate.nodes.length);assert.equal(em.size,candidate.links.length);
 for(const n of base.nodes)assert.deepEqual(nm.get(n.id),n,"previous node changed "+n.id);
 for(const e of base.links)assert.deepEqual(em.get(e.id),e,"previous edge changed "+e.id);
 const oldN=new Set(base.nodes.map(n=>n.id)),oldE=new Set(base.links.map(e=>e.id));
 return {schema:"atlantis-append-audit-v1",status:"PREVIEW_ONLY",base_digest:digest(base),nodes:candidate.nodes.filter(n=>!oldN.has(n.id)),links:candidate.links.filter(e=>!oldE.has(e.id))};
}
export function applyAppendPatch(base,patch,mode="off"){
 if(mode==="off")return base;
 assert.equal(mode,"isolated-audit-preview");assert.equal(patch.schema,"atlantis-append-audit-v1");assert.equal(patch.status,"PREVIEW_ONLY");assert.equal(patch.base_digest,digest(base));
 const old=digest(base),nm=new Map(base.nodes.map(n=>[n.id,n])),em=new Set(base.links.map(e=>e.id));assert.equal(nm.size,base.nodes.length);assert.equal(em.size,base.links.length);
 for(const n of patch.nodes){
  assert.ok(!nm.has(n.id)&&["opere","persone","generi_forme","documentazione"].includes(n.category),"node collision/category "+n.id);
  assert.ok(n.category==="documentazione"?n.visibility==="documentary":n.visibility==="musical"&&n.quality==="AUDIT_PREVIEW_NOT_CERTIFIED","node status "+n.id);
  nm.set(n.id,n);
 }
 for(const e of patch.links){
  const t=typed[e.relation];assert.ok(t&&!em.has(e.id)&&e.source!==e.target&&nm.get(e.source)?.category===t[0]&&nm.get(e.target)?.category===t[1],"invalid edge "+e.id);
  assert.equal(e.quality,"AUDIT_PREVIEW_NOT_CERTIFIED");
  assert.ok(e.relation==="riferimento_documentario"?e.visibility==="documentary":e.status==="PROPOSED_NOT_ACTIVE"&&e.visibility==="musical","edge status "+e.id);em.add(e.id);
 }
 const result={...structuredClone(base),nodes:[...structuredClone(base.nodes),...structuredClone(patch.nodes)],links:[...structuredClone(base.links),...structuredClone(patch.links)],counts:{...base.counts,nodes:nm.size,links:em.size}};
 assert.equal(digest(base),old);return result;
}
export function testAppendPatch(){
 const g={nodes:[{id:"a",category:"persone"},{id:"w",category:"opere"}],links:[]},p={schema:"atlantis-append-audit-v1",status:"PREVIEW_ONLY",base_digest:digest(g),nodes:[],links:[{id:"e",source:"a",target:"w",relation:"compone",quality:"AUDIT_PREVIEW_NOT_CERTIFIED",status:"PROPOSED_NOT_ACTIVE",visibility:"musical"}]};
 assert.equal(applyAppendPatch(g,p),g);assert.equal(applyAppendPatch(g,p,"isolated-audit-preview").links.length,1);
 for(const bad of [{...p,base_digest:"wrong"},{...p,links:[{...p.links[0],target:"a"}]},{...p,links:[{...p.links[0],status:"ACTIVE"}]}])assert.throws(()=>applyAppendPatch(g,bad,"isolated-audit-preview"));
 assert.throws(()=>deriveAppendPatch(g,{...g,nodes:[g.nodes[1]]}));return true;
}
