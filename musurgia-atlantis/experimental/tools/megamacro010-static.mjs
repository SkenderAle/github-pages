import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import {buildArtistRegistry} from '../convergenze/artist-registry.mjs';
import {projectReceptionPair} from '../convergenze/reception-pair.mjs';
const E='musurgia-atlantis/experimental';
const read=p=>JSON.parse(fs.readFileSync(path.join(E,p),'utf8'));
const tree=read('taxonomy-m046-historical-n00843.json').tree;
const walk=(n,parents=[])=>[[n,parents],...(n.children||[]).flatMap(c=>walk(c,[...parents,n.label]))];
const rows=walk(tree),leaves=rows.filter(([n])=>n.kind!=='branch');
assert.equal(new Set(rows.map(([n])=>n.key)).size,rows.length);
assert.equal(leaves.length,394);
const byKey=new Map(leaves.map(([n,p])=>[n.key,{n,p}]));
const added=leaves.filter(([n])=>n.key.startsWith('dotint008:milhaud:'));
assert.equal(added.length,62);
const aliases=leaves.filter(([n])=>n.display_alias_of);
assert.equal(aliases.length,6);
for(const [n] of aliases){const keep=byKey.get(n.display_alias_of)?.n;assert.ok(keep?.legacy_keys?.includes(n.key));}
const catalogue=new Map();
for(const name of fs.readdirSync(E+'/index-m044').filter(n=>/^part-.*\.txt$/.test(n)).sort()){
 const part=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(E+'/index-m044/'+name,'utf8'),'base64')));
 for(const key of ['milhaud','historical-n00843'])for(const row of part[key]?.catalogue||[]){assert.ok(!catalogue.has(row[0]),row[0]);catalogue.set(row[0],row);}
 if(catalogue.size===1024)break;
}
assert.equal(catalogue.size,1024);
for(const [n] of added){
 assert.ok(n.links?.length,n.key);
 for(const id of [...(n.source_catalogue?.rows||[]),...(n.documentary_parent?.rows||[])])assert.ok(catalogue.has(id),id);
 assert.ok(n.source_catalogue?.rows?.length||n.documentary_parent?.rows?.length,n.key);
}
const html=fs.readFileSync(E+'/index.html','utf8');
const refs=JSON.parse(html.match(/const rep042Rows=new Map\((\[.*?\])\.map\(x=>\[x.owner\+'\|'\+x.key,x\]\)\);/s)[1]);
assert.equal(refs.length,108);
const ref=refs.find(r=>r.owner==='historical-n00843'&&r.key==='dotint008:milhaud:81');
assert.equal(ref?.id,'n14330');
assert.ok(refs.some(r=>r.id==='n14937'));
const chunks=[...html.matchAll(/<script src="([^"]*preview\/data-\d+\.js)"/g)].map(m=>path.resolve(E,m[1]));
assert.ok(chunks.length);
const graph=JSON.parse(zlib.gunzipSync(Buffer.from(chunks.map(p=>fs.readFileSync(p,'utf8').match(/window\.__previewChunks\.push\("([A-Za-z0-9+/=]+)"\)/)[1]).join(''),'base64')));
const record=graph.records.find(r=>r.id===ref.row),target=graph.nodes.find(n=>n.id===ref.id);
assert.ok(record&&target&&!record.hold&&!target.hold);
for(const key of ['number','author','title'])assert.equal(record[key],ref[key]);
assert.deepEqual(record.targets,[ref.id]);
assert.equal(target.name,ref.targetName);
assert.ok(graph.links.some(e=>e.source===record.id&&e.target===target.id&&e.relation==='riferimento_documentario_candidato'));
assert.ok(graph.links.some(e=>e.source===target.id&&e.target==='n00843'&&e.relation==='autorita_fonte_candidata'));
console.log('PASS DOTINT008 static:',catalogue.size,'M044 records,',added.length,'new entries,',aliases.length,'legacy aliases, exact graph binding');
const reg=buildArtistRegistry(read('convergenze/artist-registry.json'));
const scope=read('convergenze/family-scope.json');
const family=reg.families.get('quadri'),deriv=family.relations.filter(e=>e.kind==='derives');
assert.equal(deriv.length,40);
for(const r of scope.records)assert.ok(deriv.some(e=>e.id===r.id&&e.from===r.sourceId&&e.to===r.targetId));
assert.equal(family.people.length,43);
assert.equal(family.objects.length,41);
assert.equal(family.relations.filter(e=>e.kind==='membership').length,3);
assert.equal(reg.artists.size,59);
assert.equal(reg.entities.size,112);
assert.equal(reg.edges.size,115);
console.log('PASS QUADRI baseline:',deriv.length,'preserved derivations, 43 identities, 41 works, three memberships');
assert.equal(projectReceptionPair(reg,'n00298','artist:reception:bowie').count,3);
assert.equal(projectReceptionPair(reg,'artist:reception:milva','artist:reception:simone').count,4);
assert.equal(projectReceptionPair(reg,'artist:reception:morrison','n00298').count,4);
assert.equal(projectReceptionPair(reg,'artist:reception:bowie','n00333').count,0);
console.log('PASS GENREG static: reception semantics');

