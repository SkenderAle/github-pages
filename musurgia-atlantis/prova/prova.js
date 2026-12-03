"use strict";
(async()=>{
const $=id=>document.getElementById(id),norm=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),name={author:"Autore",form:"Genere / forma",heading:"Intestazione di fonte"};
const bytes=Uint8Array.from(atob(window.__previewChunks.join("")),c=>c.charCodeAt(0));
delete window.__previewChunks;
const D=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
const N=new Map(D.nodes.map(n=>[n.id,n])),A=new Map();
for(const e of D.links)for(const id of [e.source,e.target]){if(!A.has(id))A.set(id,[]);A.get(id).push(e);}
const forms=new Set(["generi_forme","generi-forme","genere","forma"]);
const rel=/^(?:ha_genere_forma|classificata_nella_forma|appartiene_al_genere_o_forma|opera_classificata_come_[\p{L}_]+|classificazione_fonte_genere_candidata)$/u;
const rows=D.records.filter(r=>!r.hold).map(r=>{
 const f=new Set();
 for(const e of A.get(r.id)||[]){const n=N.get(e.source===r.id?e.target:e.source);if(n&&!n.hold&&forms.has(n.category)&&rel.test(e.relation))f.add(n.name);}
 if(r.author==="MOZART, Wolfgang Amedeus"){
  if(r.heading==="Gruppo 11: Sinfonie")f.add("Sinfonia");
  if(["Gruppo 14: Concerti per uno o più strumenti solisti","Gruppo 15: Concerti per pianoforte"].includes(r.heading))f.add("Concerto");
 }
 return {id:r.id,author:r.author||"",title:r.title||"",number:r.number||"",heading:r.heading||"",form:[...f]};
});
const C=$("space"),ctx=C.getContext("2d");let filters=[],branches=[],cache=[],page=0,yaw=.3,pitch=.22,zoom=1,panX=0,panY=0,drag=null,points=[];
const size=36,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function values(r,d){return d==="form"?r.form:[r[d]];}
function opts(sel,items,prev){sel.replaceChildren();for(const [v,t] of items)sel.add(new Option(t,v));if(items.some(x=>x[0]===prev))sel.value=prev;}
function selectValues(){const d=$("dim").value,m=new Map();for(const r of cache)for(const v of new Set(values(r,d)))if(v)m.set(v,(m.get(v)||0)+1);opts($("val"),[...m].sort((a,b)=>a[0].localeCompare(b[0],"it")).map(([v,n])=>[v,v+" ("+n+")"]),$("val").value);$("add").disabled=!m.size;}
function inspect(r){$("detail").textContent=r?[r.author,r.number,r.title,"Fonte: "+r.heading,"Forme: "+r.form.join(", "),"ID: "+r.id].filter(Boolean).join(" · "):"Seleziona un nodo.";}
function draw(){
 const W=C.clientWidth,H=C.clientHeight;if(!W||!H)return;const d=Math.min(devicePixelRatio||1,2);C.width=Math.round(W*d);C.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0);ctx.clearRect(0,0,W,H);
 const shown=cache.slice(page*size,(page+1)*size),root={id:"root",name:filters.length?filters.at(-1)[1]:"Atlantis",category:"percorso"};
 const path=filters.slice(0,-1).map(([k,v],i)=>({id:"path:"+i,name:v,category:"percorso",index:i})),leaves=shown.map(r=>({id:r.id,name:[r.number,r.title].filter(Boolean).join(" · ")||r.id,category:"documento",row:r}));
 const nodes=[root,...path,...leaves],coord=window.atlasLocalCoords(nodes,"root"),map=new Map(),sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);points=[];
 for(let i=0;i<100;i++){const x=((i*137.507)%100)/100*W,y=((i*73.117)%100)/100*H;ctx.fillStyle="rgba(110,157,207,.12)";ctx.fillRect(x,y,1.3,1.3);}
 for(const n of nodes){let [x,y,z]=coord.get(n.id);const xx=x*cy-z*sy,zz=x*sy+z*cy,yy=y*cp-zz*sp,depth=y*sp+zz*cp,k=1/(1+Math.max(-.75,depth)*.35),scale=Math.min(W,H)*.44*zoom;
 const p={id:n.id,n,x:W/2+panX+xx*scale*k,y:H/2+panY+yy*scale*k,z:depth};points.push(p);map.set(n.id,p);}
 function edge(a,b,color){ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 const route=[...path.map(n=>n.id),"root"];for(let i=1;i<route.length;i++)edge(map.get(route[i-1]),map.get(route[i]),"#34d399");for(const n of leaves)edge(map.get("root"),map.get(n.id),"rgba(119,183,239,.55)");ctx.setLineDash([]);
 points.sort((a,b)=>b.z-a.z);for(const p of points){ctx.fillStyle=p.id==="root"?"#34d399":p.n.row?"#77b7ef":"#fbbf24";ctx.beginPath();ctx.arc(p.x,p.y,p.id==="root"?8:4.5,0,Math.PI*2);ctx.fill();}
 window.atlasDrawSpatialLabels(ctx,points,"root",new Set(points.map(p=>p.id)),$("labels").checked,W,H);
}
function show(reset=true){if(reset){page=0;inspect(null);}const q=norm($("search").value).trim();cache=rows.filter(r=>filters.every(([d,v])=>values(r,d).includes(v))&&(!q||norm([r.author,r.title,r.number,r.heading].join(" ")).includes(q)));page=clamp(page,0,Math.max(0,Math.ceil(cache.length/size)-1));
 $("trail").replaceChildren();filters.forEach(([d,v],i)=>{const b=document.createElement("button");b.textContent=name[d]+": "+v;b.onclick=()=>{filters=filters.slice(0,i+1);show();};$("trail").append(b);});
 selectValues();$("back").disabled=!filters.length;opts($("branches"),branches.map((b,i)=>[String(i),b.filters.map(x=>x[1]).join(" › ")||"Tutti"]));$("restore").disabled=!branches.length;
 $("status").textContent=cache.length.toLocaleString("it-IT")+" schede · pagina "+(page+1)+"/"+Math.max(1,Math.ceil(cache.length/size))+" · massimo 36 nodi risultato";$("prev").disabled=!page;$("next").disabled=(page+1)*size>=cache.length;
 $("list").replaceChildren();for(const r of cache.slice(page*size,(page+1)*size)){const b=document.createElement("button");b.textContent=[r.author,r.number,r.title].filter(Boolean).join(" · ");b.onclick=()=>inspect(r);$("list").append(b);}draw();
}
$("dim").onchange=selectValues;$("add").onclick=()=>{const d=$("dim").value,v=$("val").value;if(v&&!filters.some(x=>x[0]===d&&x[1]===v)){filters.push([d,v]);show();}};
$("search").oninput=()=>show();$("reset").onclick=()=>{filters=[];$("search").value="";show();};$("back").onclick=()=>{filters.pop();show();};
$("save").onclick=()=>{branches.push({filters:filters.map(x=>x.slice()),q:$("search").value});show(false);$("branches").value=String(branches.length-1);};$("restore").onclick=()=>{const b=branches[Number($("branches").value)];if(b){filters=b.filters.map(x=>x.slice());$("search").value=b.q;show();}};
$("prev").onclick=()=>{page--;show(false);};$("next").onclick=()=>{page++;show(false);};$("rotate").onclick=()=>{yaw+=.3;draw();};$("plus").onclick=()=>{zoom=clamp(zoom+.2,.5,4);draw();};$("minus").onclick=()=>{zoom=clamp(zoom-.2,.5,4);draw();};$("center").onclick=()=>{yaw=.3;pitch=.22;zoom=1;panX=panY=0;draw();};$("labels").onchange=draw;
$("full").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($("scene").requestFullscreen)await $("scene").requestFullscreen();else $("detail").textContent="Schermo intero non supportato da questo browser.";}catch(e){$("detail").textContent="Schermo intero non disponibile.";}};
C.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,moved:false,pan:e.shiftKey||e.button===1};C.setPointerCapture(e.pointerId);};C.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;if(drag.moved){if(drag.pan){panX+=dx;panY+=dy;}else{yaw+=dx*.008;pitch=clamp(pitch+dy*.008,-1.45,1.45);}drag.x=e.clientX;drag.y=e.clientY;draw();}};
C.onpointerup=e=>{if(drag&&!drag.moved){const b=C.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let best=null,dd=100;for(const p of points){const v=(p.x-x)**2+(p.y-y)**2;if(v<dd){dd=v;best=p;}}if(!best)best=points.filter(p=>p.labelRect).sort((a,b)=>a.labelOrder-b.labelOrder).find(p=>{const r=p.labelRect;return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;});if(best?.n.row)inspect(best.n.row);else if(best?.n.index!==undefined){filters=filters.slice(0,best.n.index+1);show();}}drag=null;};C.onpointercancel=()=>{drag=null;};
C.addEventListener("wheel",e=>{e.preventDefault();zoom=clamp(zoom-Math.sign(e.deltaY)*.15,.5,4);draw();},{passive:false});
window.addEventListener("resize",draw);document.addEventListener("fullscreenchange",draw);
$("load").textContent=rows.length.toLocaleString("it-IT")+" schede eleggibili su "+D.records.length.toLocaleString("it-IT")+" già pubbliche; HOLD esclusi.";for(const id of ["controls","scene","results"])$(id).hidden=false;show();
window.atlantisProva={count:()=>cache.length,results:()=>cache,trail:()=>filters.slice()};
})().catch(e=>{document.getElementById("load").textContent="Errore: "+e.message;console.error(e);});