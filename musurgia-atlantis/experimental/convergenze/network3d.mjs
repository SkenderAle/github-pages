// CONVERGENZE006: native WebGL 3D scene. Geometry and depth testing, not a 2D SVG.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colors={relations:[.25,.84,1],context:[.28,1,.76],documentary:[.78,.85,.96],chronology:[1,.83,.26],genre:[1,.51,.4],genre_ensemble:[1,.62,.91],works:[.74,.64,1],genealogy:[.9,.72,.36]};
// Camera-relative thickness: edge tubes up to 60% narrower, nodes up to 22% smaller.
export function depthScale(relativeDepth,strength){const t=clamp((relativeDepth+.8)/3.2,0,1);return 1-strength*t*t*(3-2*t);}
export function drawStarfield(c,w,h){const g=c.getContext("2d");g.fillStyle="#030711";g.fillRect(0,0,w,h);for(const [x,y,r,col] of [[.72,.38,.57,"rgba(16,54,94,.22)"],[.28,.19,.38,"rgba(26,41,82,.13)"],[.89,.8,.42,"rgba(10,38,72,.16)"]]){const v=g.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r);v.addColorStop(0,col);v.addColorStop(1,"rgba(3,7,17,0)");g.fillStyle=v;g.fillRect(0,0,w,h);}let seed=81729;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const d=Math.min(2,window.devicePixelRatio||1);for(let i=0;i<Math.min(650,Math.round(w*h/(d*d*1700)));i++){const x=rand()*w,y=rand()*h,r=(.32+Math.pow(rand(),5)*1.1)*d,a=.12+rand()*.36;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle="rgba(182,211,255,"+a+")";g.fill();if(i%57===0){const v=g.createRadialGradient(x,y,0,x,y,5*d);v.addColorStop(0,"rgba(126,192,255,.25)");v.addColorStop(1,"rgba(126,192,255,0)");g.fillStyle=v;g.fillRect(x-5*d,y-5*d,10*d,10*d);}}}
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=a=>mul(a,1/(length(a)||1));
export function layout3D(projection,a,b,familyRoot){
 const pos=new Map();const n=projection.ids.length;
 for(const [i,id] of projection.ids.entries()){
  const z=1-2*(i+.5)/Math.max(n,1),t=i*2.399963,rad=1.6+Math.sqrt(i)*.08;
  pos.set(id,id===familyRoot?[0,0,0]:id===a?[-1.9,0,0]:id===b?[1.9,0,0]:[rad*Math.sqrt(1-z*z)*Math.cos(t),rad*z,rad*Math.sqrt(1-z*z)*Math.sin(t)]);
 }
 const ps=[...pos.keys()];
 for(let step=0;step<110;step++){
  const force=new Map(ps.map(id=>[id,[0,0,0]]));
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const u=ps[i],v=ps[j],d=sub(pos.get(u),pos.get(v)),r=Math.max(.08,length(d)),f=mul(d,Math.min(.5,.12/(r*r))/r);force.set(u,add(force.get(u),f));force.set(v,sub(force.get(v),f));}
  for(const e of projection.edges){const u=e.source,v=e.target,d=sub(pos.get(v),pos.get(u)),r=Math.max(.01,length(d)),f=mul(d,(r-1.6)*.032/r);force.set(u,add(force.get(u),f));force.set(v,sub(force.get(v),f));}
  for(const id of ps){if(id===a||id===b)continue;const p=pos.get(id),f=add(force.get(id),mul(p,-.012)),q=add(p,mul(f,.65));pos.set(id,length(q)>4.8?mul(unit(q),4.8):q);}
 }
 return pos;
}
const VERT=`attribute vec3 aPos;attribute vec3 aColor;attribute vec3 aCenter;uniform float uShrink;uniform vec3 uRight,uUp,uForward,uTarget;uniform mediump float uDist;uniform float uAspect,uTan,uNear,uFar;varying vec3 vColor;varying mediump float vDepth;void main(){vec3 center=aCenter-uTarget;float rel=-dot(center,uForward);float shrink=1.0-uShrink*smoothstep(-.8,2.4,rel);vec3 p=center+(aPos-aCenter)*shrink;float z=uDist-dot(p,uForward);float x=dot(p,uRight);float y=dot(p,uUp);gl_Position=vec4(x/(uAspect*uTan),y/uTan,((uFar+uNear)/(uFar-uNear))*z-(2.0*uFar*uNear)/(uFar-uNear),z);vColor=aColor;vDepth=z;}`;
const FRAG=`precision mediump float;varying vec3 vColor;varying mediump float vDepth;uniform mediump float uDist;uniform float uFog;void main(){float farMix=smoothstep(-2.8,3.8,vDepth-uDist)*uFog;gl_FragColor=vec4(mix(vColor,vec3(.012,.026,.055),farMix),1.0);}`;
export function drawNetwork(host,projection,{a,b,name,commonIds,onNode,onEdge,onSummary,familyRoot=null}){
 host._disposeNetwork?.();host.replaceChildren();
 const canvas=document.createElement("canvas"),labelsCanvas=document.createElement("canvas"),stars=document.createElement("canvas");stars.className="gl-stars";stars.setAttribute("aria-hidden","true");
 canvas.className="gl-scene";labelsCanvas.className="gl-labels";canvas.setAttribute("aria-label","Grafo tridimensionale WebGL");canvas.tabIndex=0;
 host.append(stars,canvas,labelsCanvas);
 const gl=canvas.getContext("webgl",{antialias:true,alpha:true,depth:true});if(!gl){host.textContent="WebGL non disponibile su questo dispositivo. Le convergenze e le fonti restano consultabili nell’elenco.";onSummary?.(projection.ids.length,projection.edges.length,projection.truncated);return {zoom(){},reset(){},labels(){},fade(){},filter(){},rotate(){},mode(){},auto(){},pause(){},audit(){return {webgl:false}}};}
 const ctx=labelsCanvas.getContext("2d");let disposed=false,frame=0,dirtyGeometry=true,yaw=.4,pitch=.24,dist=9,target=[0,0,0],edgeLabels=true,mode="rotate",pointer=null,hover=null,hoverEdge=null,selected=null,selectedEdge=null,depthFade=.82,filter={kinds:["relations","context","documentary","chronology","genre","genre_ensemble","works"],uncertain:true},visibleIds=new Set(projection.ids),visibleEdges=projection.edges;
 const pos=layout3D(projection,a,b,familyRoot),radius=id=>(id===a||id===b)?0.17:commonIds.has(id)?0.095:0.065;
 const nodeColor=id=>id===a?[.22,.74,.98]:id===b?[.75,.52,.99]:commonIds.has(id)?[.98,.8,.25]:[.78,.84,.93];
 const shaders=[];function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));shaders.push(s);return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const locations={};for(const k of ["uRight","uUp","uForward","uTarget","uDist","uAspect","uTan","uNear","uFar"])locations[k]=gl.getUniformLocation(program,k);
 const ap=gl.getAttribLocation(program,"aPos"),ac=gl.getAttribLocation(program,"aColor"),acent=gl.getAttribLocation(program,"aCenter"),shrinkLoc=gl.getUniformLocation(program,"uShrink"),buf=gl.createBuffer();let lineCount=0,edgeTriCount=0,triCount=0,geometry=[],curves=[],arrowheads=[];const fogLoc=gl.getUniformLocation(program,"uFog");
 const pairGroups=new Map();for(const e of projection.edges){const k=[e.source,e.target].sort().join("|");if(!pairGroups.has(k))pairGroups.set(k,[]);pairGroups.get(k).push(e);}
 const light=unit([-.45,.85,1.2]);
 function build(){
  geometry=[];curves=[];arrowheads=[];const vertex=(p,c,center)=>geometry.push(...p,...c,...center);const accepted=new Map(visibleEdges.map(e=>[e.key,e]));
  for(const rows of pairGroups.values())for(const [i,original] of rows.entries()){
   const e=accepted.get(original.key);if(!e)continue;
   const p=pos.get(e.source),q=pos.get(e.target),d=unit(sub(q,p)),side=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),offset=(i-(rows.length-1)/2)*.24;
   const control=add(mul(add(p,q),.5),mul(side,offset)),curve=[];
   for(let j=0;j<=16;j++){const t=j/16;curve.push(add(add(mul(p,(1-t)**2),mul(control,2*t*(1-t))),mul(q,t*t)));}
   const color=colors[e.kind]||colors.documentary;
   // Continuous tubes with world-space radius; projected thickness naturally decreases with depth.
   const direct=(e.source===a&&e.target===b)||(e.source===b&&e.target===a);const rr=direct?.020:e.kind==="chronology"?.017:.0135;
   for(let j=0;j<16;j++){const v=curve[j],w=curve[j+1],t=unit(sub(w,v)),u=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),k=unit(cross(t,u));
    for(let i=0;i<6;i++){const ring=q=>mul(add(mul(u,Math.cos(q*Math.PI/3)),mul(k,Math.sin(q*Math.PI/3))),rr),r0=ring(i),r1=ring(i+1);for(const [x,center] of [[add(v,r0),v],[add(w,r0),w],[add(w,r1),w],[add(v,r0),v],[add(w,r1),w],[add(v,r1),v]])vertex(x,color,center);}
   }
   // Direction is evidence-driven, not inferred from query order or the layout.
   const directed=e.evidence.filter(x=>x.direction==="original_to_derived"&&x.kind==="genealogy"&&
      ((x.source===e.source&&x.target===e.target)||(x.source===e.target&&x.target===e.source)));
   const signs=new Set(directed.map(x=>x.source===e.source?1:-1));
   if(e.kind==="genealogy"&&signs.size===1){
    const forward=[...signs][0]===1,from=forward?e.source:e.target,to=forward?e.target:e.source;
    const points=forward?curve:[...curve].reverse();
    const distances=[0];for(let j=1;j<points.length;j++)distances.push(distances[j-1]+length(sub(points[j],points[j-1])));
    const total=distances.at(-1),clearance=radius(to)+.07,headLength=Math.min(.23,total*.19);
    if(total>clearance+headLength+.08){
     const at=distance=>{const j=distances.findIndex(x=>x>=distance);if(j<=0)return points[0];const u=(distance-distances[j-1])/(distances[j]-distances[j-1]);return add(mul(points[j-1],1-u),mul(points[j],u));};
     const tip=at(total-clearance),base=at(total-clearance-headLength);
     const axis=unit(sub(tip,base)),u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=unit(cross(axis,u)),r=Math.max(rr*2.7,Math.min(.067,headLength*.39));
     const center=mul(add(tip,base),.5);
     const ring=i=>add(base,mul(add(mul(u,Math.cos(i*Math.PI/4)),mul(v,Math.sin(i*Math.PI/4))),r));
     for(let i=0;i<8;i++){const c0=ring(i),c1=ring(i+1);for(const q of [c0,c1,tip,base,c1,c0])vertex(q,color,center);}
     arrowheads.push({key:e.key,source:from,target:to,tip,base,evidenceIds:directed.map(x=>x.id)});
    }
   }
   curves.push({e,curve});
  }
  edgeTriCount=geometry.length/9;lineCount=0;
  for(const [id,p] of pos){if(!visibleIds.has(id))continue;
   const r=radius(id),c=nodeColor(id),point=(i,j)=>{const u=i*Math.PI/10,v=j*2*Math.PI/16,n=[Math.sin(u)*Math.cos(v),Math.cos(u),Math.sin(u)*Math.sin(v)];return [add(p,mul(n,r)),mul(c,.42+.58*Math.max(0,dot(n,light)))];};
   for(let i=0;i<10;i++)for(let j=0;j<16;j++){const v=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];for(const k of [0,1,2,0,2,3])vertex(...v[k],p);}
  }
  triCount=geometry.length/9-edgeTriCount;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.DYNAMIC_DRAW);dirtyGeometry=false;
 }
 let camera,screenNodes=[],screenEdges=[],mousePosition=null;
 function cameraState(){const forward=[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)],right=unit(cross([0,1,0],forward)),up=unit(cross(forward,right));return {forward,right,up,tan:Math.tan(Math.PI/7),aspect:canvas.width/Math.max(1,canvas.height),near:.12,far:80};}
 function project(p){const v=sub(p,target),z=dist-dot(v,camera.forward);if(z<camera.near||z>camera.far)return null;return {x:(.5+dot(v,camera.right)/(2*z*camera.tan*camera.aspect))*canvas.width,y:(.5-dot(v,camera.up)/(2*z*camera.tan))*canvas.height,z};}
 function resize(){const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(host.clientWidth*dpr)),h=Math.max(1,Math.round(host.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=labelsCanvas.width=stars.width=w;canvas.height=labelsCanvas.height=stars.height=h;drawStarfield(stars,w,h);}return dpr;}
 function render(){
  if(disposed)return;const dpr=resize();camera=cameraState();if(dirtyGeometry)build();gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
  for(const [k,v] of Object.entries({uRight:camera.right,uUp:camera.up,uForward:camera.forward,uTarget:target}))gl.uniform3fv(locations[k],v);
  for(const [k,v] of Object.entries({uDist:dist,uAspect:camera.aspect,uTan:camera.tan,uNear:camera.near,uFar:camera.far}))gl.uniform1f(locations[k],v);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(ac);gl.enableVertexAttribArray(acent);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(ac,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(acent,3,gl.FLOAT,false,36,24);gl.uniform1f(shrinkLoc,.60);gl.uniform1f(fogLoc,depthFade);gl.drawArrays(gl.TRIANGLES,0,edgeTriCount);gl.uniform1f(shrinkLoc,.22);gl.uniform1f(fogLoc,depthFade*.36);gl.drawArrays(gl.TRIANGLES,edgeTriCount,triCount);
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.textAlign="center";ctx.textBaseline="top";screenNodes=[];screenEdges=[];
  for(const [id,p] of pos){if(!visibleIds.has(id))continue;const v=project(p);if(!v)continue;const scale=depthScale(v.z-dist,.22),r=radius(id)*scale*canvas.height/(2*v.z*camera.tan);screenNodes.push({id,...v,r,scale});}
  screenNodes.sort((x,y)=>y.z-x.z);
  screenEdges=curves.map(row=>({e:row.e,pts:row.curve.map(project)}));
  // Re-evaluate the hovered geometry as the orbit moves under a stationary cursor.
  if(mousePosition&&!pointer&&document.elementFromPoint(mousePosition.clientX,mousePosition.clientY)===canvas){const [x,y]=coords(mousePosition);hover=pickNode(x,y);hoverEdge=hover?null:pickEdge(x,y)?.key||null;}else if(!pointer){hover=null;hoverEdge=null;}
  for(const v of screenNodes){const root=v.id===a||v.id===b,emph=root||v.id===hover||v.id===selected;ctx.font=(emph?"600 ":"")+(root?15:11)*dpr+"px system-ui";const t=name(v.id);ctx.lineWidth=3*dpr;ctx.strokeStyle="#080e1b";ctx.fillStyle=emph?"#ffffff":"rgba(220,231,243,"+depthScale(v.z-dist,.23)+")";ctx.strokeText(t,v.x,v.y+v.r+3*dpr);ctx.fillText(t,v.x,v.y+v.r+3*dpr);if(emph){ctx.beginPath();ctx.arc(v.x,v.y,v.r+4*dpr,0,Math.PI*2);ctx.strokeStyle="#ffffff99";ctx.lineWidth=dpr;ctx.stroke();}}
  for(const row of screenEdges){const pts=row.pts;if(edgeLabels&&hoverEdge===row.e.key){const v=pts[8];if(v){ctx.font=10*dpr+"px system-ui";ctx.fillStyle="#cbd5e1";ctx.strokeStyle="#080e1b";ctx.lineWidth=3*dpr;const t=row.e.evidence[0].label;ctx.strokeText(t,v.x,v.y);ctx.fillText(t,v.x,v.y);}}}
 }
 let autoEnabled=!matchMedia("(prefers-reduced-motion: reduce)").matches,pausedUntil=performance.now()+800,autoFrame=0,lastPaint=0,hoverUntil=0;const pause=()=>{pausedUntil=performance.now()+8000;};
 function hoverPaused(){return !!(hover||hoverEdge)&&performance.now()<hoverUntil;}
 function blocked(){return !!pointer||hoverPaused()||document.hidden||host.closest("#sceneStage")?.querySelector("dialog[open],#sceneFilters:not([hidden])");}
 function spin(t){if(disposed)return;if(!autoEnabled||blocked()||t<pausedUntil){lastPaint=t;}else if(t-lastPaint>=40){const dt=Math.min(.12,Math.max(0,(t-(lastPaint||t))/1000));yaw=(yaw+.012*dt)%(2*Math.PI);pitch=clamp(pitch+.0005*Math.cos(t/22000)*dt,-1.45,1.45);lastPaint=t;schedule();}autoFrame=requestAnimationFrame(spin);}
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});}
 function coords(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];}
 function pickNode(x,y){const hits=screenNodes.filter(v=>Math.hypot(x-v.x,y-v.y)<=Math.max(v.r+5,9*(canvas.width/Math.max(1,canvas.clientWidth))));return hits.sort((a,b)=>a.z-b.z)[0]?.id||null;}
 function segmentDistance(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);}
 function pickEdge(x,y){let hit=null,min=8*(canvas.width/Math.max(1,canvas.clientWidth));for(const row of screenEdges)for(let i=1;i<row.pts.length;i++){const a=row.pts[i-1],b=row.pts[i];if(!a||!b)continue;const d=segmentDistance(x,y,a,b);if(d<min){min=d;hit=row.e;}}return hit;}
 function down(e){if(pointer)return;pause();const [x,y]=coords(e);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,node:pickNode(x,y),moved:false,mode:e.shiftKey?"pan":mode};canvas.setPointerCapture(e.pointerId);}
 function move(e){if(!pointer){if(e.pointerType!=="mouse"&&e.pointerType!=="pen")return;const moved=!mousePosition||e.clientX!==mousePosition.clientX||e.clientY!==mousePosition.clientY;mousePosition={clientX:e.clientX,clientY:e.clientY};const [x,y]=coords(e);const h=pickNode(x,y),edgeKey=h?null:pickEdge(x,y)?.key||null;if(!h&&!edgeKey)hoverUntil=0;else if(moved)hoverUntil=performance.now()+8000;if(h!==hover||edgeKey!==hoverEdge){hover=h;hoverEdge=edgeKey;schedule();}return;}if(pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.lastX,dy=e.clientY-pointer.lastY;pointer.lastX=e.clientX;pointer.lastY=e.clientY;if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>4)pointer.moved=true;if(!pointer.moved)return;
  if(pointer.mode==="node"&&pointer.node){const p=pos.get(pointer.node),k=2*dist*camera.tan/Math.max(1,host.clientHeight);pos.set(pointer.node,add(p,add(mul(camera.right,dx*k),mul(camera.up,-dy*k))));dirtyGeometry=true;}
  else if(pointer.mode==="pan"){const k=2*dist*camera.tan/Math.max(1,host.clientHeight);target=add(target,add(mul(camera.right,-dx*k),mul(camera.up,dy*k)));}
  else{yaw+=dx*.008;pitch=clamp(pitch+dy*.008,-1.45,1.45);}schedule();}
 function up(e){if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;pause();mousePosition=e.pointerType==="mouse"||e.pointerType==="pen"?{clientX:e.clientX,clientY:e.clientY}:null;if(!p.moved){const [x,y]=coords(e),id=pickNode(x,y);if(id){selected=id;selectedEdge=null;mousePosition=null;hover=null;hoverEdge=null;onNode(id);}else{const edge=pickEdge(x,y);selected=null;selectedEdge=edge?.key||null;hoverEdge=null;if(edge){mousePosition=null;hover=null;onEdge(edge);}}schedule();}}
 function cancel(){if(!pointer)return;pause();pointer=null;mousePosition=null;hover=null;hoverEdge=null;hoverUntil=0;schedule();}
 function wheel(e){e.preventDefault();pause();dist=clamp(dist*Math.exp(e.deltaY*.0012),2,40);schedule();}
 const leave=()=>{mousePosition=null;hover=null;hoverEdge=null;hoverUntil=0;schedule();};canvas.addEventListener("pointerleave",leave);canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",cancel);canvas.addEventListener("lostpointercapture",cancel);canvas.addEventListener("wheel",wheel,{passive:false});
 const observer=new ResizeObserver(schedule);observer.observe(host);
 host._disposeNetwork=()=>{disposed=true;if(frame)cancelAnimationFrame(frame);if(autoFrame)cancelAnimationFrame(autoFrame);observer.disconnect();gl.deleteBuffer(buf);gl.deleteProgram(program);for(const s of shaders)gl.deleteShader(s);canvas.removeEventListener("pointerleave",leave);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",cancel);canvas.removeEventListener("lostpointercapture",cancel);canvas.removeEventListener("wheel",wheel);};
 render();autoFrame=requestAnimationFrame(spin);onSummary?.(pos.size,projection.edges.length,projection.truncated);
 return {zoom(f){pause();dist=clamp(dist/f,2,40);schedule();},reset(){pause();yaw=.4;pitch=.24;dist=9;target=[0,0,0];schedule();},labels(v){edgeLabels=v;schedule();},fade(v){depthFade=clamp(Number(v)||0,0,.98);schedule();},filter(v){pause();filter={...v};visibleEdges=projection.edges.filter(e=>v.kinds.includes(e.kind)).map(e=>({...e,evidence:e.evidence.filter(x=>v.uncertain||!x.uncertain)})).filter(e=>e.evidence.length);visibleIds=new Set([a,b,...visibleEdges.flatMap(e=>[e.source,e.target])]);hover=null;hoverEdge=null;hoverUntil=0;selected=null;selectedEdge=null;dirtyGeometry=true;onSummary?.(visibleIds.size,visibleEdges.length,projection.truncated);schedule();},rotate(x,y=0){pause();yaw+=x;pitch=clamp(pitch+y,-1.45,1.45);schedule();},mode(v){pause();mode=v;},auto(v){autoEnabled=!!v;hoverUntil=0;pausedUntil=performance.now()+800;},pause,audit(){return {webgl:true,depthTest:gl.isEnabled(gl.DEPTH_TEST),depthBits:gl.getParameter(gl.DEPTH_BITS),yaw,pitch,dist,target:[...target],positions:[...pos].map(([id,p])=>({id,x:p[0],y:p[1],z:p[2]})),screen:screenNodes.map(v=>({...v})),nodeLabels:screenNodes.map(v=>v.id),edgeCaption:hoverEdge&&edgeLabels?hoverEdge:null,screenEdges:screenEdges.map(r=>({key:r.e.key,points:r.pts})),edges:visibleEdges.length,allEdges:projection.edges.length,visibleIds:[...visibleIds],visibleKinds:[...new Set(visibleEdges.map(e=>e.kind))],edgeTriangles:edgeTriCount/3,arrowheads:arrowheads.map(x=>({...x})),lineVertices:lineCount,triangleVertices:triCount,solidEdges:true,depthFade,autoEnabled,autoPaused:!autoEnabled||!!blocked()||performance.now()<pausedUntil,hoverPaused:hoverPaused(),hoverRemainingMs:hoverPaused()?Math.max(0,hoverUntil-performance.now()):0,rendererVersion:"musicology-r1",orbitBlockers:{manual:!autoEnabled,pointer:!!pointer,hover:hoverPaused(),hidden:document.hidden,dialog:!!host.closest("#sceneStage")?.querySelector("dialog[open]"),filters:!!host.closest("#sceneStage")?.querySelector("#sceneFilters:not([hidden])"),interactionRemainingMs:Math.max(0,pausedUntil-performance.now())},starfield:true,edgeShrink:.60,nodeShrink:.22,hover,hoverEdge,selectedEdge,mode,edgeLabels,glError:gl.getError()};}};
}