const fresh=scope.records.filter(r=>r.id.startsWith('quadri-census004:'));
assert.equal(fresh.length,6);
const signature=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(' ').sort().join(' ');
const manifest=read('index-m044/manifest.json'),specialist=read('index-m059.json');
for(const r of fresh){
 const sig=signature(r.authorName);
 const hits=[...graph.nodes,...manifest.groups,...specialist.authors].filter(n=>signature(n.name||n.label)===sig);
 assert.equal(hits.length,0,'Identity requires reconciliation: '+r.authorName+' '+JSON.stringify(hits.map(n=>n.id||n.key)));
 assert.ok(r.sources.length>=2,r.id);
}
assert.equal(fresh.filter(r=>r.predicate.includes('parziale')).length,2);
assert.equal(fresh.find(r=>r.id==='quadri-census004:schyns').sourceId,'n00600');
console.log('PASS QUADRI-CENSUS004: six documented versions, collision guard, two partial arrangements, Schyns from Ravel');

const catalogues=new Map(),wants=new Set(['martucci','historical-n13120','castelnuovo','historical-n01348']);
for(const name of fs.readdirSync(E+'/index-m044').filter(n=>/^part-.*\.txt$/.test(n)).sort()){
 const part=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(E+'/index-m044/'+name,'utf8'),'base64')));
 for(const key of wants)for(const row of part[key]?.catalogue||[]){
  if(!catalogues.has(key))catalogues.set(key,new Map());
  const m=catalogues.get(key);assert.ok(!m.has(row[0]),row[0]);m.set(row[0],row);
 }
}
for(const [owner,slug,expected,oldCount] of [['historical-n13120','martucci',39,12],['historical-n01348','castelnuovo',7,48]]){
 const current=walk(read('taxonomy-m046-'+owner+'.json').tree);
 const all=current.filter(([n])=>n.kind!=='branch');
 const fresh=all.filter(([n])=>n.key.startsWith(slug==='martucci'?'dotint009:':'dotint010:'));
 assert.equal(new Set(current.map(([n])=>n.key)).size,current.length);
 assert.equal(all.length,oldCount+expected+(slug==='martucci'?62:139));assert.equal(fresh.length,expected);
 const cat=new Map([...(catalogues.get(owner)||[]),...(catalogues.get(slug)||[])]);
 const used=new Set();
 const op=s=>String(s||'').trim().toLowerCase().replace(/^op\.\s*/,'').replace(/\s+/g,'');
 for(const [n,p] of fresh){
   assert.ok(n.links?.length,n.key);
   assert.equal(n.source_catalogue.rows.length,2,n.key);
   const pair=n.source_catalogue.rows.map(id=>{assert.ok(!used.has(id),id);used.add(id);const r=cat.get(id);assert.ok(r,id);return r;});
   for(const r of pair)assert.equal(op(r[2]),op(n.identifier),n.key+' catalogue opus '+r[0]);
   assert.equal(new Set(pair.map(r=>r[8])).size,2,n.key+' two distinct catalogue views');
   assert.equal(all.filter(([m])=>op(m.identifier)===op(n.identifier)).length,1,n.key+' opus collision in taxonomy');
 }
 console.log('PASS '+slug+' static',fresh.length,'new entries,',used.size,'catalogue witnesses, preserved',oldCount,'previous entries');
}

