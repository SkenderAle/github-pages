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
assert.equal(leaves.length,401);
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
assert.equal(deriv.length,44);
for(const r of scope.records)assert.ok(deriv.some(e=>e.id===r.id&&e.from===r.sourceId&&e.to===r.targetId));
assert.equal(family.people.length,47);
assert.equal(family.objects.length,45);
assert.equal(family.relations.filter(e=>e.kind==='membership').length,3);
assert.equal(reg.artists.size,63);
assert.equal(reg.entities.size,120);
assert.equal(reg.edges.size,123);
console.log('PASS QUADRI baseline:',deriv.length,'preserved derivations, 47 identities, 45 works, three memberships');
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
 assert.equal(all.length,oldCount+expected+(slug==='martucci'?62:141));assert.equal(fresh.length,expected);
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

for(const [owner,slug,expected,total] of [['historical-n13120','martucci',14,113],['historical-n01348','castelnuovo',49,196]]){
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

for(const [owner,slug,expected,total] of [['historical-n13120','martucci',6,113],['historical-n01348','castelnuovo',23,196]]){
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

// MEGA011 exact leaf delta; no duplicate sibling labels or witness reuse.
const delta011=[{"key":"w-f0ffbd43941941548cc8","identifier":"Op. 78","rows":["f042637","f053511"],"parent":[],"added":false},{"key":"w-75b28116b39e79347e2c","identifier":"Op. 258","rows":["f079318","f096307"],"parent":[],"added":false},{"key":"w-690b10fb68e0e16883e1","identifier":"Op. 238","rows":["f019640","f009689"],"parent":[],"added":false},{"key":"w-85845814ad1686bdf2b5","identifier":"Op. 408","rows":["f056727","f098280"],"parent":[],"added":false},{"key":"w-bbab91c8aa3a2f4087e6","identifier":"Op. 100","rows":["f027263","f013220"],"parent":[],"added":false},{"key":"w-18ef2dfcbf24443bc6a0","identifier":"Op. 76","rows":["f054544","f089249"],"parent":[],"added":false},{"key":"w-1266c7a0ccda523a32c9","identifier":"Op. 337","rows":["f012951","f095259"],"parent":[],"added":false},{"key":"w-f69d70aa0a6dbf933c0b","identifier":"Op. 324","rows":["f071265","f015474"],"parent":[],"added":false},{"key":"w-8fef21778be09c5bd056","identifier":"Op. 5","rows":["f047030","f063222"],"parent":[],"added":false},{"key":"w-d3ba306ad392ae6ffd83","identifier":"Op. 218","rows":["f055557","f012845"],"parent":[],"added":false},{"key":"w-df26ea6101f34f6b6310","identifier":"Op. 232","rows":["f006808","f075631"],"parent":[],"added":false},{"key":"w-69edefa580d61e3aa348","identifier":"Op. 252","rows":["f066148","f011345"],"parent":[],"added":false},{"key":"w-4deb229fe6617a8a239f","identifier":"Op. 268","rows":["f009548","f042518"],"parent":[],"added":false},{"key":"w-9573f73f1acc7438022e","identifier":"Op. 291 n. 1","rows":[],"parent":["f057807","f005949"],"added":false},{"key":"w-96ea8fcd3ab739bed2c7","identifier":"Op. 291 n. 2","rows":[],"parent":["f057807","f005949"],"added":false},{"key":"w-2ecf0c32e7eeb04ae9ed","identifier":"Op. 303","rows":["f034817","f036479"],"parent":[],"added":false},{"key":"w-50a68ae0f47550922cd7","identifier":"Op. 307","rows":["f077620","f081055"],"parent":[],"added":false},{"key":"w-e8bbd9852d453cf8a87d","identifier":"Op. 308","rows":["f001098","f004611"],"parent":[],"added":false},{"key":"w-1e778502941eb304d596","identifier":"Op. 16","rows":["f067739","f103181"],"parent":[],"added":false},{"key":"w-9c7606c427dee41be558","identifier":"Op. 32","rows":["f024411","f049262"],"parent":[],"added":false},{"key":"w-de4f2e97d9b4cf2f575c","identifier":"Op. 46","rows":["f072759","f038766"],"parent":[],"added":false},{"key":"w-7fa373932be1d38c8cfc","identifier":"Op. 64","rows":["f024306","f007456"],"parent":[],"added":false},{"key":"w-f10c100394aaf426a32e","identifier":"Op. 77","rows":["f029048","f050824"],"parent":[],"added":false},{"key":"w-e3ab4fab9d72690a83da","identifier":"Op. 87","rows":["f057701","f004284"],"parent":[],"added":false},{"key":"w-97ea537459d0aeb90578","identifier":"Op. 121","rows":["f047197","f041495"],"parent":[],"added":false},{"key":"w-fe87c36f86f25b378841","identifier":"Op. 140","rows":["f055236","f019873"],"parent":[],"added":false},{"key":"w-9737f8ab37a0ccf6b7f8","identifier":"Op. 312","rows":["f031454","f045198"],"parent":[],"added":false},{"key":"w-681ff7e1a8eee4a59138","identifier":"Op. 443","rows":["f056125","f011394"],"parent":[],"added":false},{"key":"w-cd886177446de87aa8fa","identifier":"Op. 316","rows":["f025708","f042526"],"parent":[],"added":false},{"key":"w-cec8e4c8a4d6de4ac053","identifier":"Op. 325","rows":["f058870","f012870"],"parent":[],"added":false},{"key":"w-7bbe696692ee8a4c60f7","identifier":"Op. 350","rows":["f012793","f006878"],"parent":[],"added":false},{"key":"w-bcc76822fff408231a27","identifier":"Op. 368","rows":["f095311","f058123"],"parent":[],"added":false},{"key":"w-9ae336e811024205738d","identifier":"Op. 3","rows":["f017861","f000489"],"parent":[],"added":false},{"key":"w-768f542f750347db3071","identifier":"Op. 40","rows":["f046056","f008642"],"parent":[],"added":false},{"key":"w-9a616444adc1543cb069","identifier":"Op. 428","rows":["f016134","f093656"],"parent":[],"added":false},{"key":"w-e5565d6bd4927f669e5e","identifier":"Op. 274","rows":["f032520","f010736"],"parent":[],"added":false},{"key":"mega011:milhaud:335","identifier":"Op. 335","rows":["f084817","f023599"],"parent":[],"added":true},{"key":"mega011:milhaud:389","identifier":"Op. 389","rows":["f033388","f075388"],"parent":[],"added":true},{"key":"mega011:milhaud:414","identifier":"Op. 414","rows":["f025485","f035003"],"parent":[],"added":true},{"key":"mega011:milhaud:420","identifier":"Op. 420","rows":["f056159","f102613"],"parent":[],"added":true},{"key":"mega011:milhaud:432","identifier":"Op. 432","rows":["f093931","f040218"],"parent":[],"added":true},{"key":"mega011:milhaud:417","identifier":"Op. 417","rows":["f045867","f005278"],"parent":[],"added":true},{"key":"mega011:milhaud:435","identifier":"Op. 435","rows":["f027727","f098025"],"parent":[],"added":true},{"key":"w-250487bc7cd32b157445","identifier":"Op. 33","rows":["f093099","f081315"],"parent":[],"added":false},{"key":"w-79733c1ad7fa9593fb46","identifier":"Op. 373","rows":["f092146","f074871"],"parent":[],"added":false},{"key":"w-49324cf3daace8711693","identifier":"Op. 361","rows":["f020446","f040047"],"parent":[],"added":false},{"key":"w-49490bd5b55167801780","identifier":"Op. 136","rows":["f002530","f025126"],"parent":[],"added":false},{"key":"w-be0fd69ee4143537b4d1","identifier":"Op. 255","rows":["f063289","f066436"],"parent":[],"added":false},{"key":"w-4b7620baca528260060c","identifier":"Op. 197","rows":["f000095","f077247"],"parent":[],"added":false},{"key":"w-fd5037729c6b31589b92","identifier":"Op. 278","rows":["f091459","f042410"],"parent":[],"added":false},{"key":"w-033c7d4109935b041569","identifier":"Op. 228","rows":["f097945","f094265"],"parent":[],"added":false},{"key":"w-86ef363d15f5d613038c","identifier":"Op. 394","rows":["f034393","f080512"],"parent":[],"added":false},{"key":"w-dd1a45c82d0bb17e20a0","identifier":"Op. 407","rows":["f062353","f053322"],"parent":[],"added":false},{"key":"w-98553a97b11ab00d337e","identifier":"Op. 365","rows":["f039507","f026093"],"parent":[],"added":false},{"key":"w-790f4831cab8084dc804","identifier":"Op. 109","rows":["f059837","f101885"],"parent":[],"added":false},{"key":"w-9ee59bbe0d8dd877bb88","identifier":"Op. 127","rows":["f058277","f041307"],"parent":[],"added":false},{"key":"w-7df8d168d82e4ae35285","identifier":"Op. 225","rows":["f096164","f030328"],"parent":[],"added":false},{"key":"w-ceb3f013fd0c27cc0a18","identifier":"Op. 270","rows":["f019215","f078069"],"parent":[],"added":false},{"key":"w-2357b3036eb167461fa8","identifier":"Op. 295","rows":["f009172","f089596"],"parent":[],"added":false},{"key":"w-3a6a7c837d661f64fe66","identifier":"Op. 346","rows":["f071507","f083091"],"parent":[],"added":false},{"key":"milhaud:op:93","identifier":"Op. 93","rows":["f090222","f055860"],"parent":[],"added":false},{"key":"milhaud:op:263","identifier":"Op. 263","rows":["f031366","f052472"],"parent":[],"added":false},{"key":"milhaud:op:108","identifier":"Op. 108","rows":["f103206","f083464"],"parent":[],"added":false},{"key":"milhaud:op:340","identifier":"Op. 340","rows":["f049559","f047238"],"parent":[],"added":false},{"key":"milhaud:op:230","identifier":"Op. 230","rows":["f080496","f053255"],"parent":[],"added":false},{"key":"milhaud:op:323","identifier":"Op. 323","rows":["f057855","f087919"],"parent":[],"added":false},{"key":"w-7e4f7329ab66accbc244","identifier":"Op. 43","rows":["f011914","f030366"],"parent":[],"added":false},{"key":"w-fead2c5e9d453e9f371d","identifier":"Op. 49","rows":["f096956","f002774"],"parent":[],"added":false},{"key":"w-b5691fdedc78c655fe68","identifier":"Op. 71","rows":["f081641","f045301"],"parent":[],"added":false},{"key":"w-1ffb08679fb88a8e10fc","identifier":"Op. 74","rows":["f039222","f067015"],"parent":[],"added":false},{"key":"w-e1d0ffabb0ed52744ed1","identifier":"Op. 75","rows":["f095219","f036299"],"parent":[],"added":false},{"key":"w-92ad2436b0d580f45513","identifier":"Op. 79","rows":["f053196","f095913"],"parent":[],"added":false},{"key":"w-9cd13ced402ea70bcb97","identifier":"Op. 210","rows":["f038373","f065068"],"parent":[],"added":false},{"key":"w-706cd454853b165cb118","identifier":"Op. 382","rows":["f076003","f063312"],"parent":[],"added":false},{"key":"w-b29c002d11c5a93f6750","identifier":"Op. 384","rows":["f083502","f022921"],"parent":[],"added":false},{"key":"w-6e9f305f37acc19c105b","identifier":"Op. 390","rows":["f062882","f031386"],"parent":[],"added":false},{"key":"w-bacf7061fbc6988c0c2d","identifier":"Op. 247","rows":["f063272","f035110"],"parent":[],"added":false},{"key":"w-47f17e0b18aa4058931b","identifier":"Op. 271","rows":["f104040","f058789"],"parent":[],"added":false},{"key":"w-b27fbef2f57be15d0375","identifier":"Op. 281","rows":["f093963","f052386"],"parent":[],"added":false},{"key":"w-7439b6123f954fc6d670","identifier":"Op. 322","rows":["f004282","f032609"],"parent":[],"added":false},{"key":"w-76f4b8dc94fcd7a3c3ed","identifier":"Op. 343","rows":["f104139","f091853"],"parent":[],"added":false},{"key":"w-dd0a5d73364303522cba","identifier":"Op. 344","rows":["f010454","f007479"],"parent":[],"added":false},{"key":"w-eaaf262b2f361d2a4adf","identifier":"Op. 362","rows":["f012877","f090820"],"parent":[],"added":false},{"key":"w-b858d71b991e6fdcfe5c","identifier":"Op. 380","rows":["f092898","f025460"],"parent":[],"added":false},{"key":"w-5684760a917c1fb8e5d4","identifier":"Op. 299b","rows":["f033350","f038331"],"parent":[],"added":false},{"key":"w-b8556434f11be74b3679","identifier":"Op. 83b","rows":["f091998","f073326"],"parent":[],"added":false},{"key":"w-d929b7381641e28bda09","identifier":"Op. 58b","rows":["f084376","f062609"],"parent":[],"added":false},{"key":"w-449e8b2f890a90db4c10","identifier":"Op. 188","rows":["f053560","f050005"],"parent":[],"added":false},{"key":"w-3fe5e7a4f89f072d7586","identifier":"Op. 231b","rows":["f022744","f052044"],"parent":[],"added":false},{"key":"w-7fcd27985bd2b07d024e","identifier":"Op. 221b","rows":["f068850","f097244"],"parent":[],"added":false},{"key":"w-f90789069b454e509439","identifier":"Op. 221","rows":["f009157","f069602"],"parent":[],"added":false},{"key":"w-83e78682d3534b383d74","identifier":"Op. 63","rows":["f063079","f090454"],"parent":[],"added":false},{"key":"w-919dec4282705fb9eb0d","identifier":"Op. 134","rows":["f091931","f077443"],"parent":[],"added":false},{"key":"w-14d91f56d457e51e9fd3","identifier":"Op. 437","rows":["f024361","f088481"],"parent":[],"added":false},{"key":"w-b256fb4ffd0acd62aec8","identifier":"Op. 112","rows":["f083641","f015008"],"parent":[],"added":false},{"key":"w-6fe38c40a04bb7d1bbfa","identifier":"Op. 15","rows":["f101416","f004798"],"parent":[],"added":false},{"key":"w-96b429a8202d2505f9a5","identifier":"Op. 377","rows":["f095187","f040223"],"parent":[],"added":false},{"key":"w-078d512bfd4d297b53ce","identifier":"Op. 47","rows":["f025201","f064559"],"parent":[],"added":false},{"key":"w-319daa9840c2ede109cd","identifier":"Op. 240","rows":["f057514","f002579"],"parent":[],"added":false},{"key":"w-3470d0973509a24251c2","identifier":"Op. 244","rows":["f036968","f066249"],"parent":[],"added":false},{"key":"w-6d51eef3f19403e32846","identifier":"Op. 257","rows":["f054232","f061134"],"parent":[],"added":false},{"key":"w-8918edd3169501184c4b","identifier":"Op. 348","rows":["f005026","f042302"],"parent":[],"added":false},{"key":"w-eb853d5c41a437aa2f74","identifier":"Op. 8","rows":["f086564","f063983"],"parent":[],"added":false},{"key":"w-5ca827056cab20d937e6","identifier":"Op. 234","rows":["f040675","f017165"],"parent":[],"added":false},{"key":"w-b1b423de9a0a851e5478","identifier":"Op. 161b","rows":["f034782","f005649"],"parent":[],"added":false},{"key":"w-43c623092c96426f110d","identifier":"Op. 157b","rows":["f069345","f093185"],"parent":[],"added":false},{"key":"w-988411278a58fa3f5b58","identifier":"Op. 294","rows":["f064701","f009594"],"parent":[],"added":false}];
assert.equal(delta011.length,107);assert.equal(delta011.filter(n=>n.added).length,7);
assert.equal(delta011.filter(n=>n.rows.length===2).length,105);
for(const [n] of rows){const children=n.children||[];assert.equal(new Set(children.map(c=>c.label)).size,children.length,'duplicate sibling '+n.key);}
const used011=new Set();
const ids011=new Set(delta011.map(n=>n.key));
const other011=new Set(leaves.filter(([n])=>!ids011.has(n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));
for(const d of delta011){const n=byKey.get(d.key)?.n;assert.ok(n,d.key);assert.equal(n.identifier,d.identifier);assert.deepEqual(n.source_catalogue?.rows||[],d.rows);assert.deepEqual(n.documentary_parent?.rows||[],d.parent);assert.ok(n.links?.some(u=>u.includes('ircam.fr')||u.includes('wisemusicclassical.com')||u.includes('durand-salabert-eschig.com')),d.key+' external catalogue');
if(d.rows.length){const pair=d.rows.map(id=>{assert.ok(catalogue.has(id)&&!other011.has(id)&&!used011.has(id),id);used011.add(id);return catalogue.get(id);});assert.equal(new Set(pair.map(x=>x[8])).size,2);for(const q of pair)assert.equal(op010(q[2]),op010(d.identifier),d.key);assert.equal(leaves.filter(([m])=>!m.display_alias_of&&op010(m.identifier)===op010(d.identifier)).length,1,d.key);}
else{assert.deepEqual(d.parent,['f057807','f005949']);assert.ok(d.parent.every(id=>catalogue.has(id)));assert.ok(n.identifier.startsWith('Op. 291 n. '));}}
assert.equal(used011.size,210);
assert.equal(delta011.filter(n=>n.parent.length===2).length,2);
assert.equal(new Set(delta011.filter(n=>n.parent.length===2).map(n=>n.identifier)).size,2);
console.log('PASS MEGA011 six lots: 100 enriched leaves, seven new accesses, 210 distinct witnesses plus two shared collection witnesses');

// MEGA012: exact Castelnuovo catalogue delta and four new genealogical identities.
const delta012=[{"key":"w-9363a14d2346ca97978a","identifier":"Op. 37","label":"Le danze del Re David. Rapsodia ebraica (op. 37)","rows":["f041751","f060632"],"alias":null,"added":false},{"key":"w-5a499327f0ef7095d8bd","identifier":"Op. 51","label":"Sonata per pianoforte (op. 51)","rows":["f006569","f003615"],"alias":null,"added":false},{"key":"castelnuovo:op:77","identifier":"Op. 77","label":"Sonata per chitarra «Omaggio a Boccherini» (op. 77)","rows":["f098112","f056715"],"alias":null,"added":false},{"key":"mega012:castelnuovo:prayers","identifier":"","label":"Prayers My Grandfather Wrote","rows":["f062383","f013008"],"alias":null,"added":true},{"key":"w-7af40d88a3ff50893212","identifier":"Op. 30","label":"Alt Wien. Rapsodia viennese (op. 30)","rows":["f045141","f044119"],"alias":null,"added":false},{"key":"w-16e67fc22538e16c8c5d","identifier":"Op. 146","label":"Concerto da camera per oboe e archi (op. 146)","rows":["f047298","f102082"],"alias":null,"added":false},{"key":"w-01b8fd2032dc51a79095","identifier":"","label":"Concerto per chitarra e orchestra n. 1","rows":[],"alias":"w-33968f4abf3abb857020","added":false},{"key":"w-33968f4abf3abb857020","identifier":"Op. 99","label":"Concerto n. 1 in re maggiore per chitarra e orchestra (op. 99)","rows":["f042596","f001223"],"alias":null,"added":false},{"key":"w-39092e708ea10c957b66","identifier":"Op. 160","label":"Concerto sereno n. 2 in do maggiore per chitarra e orchestra (op. 160)","rows":["f006194","f012612"],"alias":null,"added":false},{"key":"w-d51fdf1ef0b9dd1c22c0","identifier":"Op. 46","label":"Concerto n. 1 in sol maggiore per pianoforte e orchestra (op. 46)","rows":["f052317","f033545"],"alias":null,"added":false},{"key":"w-2157eb5d69abb3c8b4d1","identifier":"Op. 92","label":"Concerto n. 2 in fa maggiore per pianoforte e orchestra (op. 92)","rows":["f039838","f038256"],"alias":null,"added":false},{"key":"w-7e84ef143e9dfcbf2752","identifier":"Op. 66","label":"I profeti, Concerto n. 2 per violino e orchestra (op. 66)","rows":["f092482","f022962"],"alias":null,"added":false},{"key":"castelnuovo:op:201","identifier":"Op. 201","label":"Concerto per due chitarre e orchestra (op. 201)","rows":["f097841","f020964"],"alias":null,"added":false},{"key":"castelnuovo:route:31","identifier":"Op. 31","label":"Concerto italiano in sol minore per violino e orchestra (op. 31)","rows":["f085084","f053737"],"alias":null,"added":false},{"key":"castelnuovo:route:72","identifier":"Op. 72","label":"Concerto in sol minore per violoncello e orchestra (op. 72)","rows":["f019244","f084781"],"alias":null,"added":false},{"key":"w-6d8862c6081db836f5a4","identifier":"Op. 196","label":"Sonatina canonica per due chitarre (op. 196)","rows":["f102126","f045958"],"alias":null,"added":false},{"key":"w-f8703a5969b8e127aefa","identifier":"Op. 34","label":"Notturno adriatico per violino e pianoforte (op. 34)","rows":["f061656","f041014"],"alias":null,"added":false},{"key":"w-9a9045f9aa404c9e7d75","identifier":"Op. 67","label":"2 Film Studies per pianoforte (op. 67)","rows":["f022920","f000815"],"alias":null,"added":false},{"key":"w-0a76a6730a6c3fa2f9ca","identifier":"Op. 48","label":"Variazioni sinfoniche per violino e orchestra (op. 48)","rows":["f090894","f098246"],"alias":null,"added":false},{"key":"castelnuovo:op:71","identifier":"Op. 71","label":"Variazioni attraverso i secoli per chitarra (op. 71)","rows":["f039873","f018492"],"alias":null,"added":false},{"key":"w-1a18a3fc6d0582af34fa","identifier":"Op. 39","label":"Bacco in Toscana (op. 39)","rows":["f075922","f092905"],"alias":null,"added":false},{"key":"w-0fd903be5842a91a0f9b","identifier":"Op. 182","label":"Giglietta di Narbona (All’s Well That Ends Well) (op. 182)","rows":["f016601","f035890"],"alias":null,"added":false},{"key":"w-87240f672a9bb0de3255","identifier":"Op. 181","label":"Il mercante di Venezia (op. 181)","rows":["f005045","f102908"],"alias":null,"added":false},{"key":"castelnuovo:op:20","identifier":"Op. 20","label":"La mandragola (op. 20)","rows":["f040211","f083824"],"alias":null,"added":false},{"key":"castelnuovo:op:191","identifier":"Op. 191","label":"Saul (op. 191)","rows":["f096818","f077834"],"alias":null,"added":false},{"key":"castelnuovo:op:198","identifier":"Op. 198","label":"The Importance of Being Earnest (L’importanza di esser franco) (op. 198)","rows":["f030748","f007645"],"alias":null,"added":false},{"key":"w-430947b8413a288a99d3","identifier":"Op. 143","label":"Quintetto per chitarra e quartetto d’archi (op. 143)","rows":["f046336","f044714"],"alias":null,"added":false},{"key":"castelnuovo:op:69","identifier":"Op. 69","label":"Quintetto n. 1 in fa maggiore per pianoforte e archi (op. 69)","rows":["f034316","f021447"],"alias":null,"added":false},{"key":"castelnuovo:op:155","identifier":"Op. 155","label":"Quintetto n. 2 per pianoforte e archi «Ricordi della campagna toscana» (op. 155)","rows":["f084784","f035762"],"alias":null,"added":false},{"key":"castelnuovo:op:58","identifier":"Op. 58","label":"Quartetto per archi n. 1 in sol (op. 58)","rows":["f085537","f027611"],"alias":null,"added":false},{"key":"castelnuovo:op:139","identifier":"Op. 139","label":"Quartetto per archi n. 2 in fa minore (op. 139)","rows":["f006259","f042704"],"alias":null,"added":false},{"key":"castelnuovo:op:203","identifier":"Op. 203","label":"Quartetto per archi n. 3 in fa maggiore «Casa al Dono» (op. 203)","rows":["f076341","f030810"],"alias":null,"added":false},{"key":"mega012:castelnuovo:47-cello-piano","identifier":"Op. 47","label":"I Nottambuli (op. 47), versione per violoncello e pianoforte","rows":["f092349","f041365"],"alias":null,"added":true}];
assert.equal(delta012.length,33);assert.equal(delta012.filter(d=>d.added).length,2);
assert.equal(delta012.filter(d=>d.rows.length===2).length,32);
const cLeaves012=cRows.filter(([n])=>n.kind!=='branch');assert.equal(cLeaves012.length,196);
for(const [n] of cRows){const children=n.children||[];assert.equal(new Set(children.map(c=>c.label)).size,children.length,'duplicate sibling '+n.key);}
assert.equal(new Set(cRows.map(([n])=>n.key)).size,cRows.length);
const cByKey012=new Map(cLeaves012.map(([n])=>[n.key,n]));
const ids012=new Set(delta012.map(d=>d.key));const other012=new Set(cLeaves012.filter(([n])=>!ids012.has(n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));const used012=new Set();
for(const d of delta012){const n=cByKey012.get(d.key);assert.ok(n,d.key);assert.equal(n.label,d.label);assert.equal(n.identifier,d.identifier);assert.deepEqual(n.source_catalogue?.rows||[],d.rows);if(d.alias){assert.equal(n.display_alias_of,d.alias);assert.ok(cByKey012.get(d.alias).legacy_keys.includes(n.key));continue;}assert.ok(n.links?.some(u=>!u.includes('flaminioonline')&&!u.includes('wikidata.org')),d.key);const pair=d.rows.map(id=>{assert.ok(ccat010.has(id)&&!other012.has(id)&&!used012.has(id),id);used012.add(id);return ccat010.get(id);});assert.equal(new Set(pair.map(x=>x[8])).size,2,d.key);for(const q of pair){if(d.identifier)assert.equal(op010(q[2]),op010(d.identifier),d.key);else assert.ok(['','s.n.','sn','s.n'].includes(op010(q[2])),d.key);}}
assert.equal(used012.size,64);
assert.equal(delta012.filter(d=>d.alias).length,1);
const q012=scope.records.filter(r=>r.id.startsWith('quadri-census008:'));assert.equal(q012.length,4);
for(const r of q012){assert.equal(r.sourceId,'n00130');assert.ok(r.sources.length>=2);const sig=signature(r.authorName);const hits=[...graph.nodes,...manifest.groups,...specialist.authors].filter(n=>signature(n.name||n.label)===sig);assert.equal(hits.length,0,'Identity requires reconciliation: '+r.authorName);const pair=projectQuadriPair(qi,r.authorId,'n00333');assert.ok(pair.edges.some(e=>e.id===r.id),r.id);assert.equal(new Set(family.people.filter(p=>p.id===r.authorId).map(p=>p.id)).size,1);}
console.log('PASS MEGA012: 32 catalogue pair updates, one preserved display alias, four new genealogy versions and artist identities');

// MEGA013: entire 195-position Sinclair song census; only supported catalogue accesses.
const delta013=[{"key":"w-c0a46a1630963e04c49c","identifier":"S. 211","label":"Ann Street (S. 211)","rows":["f094473"],"added":false},{"key":"w-8e8416868bec2df680b0","identifier":"S. 213","label":"At Sea (S. 213)","rows":["f089969"],"added":false},{"key":"w-3c9fe7b0c70444147dba","identifier":"S. 280","label":"Incantation (S. 280)","rows":["f058484"],"added":false},{"key":"w-94512af79b14035aa07f","identifier":"S. 361","label":"Songs My Mother Taught Me (S. 361)","rows":["f098077"],"added":false},{"key":"w-2cd60bbe3084ff438618","identifier":"S. 308","label":"The New River (S. 308)","rows":["f016409"],"added":false},{"key":"w-3c294069697c3e09a6a7","identifier":"S. 344","label":"The See'r (S. 344)","rows":["f081694"],"added":false},{"key":"w-378e1c8a82c08e292764","identifier":"S. 371","label":"They are there! (S. 371)","rows":["f010235"],"added":false},{"key":"w-f91ec6b1fed74976fc56","identifier":"S. 255","label":"General William Booth Enters into Heaven, S.255","rows":["f089848"],"added":false},{"key":"w-aaffa3bb70f24c66fb97","identifier":"S. 333","label":"Requiem, S.333","rows":["f022565"],"added":false},{"key":"mega013:ives:song:206","identifier":"S. 206","label":"Aeschylus and Sophocles (S. 206)","rows":["f071970"],"added":true},{"key":"mega013:ives:song:207","identifier":"S. 207","label":"Afterglow (S. 207)","rows":["f016288"],"added":true},{"key":"mega013:ives:song:208","identifier":"S. 208","label":"Allegro (S. 208)","rows":["f032202"],"added":true},{"key":"mega013:ives:song:209","identifier":"S. 209","label":"The All-Enduring (S. 209)","rows":["f038644"],"added":true},{"key":"mega013:ives:song:210","identifier":"S. 210","label":"Amphion (S. 210)","rows":["f040303"],"added":true},{"key":"mega013:ives:song:212","identifier":"S. 212","label":"At Parting (S. 212)","rows":["f015586"],"added":true},{"key":"mega013:ives:song:216","identifier":"S. 216","label":"August (S. 216)","rows":["f033628"],"added":true},{"key":"mega013:ives:song:217","identifier":"S. 217","label":"Autumn [II] (S. 217)","rows":["f068514"],"added":true},{"key":"mega013:ives:song:218","identifier":"S. 218","label":"Because of You (S. 218)","rows":["f085632"],"added":true},{"key":"mega013:ives:song:219","identifier":"S. 219","label":"Because Thou Art (S. 219)","rows":["f091535"],"added":true},{"key":"mega013:ives:song:220","identifier":"S. 220","label":"Berceuse (S. 220)","rows":["f083139"],"added":true},{"key":"mega013:ives:song:221","identifier":"S. 221","label":"The Cage (S. 221)","rows":["f050337"],"added":true},{"key":"mega013:ives:song:222","identifier":"S. 222","label":"The Camp Meeting (S. 222)","rows":["f100719"],"added":true},{"key":"mega013:ives:song:223","identifier":"S. 223","label":"Canon [I] (S. 223)","rows":["f092792"],"added":true},{"key":"mega013:ives:song:224","identifier":"S. 224","label":"Canon [II] (S. 224)","rows":["f045700"],"added":true},{"key":"mega013:ives:song:225","identifier":"S. 225","label":"Chanson de Florian (S. 225)","rows":["f042082"],"added":true},{"key":"mega013:ives:song:227","identifier":"S. 227","label":"The Children's Hour (S. 227)","rows":["f069729"],"added":true},{"key":"mega013:ives:song:228","identifier":"S. 228","label":"A Christmas Carol (S. 228)","rows":["f028664"],"added":true},{"key":"mega013:ives:song:232","identifier":"S. 232","label":"Country Celestial (S. 232)","rows":["f054176"],"added":true},{"key":"mega013:ives:song:233","identifier":"S. 233","label":"Cradle Song (S. 233)","rows":["f006968"],"added":true},{"key":"mega013:ives:song:234","identifier":"S. 234","label":"December (S. 234)","rows":["f091509"],"added":true},{"key":"mega013:ives:song:235","identifier":"S. 235","label":"Disclosure (S. 235)","rows":["f024478"],"added":true},{"key":"mega013:ives:song:236","identifier":"S. 236","label":"Down East (S. 236)","rows":["f053167"],"added":true},{"key":"mega013:ives:song:238","identifier":"S. 238","label":"Dreams (S. 238)","rows":["f013782"],"added":true},{"key":"mega013:ives:song:239","identifier":"S. 239","label":"Du alte Mutter / My dear old mother (S. 239)","rows":["f007001"],"added":true},{"key":"mega013:ives:song:241","identifier":"S. 241","label":"Ein Ton / I hear a tone (S. 241)","rows":["f027521"],"added":true},{"key":"mega013:ives:song:242","identifier":"S. 242","label":"Élégie (S. 242)","rows":["f087668"],"added":true},{"key":"mega013:ives:song:243","identifier":"S. 243","label":"The Ending Year (S. 243)","rows":["f015687"],"added":true},{"key":"mega013:ives:song:244","identifier":"S. 244","label":"Evening (S. 244)","rows":["f102442"],"added":true},{"key":"mega013:ives:song:245","identifier":"S. 245","label":"Evidence (S. 245)","rows":["f028108"],"added":true},{"key":"mega013:ives:song:246","identifier":"S. 246","label":"Far from my heav’nly home (S. 246)","rows":["f044205"],"added":true},{"key":"mega013:ives:song:247","identifier":"S. 247","label":"Far in the wood (S. 247)","rows":["f101220"],"added":true},{"key":"mega013:ives:song:248","identifier":"S. 248","label":"A Farewell to Land (S. 248)","rows":["f090613"],"added":true},{"key":"mega013:ives:song:249","identifier":"S. 249","label":"La fede (S. 249)","rows":["f063946"],"added":true},{"key":"mega013:ives:song:251","identifier":"S. 251","label":"Flag Song (S. 251)","rows":["f003122"],"added":true},{"key":"mega013:ives:song:252","identifier":"S. 252","label":"Forward into Light (S. 252)","rows":["f033084"],"added":true},{"key":"mega013:ives:song:253","identifier":"S. 253","label":"Friendship (S. 253)","rows":["f001747"],"added":true},{"key":"mega013:ives:song:256","identifier":"S. 256","label":"God Bless and Keep Thee (S. 256)","rows":["f016079"],"added":true},{"key":"mega013:ives:song:257","identifier":"S. 257","label":"Grace (S. 257)","rows":["f002947"],"added":true},{"key":"mega013:ives:song:258","identifier":"S. 258","label":"Grantchester (S. 258)","rows":["f008943"],"added":true},{"key":"mega013:ives:song:259","identifier":"S. 259","label":"The Greatest Man (S. 259)","rows":["f024939"],"added":true},{"key":"mega013:ives:song:261","identifier":"S. 261","label":"Harpalus (S. 261)","rows":["f082089"],"added":true},{"key":"mega013:ives:song:263","identifier":"S. 263","label":"Her Eyes (S. 263)","rows":["f089710"],"added":true},{"key":"mega013:ives:song:264","identifier":"S. 264","label":"Her gown was of vermilion silk (S. 264)","rows":["f045447"],"added":true},{"key":"mega013:ives:song:265","identifier":"S. 265","label":"His Exaltation (S. 265)","rows":["f009203"],"added":true},{"key":"mega013:ives:song:266","identifier":"S. 266","label":"The Housatonic at Stockbridge (S. 266)","rows":["f028260"],"added":true},{"key":"mega013:ives:song:267","identifier":"S. 267","label":"Hymn (S. 267)","rows":["f076068"],"added":true},{"key":"mega013:ives:song:269","identifier":"S. 269","label":"I knew and loved a maid (S. 269)","rows":["f085625"],"added":true},{"key":"mega013:ives:song:270","identifier":"S. 270","label":"I travelled among unknown men (S. 270)","rows":["f025286"],"added":true},{"key":"mega013:ives:song:271","identifier":"S. 271","label":"Ich grolle nicht / I’ll not complain (S. 271)","rows":["f037965"],"added":true},{"key":"mega013:ives:song:273","identifier":"S. 273","label":"Immortality (S. 273)","rows":["f054122"],"added":true},{"key":"mega013:ives:song:275","identifier":"S. 275","label":"In April-tide (S. 275)","rows":["f008209"],"added":true},{"key":"mega013:ives:song:276","identifier":"S. 276","label":"In Autumn (S. 276)","rows":["f098250"],"added":true},{"key":"mega013:ives:song:277","identifier":"S. 277","label":"In Flanders Fields (S. 277)","rows":["f036102"],"added":true},{"key":"mega013:ives:song:278","identifier":"S. 278","label":"In My Beloved’s Eyes (S. 278)","rows":["f057260"],"added":true},{"key":"mega013:ives:song:283","identifier":"S. 283","label":"The Indians (S. 283)","rows":["f013426"],"added":true},{"key":"mega013:ives:song:284","identifier":"S. 284","label":"The Innate (S. 284)","rows":["f048557"],"added":true},{"key":"mega013:ives:song:285","identifier":"S. 285","label":"Kären (S. 285)","rows":["f044395"],"added":true},{"key":"mega013:ives:song:286","identifier":"S. 286","label":"The Last Reader (S. 286)","rows":["f088958"],"added":true},{"key":"mega013:ives:song:287","identifier":"S. 287","label":"The Light That Is Felt (S. 287)","rows":["f040766"],"added":true},{"key":"mega013:ives:song:288","identifier":"S. 288","label":"Like a Sick Eagle (S. 288)","rows":["f031028"],"added":true},{"key":"mega013:ives:song:289","identifier":"S. 289","label":"Lincoln, the Great Commoner (S. 289)","rows":["f052143"],"added":true},{"key":"mega013:ives:song:292","identifier":"S. 292","label":"The Love Song of Har Dyal (S. 292)","rows":["f085654"],"added":true},{"key":"mega013:ives:song:293","identifier":"S. 293","label":"Luck and Work (S. 293)","rows":["f008491"],"added":true},{"key":"mega013:ives:song:294","identifier":"S. 294","label":"Majority (S. 294)","rows":["f019184"],"added":true},{"key":"mega013:ives:song:295","identifier":"S. 295","label":"Maple Leaves (S. 295)","rows":["f096488"],"added":true},{"key":"mega013:ives:song:296","identifier":"S. 296","label":"Marie (S. 296)","rows":["f045763","f062296"],"added":true},{"key":"mega013:ives:song:297","identifier":"S. 297","label":"Memories: a. Very Pleasant; b. Rather Sad (S. 297)","rows":["f017808"],"added":true},{"key":"mega013:ives:song:299","identifier":"S. 299","label":"Mirage (S. 299)","rows":["f004670"],"added":true},{"key":"mega013:ives:song:300","identifier":"S. 300","label":"Mists [I] (S. 300)","rows":["f081698"],"added":true},{"key":"mega013:ives:song:301","identifier":"S. 301","label":"Mists [II] (S. 301)","rows":["f090351"],"added":true},{"key":"mega013:ives:song:302","identifier":"S. 302","label":"My Lou Jennine (S. 302)","rows":["f030956"],"added":true},{"key":"mega013:ives:song:303","identifier":"S. 303","label":"My Native Land [I] (S. 303)","rows":["f022559"],"added":true},{"key":"mega013:ives:song:304","identifier":"S. 304","label":"My Native Land [II] (S. 304)","rows":["f007659"],"added":true},{"key":"mega013:ives:song:306","identifier":"S. 306","label":"Nature’s Way (S. 306)","rows":["f085408"],"added":true},{"key":"mega013:ives:song:307","identifier":"S. 307","label":"Naught that country needeth (S. 307)","rows":["f098031"],"added":true},{"key":"mega013:ives:song:309","identifier":"S. 309","label":"Night of Frost in May (S. 309)","rows":["f033951"],"added":true},{"key":"mega013:ives:song:310","identifier":"S. 310","label":"A Night Song (S. 310)","rows":["f015157"],"added":true},{"key":"mega013:ives:song:311","identifier":"S. 311","label":"A Night Thought (S. 311)","rows":["f097892"],"added":true},{"key":"mega013:ives:song:312","identifier":"S. 312","label":"No More (S. 312)","rows":["f027938"],"added":true},{"key":"mega013:ives:song:313","identifier":"S. 313","label":"Nov. 2, 1920 (An Election) (S. 313)","rows":["f013053"],"added":true},{"key":"mega013:ives:song:314","identifier":"S. 314","label":"An Old Flame (S. 314)","rows":["f035035"],"added":true},{"key":"mega013:ives:song:315","identifier":"S. 315","label":"Old Home Day (S. 315)","rows":["f099858"],"added":true},{"key":"mega013:ives:song:316","identifier":"S. 316","label":"The Old Mother (S. 316)","rows":["f089724"],"added":true},{"key":"mega013:ives:song:317","identifier":"S. 317","label":"Omens and Oracles (S. 317)","rows":["f007196"],"added":true},{"key":"mega013:ives:song:318","identifier":"S. 318","label":"On Judges’ Walk (S. 318)","rows":["f092053"],"added":true},{"key":"mega013:ives:song:320","identifier":"S. 320","label":"On the Counter (S. 320)","rows":["f082840"],"added":true},{"key":"mega013:ives:song:321","identifier":"S. 321","label":"1, 2, 3 (S. 321)","rows":["f009532"],"added":true},{"key":"mega013:ives:song:322","identifier":"S. 322","label":"The One Way (S. 322)","rows":["f008492"],"added":true},{"key":"mega013:ives:song:323","identifier":"S. 323","label":"The Only Son (S. 323)","rows":["f045893"],"added":true},{"key":"mega013:ives:song:324","identifier":"S. 324","label":"Paracelsus (S. 324)","rows":["f023703"],"added":true},{"key":"mega013:ives:song:325","identifier":"S. 325","label":"Peaks (S. 325)","rows":["f065217"],"added":true},{"key":"mega013:ives:song:326","identifier":"S. 326","label":"A Perfect Day (S. 326)","rows":["f036270"],"added":true},{"key":"mega013:ives:song:327","identifier":"S. 327","label":"Pictures (S. 327)","rows":["f021942"],"added":true},{"key":"mega013:ives:song:328","identifier":"S. 328","label":"Premonitions (S. 328)","rows":["f009289"],"added":true},{"key":"mega013:ives:song:329","identifier":"S. 329","label":"Qu’il m’irait bien (S. 329)","rows":["f067990"],"added":true},{"key":"mega013:ives:song:330","identifier":"S. 330","label":"The Rainbow (So May It Be!) (S. 330)","rows":["f097360"],"added":true},{"key":"mega013:ives:song:331","identifier":"S. 331","label":"Religion (S. 331)","rows":["f066244"],"added":true},{"key":"mega013:ives:song:332","identifier":"S. 332","label":"Remembrance (S. 332)","rows":["f055939"],"added":true},{"key":"mega013:ives:song:334","identifier":"S. 334","label":"Resolution (S. 334)","rows":["f096040"],"added":true},{"key":"mega013:ives:song:336","identifier":"S. 336","label":"Romanzo (di Central Park) (S. 336)","rows":["f075021"],"added":true},{"key":"mega013:ives:song:338","identifier":"S. 338","label":"Rosenzweige (S. 338)","rows":["f082778"],"added":true},{"key":"mega013:ives:song:341","identifier":"S. 341","label":"A Scotch Lullaby (S. 341)","rows":["f087127"],"added":true},{"key":"mega013:ives:song:343","identifier":"S. 343","label":"The Sea of Sleep (S. 343)","rows":["f092569"],"added":true},{"key":"mega013:ives:song:345","identifier":"S. 345","label":"Sehnsucht (S. 345)","rows":["f011479"],"added":true},{"key":"mega013:ives:song:346","identifier":"S. 346","label":"September (S. 346)","rows":["f049088"],"added":true},{"key":"mega013:ives:song:347","identifier":"S. 347","label":"Serenity (S. 347)","rows":["f029407"],"added":true},{"key":"mega013:ives:song:348","identifier":"S. 348","label":"The Side Show (S. 348)","rows":["f079534"],"added":true},{"key":"mega013:ives:song:349","identifier":"S. 349","label":"Slow March (S. 349)","rows":["f062229"],"added":true},{"key":"mega013:ives:song:350","identifier":"S. 350","label":"Slugging a Vampire (S. 350)","rows":["f010860"],"added":true},{"key":"mega013:ives:song:353","identifier":"S. 353","label":"A Son of a Gambolier (S. 353)","rows":["f058808"],"added":true},{"key":"mega013:ives:song:354","identifier":"S. 354","label":"Song (S. 354)","rows":["f072195"],"added":true},{"key":"mega013:ives:song:355","identifier":"S. 355","label":"A Song—for Anything (S. 355)","rows":["f065496"],"added":true},{"key":"mega013:ives:song:358","identifier":"S. 358","label":"Song without words [I] (S. 358)","rows":["f098965"],"added":true},{"key":"mega013:ives:song:359","identifier":"S. 359","label":"Song without words [II] (S. 359)","rows":["f091639"],"added":true},{"key":"mega013:ives:song:362","identifier":"S. 362","label":"The South Wind (S. 362)","rows":["f091276"],"added":true},{"key":"mega013:ives:song:363","identifier":"S. 363","label":"Spring Song (S. 363)","rows":["f042567"],"added":true},{"key":"mega013:ives:song:366","identifier":"S. 366","label":"Swimmers (S. 366)","rows":["f075090"],"added":true},{"key":"mega013:ives:song:367","identifier":"S. 367","label":"Tarrant Moss (S. 367)","rows":["f017974"],"added":true},{"key":"mega013:ives:song:369","identifier":"S. 369","label":"There is a certain garden (S. 369)","rows":["f037518"],"added":true},{"key":"mega013:ives:song:370","identifier":"S. 370","label":"There is a lane (S. 370)","rows":["f095788"],"added":true},{"key":"mega013:ives:song:372","identifier":"S. 372","label":"The Things Our Fathers Loved (S. 372)","rows":["f010316"],"added":true},{"key":"mega013:ives:song:373","identifier":"S. 373","label":"Thoreau (S. 373)","rows":["f098812"],"added":true},{"key":"mega013:ives:song:374","identifier":"S. 374","label":"Those Evening Bells (S. 374)","rows":["f038560"],"added":true},{"key":"mega013:ives:song:375","identifier":"S. 375","label":"Through Night and Day (S. 375)","rows":["f084357"],"added":true},{"key":"mega013:ives:song:376","identifier":"S. 376","label":"To Edith (S. 376)","rows":["f078926"],"added":true},{"key":"mega013:ives:song:377","identifier":"S. 377","label":"Tolerance (S. 377)","rows":["f074973"],"added":true},{"key":"mega013:ives:song:378","identifier":"S. 378","label":"Tom Sails Away (S. 378)","rows":["f059164"],"added":true},{"key":"mega013:ives:song:379","identifier":"S. 379","label":"Two Little Flowers (S. 379)","rows":["f050078"],"added":true},{"key":"mega013:ives:song:380","identifier":"S. 380","label":"Two Slants (Christian and Pagan) (S. 380)","rows":["f009695"],"added":true},{"key":"mega013:ives:song:382","identifier":"S. 382","label":"The Waiting Soul (S. 382)","rows":["f038675"],"added":true},{"key":"mega013:ives:song:383","identifier":"S. 383","label":"Walking (S. 383)","rows":["f077700"],"added":true},{"key":"mega013:ives:song:384","identifier":"S. 384","label":"Walt Whitman (S. 384)","rows":["f069164"],"added":true},{"key":"mega013:ives:song:385","identifier":"S. 385","label":"Waltz (S. 385)","rows":["f084540"],"added":true},{"key":"mega013:ives:song:386","identifier":"S. 386","label":"Watchman! [II] (S. 386)","rows":["f102944"],"added":true},{"key":"mega013:ives:song:387","identifier":"S. 387","label":"Weil’ auf mir / Eyes so dark (S. 387)","rows":["f069991"],"added":true},{"key":"mega013:ives:song:388","identifier":"S. 388","label":"West London (S. 388)","rows":["f048984"],"added":true},{"key":"mega013:ives:song:389","identifier":"S. 389","label":"When stars are in the quiet skies (S. 389)","rows":["f056786"],"added":true},{"key":"mega013:ives:song:390","identifier":"S. 390","label":"Where the eagle cannot see (S. 390)","rows":["f024770"],"added":true},{"key":"mega013:ives:song:391","identifier":"S. 391","label":"The White Gulls (S. 391)","rows":["f037642"],"added":true},{"key":"mega013:ives:song:393","identifier":"S. 393","label":"Widmung (S. 393)","rows":["f079761"],"added":true},{"key":"mega013:ives:song:394","identifier":"S. 394","label":"Wie Melodien zieht es mir (S. 394)","rows":["f097557"],"added":true},{"key":"mega013:ives:song:396","identifier":"S. 396","label":"William Will (S. 396)","rows":["f047878"],"added":true},{"key":"mega013:ives:song:397","identifier":"S. 397","label":"The World’s Highway (S. 397)","rows":["f080301"],"added":true},{"key":"mega013:ives:song:399","identifier":"S. 399","label":"Yellow Leaves (S. 399)","rows":["f040642"],"added":true},{"key":"mega013:ives:song:230","identifier":"S. 230","label":"The Collection (S. 230)","rows":["f059594"],"added":true},{"key":"mega013:ives:song:319","identifier":"S. 319","label":"On the Antipodes (S. 319)","rows":["f016031"],"added":true},{"key":"mega013:ives:song:335","identifier":"S. 335","label":"Rock of Ages (S. 335)","rows":["f087344"],"added":true},{"key":"mega013:ives:song:352","identifier":"S. 352","label":"Soliloquy (S. 352)","rows":["f048411"],"added":true},{"key":"mega013:ives:song:356","identifier":"S. 356","label":"Song for Harvest Season (S. 356)","rows":["f060634"],"added":true}];
assert.equal(delta013.length,159);assert.equal(delta013.filter(d=>d.added).length,150);
const iRows013=walk(read('taxonomy-m046-historical-n00857.json').tree),iLeaves013=iRows013.filter(([n])=>n.kind!=='branch');assert.equal(iLeaves013.length,228);
for(const [n] of iRows013){const children=n.children||[];assert.equal(new Set(children.map(c=>c.label)).size,children.length,'duplicate sibling '+n.key);}
assert.equal(new Set(iRows013.map(([n])=>n.key)).size,iRows013.length);
const iByKey013=new Map(iLeaves013.map(([n])=>[n.key,n]));
const iCat013=new Map();for(const name of fs.readdirSync(E+'/index-m044').filter(n=>/^part-.*\\.txt$/.test(n)).sort()){const part=JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(E+'/index-m044/'+name,'utf8'),'base64')));for(const key of ['ives','historical-n00857'])for(const row of part[key]?.catalogue||[]){assert.ok(!iCat013.has(row[0]),row[0]);iCat013.set(row[0],row);}}
assert.ok(iCat013.size>0,'Ives catalogue missing');
const ids013=new Set(delta013.map(d=>d.key));const other013=new Set(iLeaves013.filter(([n])=>!ids013.has(n.key)).flatMap(([n])=>n.source_catalogue?.rows||[]));const used013=new Set();
const number013=s=>String(s||'').trim().toLowerCase().replace(/^s\\.\\s*/,'').replace(/\\s+/g,'');
for(const d of delta013){const n=iByKey013.get(d.key);assert.ok(n,d.key);assert.equal(n.label,d.label);assert.equal(n.identifier,d.identifier);assert.deepEqual(n.source_catalogue?.rows||[],d.rows);assert.ok(n.links?.some(u=>u.includes('charlesives.org')),d.key);assert.ok(d.rows.length===1||d.identifier==='S. 296'&&d.rows.length===2,d.key);for(const id of d.rows){assert.ok(iCat013.has(id)&&!other013.has(id)&&!used013.has(id),id);used013.add(id);const row=iCat013.get(id),actual=number013(row[2]),expected=number013(d.identifier);assert.ok(actual===expected||expected==='296'&&['296a','296b'].includes(actual),d.key+' number '+actual);}}
assert.equal(used013.size,160);assert.equal(new Set(delta013.map(d=>d.identifier)).size,159);
for(const k of ['296','297','355','380'])assert.equal(iLeaves013.filter(([n])=>n.identifier==='S. '+k).length,1,k+' family identity');
console.log('PASS MEGA013: 150 new Sinclair song accesses, 9 enriched, 160 distinct M044 witnesses, no duplicate nominal number');
