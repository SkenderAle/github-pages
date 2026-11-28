// Make audited taxonomy definitions available across lots without importing their works.
import assert from "node:assert/strict";
export function shareTaxonomy(base,cumulative,overlay){
 const before=JSON.stringify(base),ids=new Set(base.nodes.map(n=>n.id)),nm=new Map(cumulative.nodes.map(n=>[n.id,n])),added=[];
 for(const n of overlay.nodes){assert.equal(n.category,"generi_forme");if(ids.has(n.id))continue;const v=nm.get(n.id);assert.equal(v?.category,"generi_forme");added.push(structuredClone(v));ids.add(n.id);}
 const links=base.links.slice(),triples=new Set(links.map(e=>JSON.stringify([e.source,e.target,e.relation]))),addedLinks=[];
 for(const e of cumulative.links){if(e.relation!=="genere_contiene_sottogenere"||!e.id.includes(":a650:")||!ids.has(e.source)||!ids.has(e.target))continue;const k=JSON.stringify([e.source,e.target,e.relation]);if(triples.has(k))continue;triples.add(k);addedLinks.push(structuredClone(e));}
 const result={...base,nodes:[...base.nodes,...added],links:[...links,...addedLinks],counts:{...base.counts,nodes:base.nodes.length+added.length,links:base.links.length+addedLinks.length}};
 assert.equal(JSON.stringify(base),before);assert.ok(added.every(n=>n.category==="generi_forme"));return result;
}