for(const [owner,slug,expected,collections,rowsExpected] of [['historical-n13120','martucci',42,31,94],['historical-n01348','castelnuovo',11,0,22]]){
 const current=walk(read('taxonomy-m046-'+owner+'.json').tree);
 const fresh=current.filter(([n])=>n.key.startsWith(slug==='martucci'?'dotint009b:':'dotint010b:'));
 const cat=new Map([...(catalogues.get(owner)||[]),...(catalogues.get(slug)||[])]);
 const used=new Set();
 const op=s=>String(s||'').trim().toLowerCase().replace(/^op\.\s*/,'').replace(/\s+/g,'');
 assert.equal(fresh.filter(([n])=>n.kind!=='branch').length,expected);
 assert.equal(fresh.filter(([n])=>n.scope==='collection').length,collections);
 for(const [n,p] of fresh){
   assert.ok(n.links?.length,n.key);
   assert.equal(n.source_catalogue.rows.length,2,n.key);
   const pair=n.source_catalogue.rows.map(id=>{assert.ok(!used.has(id),id);used.add(id);const r=cat.get(id);assert.ok(r,id);return r;});
   for(const r of pair)assert.equal(op(r[2]),op(n.identifier),n.key+' catalogue opus '+r[0]);
   assert.equal(new Set(pair.map(r=>r[8])).size,2,n.key+' two distinct catalogue views');
   assert.equal(current.filter(([m])=>m.identifier&&op(m.identifier)===op(n.identifier)).length,1,n.key+' opus collision in taxonomy');
   if(n.scope==='component')assert.ok(p.some(label=>fresh.some(([m])=>m.scope==='collection'&&m.label===label&&m.children?.some(c=>c.key===n.key))));
 }
 assert.equal(used.size,rowsExpected);
 if(slug==='martucci'){
   assert.equal(fresh.filter(([n])=>n.scope==='collection'&&n.children).length,5);
   assert.equal(fresh.filter(([n])=>n.scope==='component').length,16);
 }
 console.log('PASS '+slug+' expansion',expected,'new leaves,',collections,'collections,',used.size,'catalogue witnesses');
}

for(const [owner,slug,expected,total] of [['historical-n13120','martucci',14,113],['historical-n01348','castelnuovo',49,194]]){
 const current=walk(read('taxonomy-m046-'+owner+'.json').tree);
 const fresh=current.filter(([n])=>n.key.startsWith(slug==='martucci'?'dotint009c:':'dotint010c:'));
 const cat=new Map([...(catalogues.get(owner)||[]),...(catalogues.get(slug)||[])]);
 const used=new Set();
 const op=s=>String(s||'').trim().toLowerCase().replace(/^op\.\s*/,'').replace(/\s+/g,'');
 assert.equal(current.filter(([n])=>n.kind!=='branch').length,total);
 assert.equal(fresh.length,expected);
 const priorIds=new Set(current.filter(([n])=>!fresh.some(([m])=>m.key===n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));
 for(const [n,p] of fresh){
   assert.ok(n.links?.length,n.key);
   assert.equal(n.source_catalogue.rows.length,2,n.key);
   const pair=n.source_catalogue.rows.map(id=>{assert.ok(!used.has(id)&&!priorIds.has(id),id);used.add(id);const r=cat.get(id);assert.ok(r,id);return r;});
   for(const r of pair)assert.equal(op(r[2]),op(n.identifier),n.key+' catalogue opus '+r[0]);
   assert.equal(new Set(pair.map(r=>r[8])).size,2,n.key+' two distinct catalogue views');
   if(n.identifier)assert.equal(current.filter(([m])=>m.identifier&&op(m.identifier)===op(n.identifier)).length,1,n.key+' opus collision in taxonomy');
   else assert.equal(n.scope,'version');
 }
 assert.equal(used.size,expected*2);
 if(slug==='martucci'){
  assert.equal(fresh.filter(([n])=>n.scope==='version').length,12);
  assert.equal(fresh.filter(([n])=>n.scope==='derivative').length,2);
 }
 console.log('PASS '+slug+' versions and repertoire',expected,'new entries,',used.size,'catalogue witnesses');
}

for(const [owner,slug,expected,total] of [['historical-n13120','martucci',6,113],['historical-n01348','castelnuovo',23,194]]){
 const current=walk(read('taxonomy-m046-'+owner+'.json').tree);
 const fresh=current.filter(([n])=>n.key.startsWith(slug==='martucci'?'dotint009d:':'dotint010d:'));
 const cat=new Map([...(catalogues.get(owner)||[]),...(catalogues.get(slug)||[])]);
 const used=new Set();
 const op=s=>String(s||'').trim().toLowerCase().replace(/^op\.\s*/,'').replace(/\s+/g,'');
 assert.equal(current.filter(([n])=>n.kind!=='branch').length,total);
 assert.equal(fresh.length,expected);
 const priorIds=new Set(current.filter(([n])=>!fresh.some(([m])=>m.key===n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));
 for(const [n,p] of fresh){
   assert.ok(n.links?.length,n.key);
   assert.equal(n.source_catalogue.rows.length,2,n.key);
   const pair=n.source_catalogue.rows.map(id=>{assert.ok(!used.has(id)&&!priorIds.has(id),id);used.add(id);const r=cat.get(id);assert.ok(r,id);return r;});
   for(const r of pair)if(n.identifier)assert.equal(op(r[2]),op(n.identifier),n.key+' catalogue opus '+r[0]);else assert.ok(['','s.n.','sn','s.n'].includes(op(r[2])),n.key+' unexpected number '+r[2]);
   assert.equal(new Set(pair.map(r=>r[8])).size,2,n.key+' two distinct catalogue views');
   if(n.identifier)assert.equal(current.filter(([m])=>m.identifier&&op(m.identifier)===op(n.identifier)).length,1,n.key+' opus collision');
 }
 assert.equal(used.size,expected*2);
 console.log('PASS MEGA006 lot '+slug,expected,'new entries,',used.size,'catalogue witnesses');
}
const nextQuadri=scope.records.filter(r=>r.id.startsWith('quadri-census005:'));
assert.equal(nextQuadri.length,3);
for(const r of nextQuadri){
 const sig=signature(r.authorName),hits=[...graph.nodes,...manifest.groups,...specialist.authors].filter(n=>signature(n.name||n.label)===sig);
 assert.equal(hits.length,0,'Identity requires reconciliation: '+r.authorName);
 assert.ok(r.sources.length>=2);
}
assert.equal(nextQuadri.filter(r=>r.predicate.includes('parziale')).length,2);
console.log('PASS MEGA006 lot Quadri: three editions and collision guard');
const {genealogyRecords}=await import('../convergenze/genealogy-data.mjs');
const {projectGenealogy}=await import('../convergenze/genealogy.mjs');
const r=genealogyRecords.find(r=>r.id==='genealogia006-verdi-martucci:ballo');
assert.ok(r);
assert.equal(graph.nodes.find(n=>n.id===r.source.graphId)?.name,'Un ballo in maschera');
assert.ok(graph.links.some(e=>e.source===r.source.graphId&&e.target==='n00395'&&e.relation==='autorita_fonte_candidata'));
const m=walk(read('taxonomy-m046-historical-n13120.json').tree).find(([n])=>n.key===r.target.key);
assert.ok(m&&m[1].includes('Pianoforte a quattro mani'));
const v=walk(read('taxonomy-m046-verdi.json').tree).find(([n])=>n.key===r.source.key);
assert.ok(v&&v[0].label===r.source.label);
const binding=new Map(Object.entries(read('convergenze/convergence014-bindings.json')));
const p=projectGenealogy({nodes:graph.nodes,edges:[]},binding,'n00395','n13120',genealogyRecords);
assert.equal(p.count,1);assert.ok(p.edges.some(e=>e.id===r.id&&e.source==='n15046'));
console.log('PASS MEGA006 lot Verdi–Martucci: source identity and four-hand paraphrase');

const newMilhaud=leaves.filter(([n])=>n.key.startsWith('dotint008b:milhaud:'));
assert.equal(newMilhaud.length,6);
const usedMilhaud=new Set(leaves.filter(([n])=>!n.key.startsWith('dotint008b:milhaud:')).flatMap(([n])=>n.source_catalogue?.rows||[]));
const newIds=new Set();
for(const [n,p] of newMilhaud){
 assert.ok(p.includes('Pianoforte'));
 assert.equal(n.links.length>=2,true);
 assert.equal(n.source_catalogue.rows.length,2);
 for(const id of n.source_catalogue.rows){assert.ok(catalogue.has(id)&&!usedMilhaud.has(id)&&!newIds.has(id),id);newIds.add(id);}
 const pair=n.source_catalogue.rows.map(id=>catalogue.get(id));
 assert.equal(new Set(pair.map(x=>x[8])).size,2);
 for(const x of pair)assert.equal(String(x[2]).trim().toLowerCase().replace(/^op\.\s*/,''),n.identifier.toLowerCase().replace(/^op\.\s*/,''));
}
console.log('PASS MEGA007 LOT 1: six piano works, twelve catalogue witnesses');
const shakespeare=walk(read('taxonomy-m046-historical-n01348.json').tree).filter(([n])=>n.key.startsWith('dotint010b:castelnuovo:')&&n.literary_source);
assert.equal(shakespeare.length,11);
assert.equal(new Set(shakespeare.map(([n])=>n.literary_source.title)).size,11);
for(const [n] of shakespeare){assert.equal(n.literary_source.author,'William Shakespeare');assert.equal(n.literary_source.relation,'Ispirazione letteraria');assert.ok(n.state.includes(n.literary_source.title));assert.ok(n.links.includes(n.literary_source.sources[0]));}
assert.ok(!genealogyRecords.some(r=>r.source.author==='shakespeare'),'literary antecedent incorrectly in musical genealogy');
console.log('PASS MEGA007 LOT 2: eleven distinct literary sources, no musical transcription assertion');
const martucciRows=walk(read('taxonomy-m046-historical-n13120.json').tree);
const own=martucciRows.filter(([n])=>n.derives_from&&n.key.includes('symphony-'));
assert.equal(own.length,2);
for(const [n] of own){assert.equal(n.scope,'version');assert.equal(n.derives_from.author,'historical-n13120');assert.ok(martucciRows.some(([x])=>x.key===n.derives_from.key&&x.key!==n.key));assert.ok(n.state.includes(String(n.derives_from.year)));}
const op1=martucciRows.find(([n])=>n.key==='dotint009c:martucci:1')[0];
assert.equal(op1.musical_source.title,'La forza del destino');
assert.ok(op1.links.some(x=>x.includes('imslp.org')));
assert.equal(walk(read('taxonomy-m046-verdi.json').tree).filter(([n])=>n.label==='La forza del destino').length,2);
assert.ok(!genealogyRecords.some(r=>r.target.key===op1.key),'ambiguous redaction falsely linked');
console.log('PASS MEGA007 LOT 3: two own versions linked to known keys, op.1 work-level source without invented redaction');
const newQuadri=scope.records.filter(r=>r.id.startsWith('quadri-census006:'));
assert.equal(newQuadri.length,4);
for(const r of newQuadri){
 const sig=signature(r.authorName),hits=[...graph.nodes,...manifest.groups,...specialist.authors].filter(n=>signature(n.name||n.label)===sig);
 assert.equal(hits.length,0,'Identity requires reconciliation: '+r.authorName);
 assert.ok(r.sources.length>=2);
 assert.ok(family.relations.some(e=>e.id===r.id&&e.from===r.sourceId&&e.to===r.targetId));
}
assert.equal(newQuadri.filter(r=>r.predicate.includes('parziale')).length,3);
console.log('PASS MEGA007 LOT 4: four documented editions, identity collision guard');

const newMilhaudVersions=leaves.filter(([n])=>n.key.startsWith('dotint008c:milhaud:'));
assert.equal(newMilhaudVersions.length,6);
const usedBefore008=new Set(leaves.filter(([n])=>!n.key.startsWith('dotint008c:milhaud:')).flatMap(([n])=>n.source_catalogue?.rows||[]));
const ids008=new Set();
for(const [n,p] of newMilhaudVersions){
 assert.equal(n.scope,'version');assert.ok(n.links.length>=2);
 assert.ok(p.some(x=>/pianoforte|pianoforti/i.test(x)));
 assert.equal(n.source_catalogue.rows.length,2);
 for(const id of n.source_catalogue.rows){assert.ok(catalogue.has(id)&&!usedBefore008.has(id)&&!ids008.has(id),id);ids008.add(id);}
 const pair=n.source_catalogue.rows.map(id=>catalogue.get(id));
 assert.equal(new Set(pair.map(x=>x[8])).size,2);
 for(const x of pair)assert.equal(String(x[2]).trim().toLowerCase().replace(/^op\.\s*/,''),n.identifier.toLowerCase().replace(/^op\.\s*/,''));
}
console.log('PASS MEGA008 LOT 1: six distinct keyboard versions, twelve non-reused catalogue witnesses');
const orch=martucciRows.filter(([n])=>n.key.startsWith('dotint009c:martucci:orchestral-')&&n.derives_from);
assert.equal(orch.length,9);
assert.equal(orch.filter(([n])=>n.derives_from.source_part).length,8);
for(const [n] of orch){
 const d=n.derives_from;assert.ok(martucciRows.some(([x])=>x.key===d.key&&x.key!==n.key));
 assert.ok(n.state.includes(String(d.year)));assert.ok(d.sources.length);
 if(d.source_part)assert.ok(d.source_part.number>0&&d.source_part.title);
}
console.log('PASS MEGA008 LOT 2: nine orchestration source references; eight explicitly partial');
const cRows=walk(read('taxonomy-m046-historical-n01348.json').tree);
const newShakes=cRows.filter(([n])=>n.key.startsWith('dotint010e:castelnuovo:'));
assert.equal(newShakes.length,3);
assert.equal(cRows.filter(([n])=>n.literary_source).length,19);
for(const [n] of newShakes){assert.equal(n.literary_source.author,'William Shakespeare');assert.ok(n.links.includes(n.literary_source.sources[0]));}
assert.equal(cRows.filter(([n])=>n.identifier==='Op. 76').length,1);
assert.equal(cRows.filter(([n])=>n.identifier==='Op. 181').length,1);
console.log('PASS MEGA008 LOT 3: three new works and five existing literary-source enrichments');
const quad008=scope.records.filter(r=>r.id.startsWith('quadri-census007:'));
assert.equal(quad008.length,4);
assert.equal(quad008.filter(r=>r.reusesArtist).length,1);
for(const r of quad008){
 const sig=signature(r.authorName),hits=[...graph.nodes,...manifest.groups,...specialist.authors].filter(n=>signature(n.name||n.label)===sig);
 assert.equal(hits.length,0,'Identity requires reconciliation: '+r.authorName);
 assert.ok(r.sources.length>=2);
 assert.ok(family.relations.some(e=>e.id===r.id&&e.from===r.sourceId&&e.to===r.targetId));
}
const sw='family:person:michael-sweeney';
assert.equal(family.people.filter(p=>p.id===sw).length,1);
assert.equal(family.relations.filter(e=>e.kind==='credit'&&e.from===sw).length,2);
const {buildQuadriIndex,projectQuadriPair}=await import('../convergenze/quadri-search.mjs');
const qi=buildQuadriIndex(graph,binding,genealogyRecords,scope);
assert.equal(qi.newNodes.filter(n=>n.id===sw).length,1);
assert.equal(qi.credits.get(sw).length,2);
const swPair=projectQuadriPair(qi,sw,'n00333');
assert.equal(swPair.count,2);
assert.ok(swPair.edges.some(e=>e.id==='quadri-census006:michael-sweeney'));
assert.ok(swPair.edges.some(e=>e.id==='quadri-census007:michael-sweeney-musicworks'));
console.log('PASS MEGA008 LOT 4: four versions, one reused artist, two independent Sweeney paths');

const mega009=leaves.filter(([n])=>/^dotint009[123]:milhaud:/.test(n.key));
assert.equal(mega009.length,21);
const old009=new Set(leaves.filter(([n])=>!/^dotint009[123]:milhaud:/.test(n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));
const ids009=new Set();
for(const [n,p] of mega009){
 assert.equal(n.source_catalogue.rows.length,2);
 assert.ok(n.links.some(u=>u.includes('ressources.ircam.fr')));
 for(const id of n.source_catalogue.rows){assert.ok(catalogue.has(id)&&!old009.has(id)&&!ids009.has(id),id);ids009.add(id);}
 const pair=n.source_catalogue.rows.map(id=>catalogue.get(id));
 assert.equal(new Set(pair.map(x=>x[8])).size,2);
 for(const x of pair)assert.equal(String(x[2]).trim().toLowerCase().replace(/^op\.\s*/,''),n.identifier.toLowerCase().replace(/^op\.\s*/,''));
}
for(const [lot,n] of [[1,5],[2,8],[3,8]]){
 assert.equal(mega009.filter(([r])=>r.key.startsWith('dotint009'+lot+':')).length,n);
 console.log('PASS MEGA009 LOT '+lot+': '+n+' distinct catalogue entries');
}
const sd=mega009.find(([n])=>n.key==='dotint0093:milhaud:67b')[0];
assert.equal(sd.derives_from.key,'dotint008b:milhaud:67');
assert.ok(leaves.some(([n])=>n.key===sd.derives_from.key));
assert.equal(martucciRows.filter(([n])=>n.derives_from).length,11);
console.log('PASS MEGA009 LOT 4: twelve explicit reciprocal source references, eight component-scoped');

const bulkM=leaves.filter(([n])=>/^mega010[vi]:milhaud:/.test(n.key));
const bulkG=cRows.filter(([n])=>n.key.startsWith('mega010g:castelnuovo:'));
assert.equal(bulkM.length,89);
assert.equal(bulkG.length,53);
assert.equal(bulkM.filter(([n])=>n.key.startsWith('mega010v:')).length,51);
assert.equal(bulkM.filter(([n])=>n.key.startsWith('mega010i:')).length,38);
const op010=s=>String(s||'').trim().toLowerCase().replace(/^op\.\s*/,'').replace(/\s+/g,'');
const ccat010=new Map([...(catalogues.get('historical-n01348')||[]),...(catalogues.get('castelnuovo')||[])]);
const used010=new Set();
for(const [bulk,all,cat] of [[bulkM,leaves,catalogue],[bulkG,cRows,ccat010]]){
 const keys=new Set(bulk.map(([n])=>n.key));
 const prior=new Set(all.filter(([n])=>!keys.has(n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));
 for(const [n,p] of bulk){
  assert.equal(n.source_catalogue.rows.length,2,n.key);
  assert.ok(n.links.some(u=>!u.includes('flaminioonline.it')),n.key);
  const pair=n.source_catalogue.rows.map(id=>{assert.ok(cat.has(id)&&!prior.has(id)&&!used010.has(id),id);used010.add(id);return cat.get(id);});
  assert.equal(new Set(pair.map(x=>x[8])).size,2,n.key);
  for(const x of pair)assert.equal(op010(x[2]),op010(n.identifier),n.key+' source '+x[0]);
  assert.equal(all.filter(([m])=>op010(m.identifier)===op010(n.identifier)).length,1,n.key);
  if(n.key.startsWith('mega010g:')){assert.equal(n.scope,'component');assert.ok(p.includes('Greeting Cards (op. 170)'));}
 }
}
assert.equal(used010.size,284);
const greeting=cRows.find(([n])=>n.key==='mega010:castelnuovo:greeting-cards')[0];
assert.equal(greeting.kind,'branch');assert.equal(greeting.scope,'collection');
assert.equal(greeting.children.length,10);
assert.equal(new Set(bulkG.map(([n])=>n.identifier)).size,53);
console.log('PASS MEGA010: 89 Milhaud routes, 53 Greeting Cards components, 284 unique paired witnesses; collection preserved');
