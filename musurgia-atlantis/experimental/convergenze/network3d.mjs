// CONVERGENZE006: native WebGL 3D scene. Geometry and depth testing, not a 2D SVG.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colors={relations:[.22,.74,.98],context:[.29,.87,.5],documentary:[.58,.65,.74],chronology:[.98,.75,.14]};
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=a=>Math.hypot(...a),unit=a=>mul(a,1/(length(a)||1));
export function layout3D(projection,a,b){
 const pos=new Map();const n=projection.ids.length;
 for(const [i,id] of projection.ids.entries()){
  const z=1-2*(i+.5)/Math.max(n,1),t=i*2.399963,rad=1.6+Math.sqrt(i)*.08;
  pos.set(id,id===a?[-1.9,0,0]:id===b?[1.9,0,0]:[rad*Math.sqrt(1-z*z)*Math.cos(t),rad*z,rad*Math.sqrt(1-z*z)*Math.sin(t)]);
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
const VERT=`attribute vec3 aPos;attribute vec3 aColor;uniform vec3 uRight,uUp,uForward,uTarget;uniform mediump float uDist;uniform float uAspect,uTan,uNear,uFar;varying vec3 vColor;varying mediump float vDepth;void main(){vec3 p=aPos-uTarget;float z=uDist-dot(p,uForward);float x=dot(p,uRight);float y=dot(p,uUp);gl_Position=vec4(x/(uAspect*uTan),y/uTan,((uFar+uNear)/(uFar-uNear))*z-(2.0*uFar*uNear)/(uFar-uNear),z);vColor=aColor;vDepth=z;}`;
const FRAG=`precision mediump float;varying vec3 vColor;varying mediump float vDepth;uniform mediump float uDist;uniform float uFog;void main(){float farMix=smoothstep(-2.8,3.8,vDepth-uDist)*uFog;gl_FragColor=vec4(mix(vColor,vec3(.032,.055,.10),farMix),1.0);}`;
export function drawNetwork(host,projection,{a,b,name,commonIds,onNode,onEdge,onSummary}){
 host._disposeNetwork?.();host.replaceChildren();
 const canvas=document.createElement("canvas"),labelsCanvas=document.createElement("canvas");
 canvas.className="gl-scene";labelsCanvas.className="gl-labels";canvas.setAttribute("aria-label","Grafo tridimensionale WebGL");canvas.tabIndex=0;
 host.append(canvas,labelsCanvas);
 const gl=canvas.getContext("webgl",{antialias:true,alpha:false,depth:true});if(!gl){host.textContent="WebGL non disponibile su questo dispositivo. Le convergenze e le fonti restano consultabili nell’elenco.";onSummary?.(projection.ids.length,projection.edges.length,projection.truncated);return {zoom(){},reset(){},labels(){},fade(){},filter(){},rotate(){},mode(){},audit(){return {webgl:false}}};}
 const ctx=labelsCanvas.getContext("2d");let disposed=false,frame=0,dirtyGeometry=true,yaw=.4,pitch=.24,dist=9,target=[0,0,0],edgeLabels=true,mode="rotate",pointer=null,hover=null,hoverEdge=null,selected=null,selectedEdge=null,depthFade=.82,filter={kinds:["relations","context","documentary","chronology"],uncertain:true},visibleIds=new Set(projection.ids),visibleEdges=projection.edges;
 const pos=layout3D(projection,a,b),radius=id=>(id===a||id===b)?0.17:commonIds.has(id)?0.095:0.065;
 const nodeColor=id=>id===a?[.22,.74,.98]:id===b?[.75,.52,.99]:commonIds.has(id)?[.98,.8,.25]:[.78,.84,.93];
 const shaders=[];function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));shaders.push(s);return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VERT));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.032,.055,.10,1);
 const locations={};for(const k of ["uRight","uUp","uForward","uTarget","uDist","uAspect","uTan","uNear","uFar"])locations[k]=gl.getUniformLocation(program,k);
 const ap=gl.getAttribLocation(program,"aPos"),ac=gl.getAttribLocation(program,"aColor"),buf=gl.createBuffer();let lineCount=0,edgeTriCount=0,triCount=0,geometry=[],curves=[];const fogLoc=gl.getUniformLocation(program,"uFog");
 const pairGroups=new Map();for(const e of projection.edges){const k=[e.source,e.target].sort().join("|");if(!pairGroups.has(k))pairGroups.set(k,[]);pairGroups.get(k).push(e);}
 const light=unit([-.45,.85,1.2]);
 function build(){
  geometry=[];curves=[];const vertex=(p,c)=>geometry.push(...p,...c);const accepted=new Map(visibleEdges.map(e=>[e.key,e]));
  for(const rows of pairGroups.values())for(const [i,original] of rows.entries()){
   const e=accepted.get(original.key);if(!e)continue;
   const p=pos.get(e.source),q=pos.get(e.target),d=unit(sub(q,p)),side=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),offset=(i-(rows.length-1)/2)*.24;
   const control=add(mul(add(p,q),.5),mul(side,offset)),curve=[];
   for(let j=0;j<=16;j++){const t=j/16;curve.push(add(add(mul(p,(1-t)**2),mul(control,2*t*(1-t))),mul(q,t*t)));}
   const uncertain=e.evidence.every(v=>v.uncertain),color=mul(uncertain?[.75,.48,.96]:colors[e.kind]||colors.documentary,.95);
   // Continuous tubes with world-space radius; projected thickness naturally decreases with depth.
   const rr=e.kind==="chronology"?.017:.0125;
   for(let j=0;j<16;j++){const v=curve[j],w=curve[j+1],t=unit(sub(w,v)),u=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),k=unit(cross(t,u));
    for(let i=0;i<6;i++){const ring=q=>mul(add(mul(u,Math.cos(q*Math.PI/3)),mul(k,Math.sin(q*Math.PI/3))),rr),r0=ring(i),r1=ring(i+1);for(const x of [add(v,r0),add(w,r0),add(w,r1),add(v,r0),add(w,r1),add(v,r1)])vertex(x,color);}
   }
   curves.push({e,curve});
  }
  edgeTriCount=geometry.length/6;lineCount=0;
  for(const [id,p] of pos){if(!visibleIds.has(id))continue;
   const r=radius(id),c=nodeColor(id),point=(i,j)=>{const u=i*Math.PI/10,v=j*2*Math.PI/16,n=[Math.sin(u)*Math.cos(v),Math.cos(u),Math.sin(u)*Math.sin(v)];return [add(p,mul(n,r)),mul(c,.42+.58*Math.max(0,dot(n,light)))];};
   for(let i=0;i<10;i++)for(let j=0;j<16;j++){const v=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];for(const k of [0,1,2,0,2,3])vertex(...v[k]);}
  }
  triCount=geometry.length/6-edgeTriCount;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geometry),gl.DYNAMIC_DRAW);dirtyGeometry=false;
 }
 let camera,screenNodes=[],screenEdges=[];
 function cameraState(){const forward=[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)],right=unit(cross([0,1,0],forward)),up=unit(cross(forward,right));return {forward,right,up,tan:Math.tan(Math.PI/7),aspect:canvas.width/Math.max(1,canvas.height),near:.12,far:80};}
 function project(p){const v=sub(p,target),z=dist-dot(v,camera.forward);if(z<camera.near||z>camera.far)return null;return {x:(.5+dot(v,camera.right)/(2*z*camera.tan*camera.aspect))*canvas.width,y:(.5-dot(v,camera.up)/(2*z*camera.tan))*canvas.height,z};}
 function resize(){const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round(host.clientWidth*dpr)),h=Math.max(1,Math.round(host.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=labelsCanvas.width=w;canvas.height=labelsCanvas.height=h;}return dpr;}
 function render(){
  if(disposed)return;const dpr=resize();camera=cameraState();if(dirtyGeometry)build();gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
  for(const [k,v] of Object.entries({uRight:camera.right,uUp:camera.up,uForward:camera.forward,uTarget:target}))gl.uniform3fv(locations[k],v);
  for(const [k,v] of Object.entries({uDist:dist,uAspect:camera.aspect,uTan:camera.tan,uNear:camera.near,uFar:camera.far}))gl.uniform1f(locations[k],v);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(ac);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(ac,3,gl.FLOAT,false,24,12);gl.uniform1f(fogLoc,depthFade);gl.drawArrays(gl.TRIANGLES,0,edgeTriCount);gl.uniform1f(fogLoc,depthFade*.36);gl.drawArrays(gl.TRIANGLES,edgeTriCount,triCount);
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.textAlign="center";ctx.textBaseline="top";screenNodes=[];screenEdges=[];
  for(const [id,p] of pos){if(!visibleIds.has(id))continue;const v=project(p);if(!v)continue;const r=radius(id)*canvas.height/(2*v.z*camera.tan);screenNodes.push({id,...v,r});}
  screenNodes.sort((x,y)=>y.z-x.z);
  for(const v of screenNodes){const root=v.id===a||v.id===b,emph=root||v.id===hover||v.id===selected;ctx.font=(emph?"600 ":"")+(root?15:11)*dpr+"px system-ui";const t=name(v.id);ctx.lineWidth=3*dpr;ctx.strokeStyle="#080e1b";ctx.fillStyle=emph?"#ffffff":"#dce7f3";ctx.strokeText(t,v.x,v.y+v.r+3*dpr);ctx.fillText(t,v.x,v.y+v.r+3*dpr);if(emph){ctx.beginPath();ctx.arc(v.x,v.y,v.r+4*dpr,0,Math.PI*2);ctx.strokeStyle="#ffffff99";ctx.lineWidth=dpr;ctx.stroke();}}
  for(const row of curves){const pts=row.curve.map(project);screenEdges.push({e:row.e,pts});if(edgeLabels&&hoverEdge===row.e.key){const v=pts[8];if(v){ctx.font=10*dpr+"px system-ui";ctx.fillStyle="#cbd5e1";ctx.strokeStyle="#080e1b";ctx.lineWidth=3*dpr;const t=row.e.evidence[0].label;ctx.strokeText(t,v.x,v.y);ctx.fillText(t,v.x,v.y);}}}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});}
 function coords(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];}
 function pickNode(x,y){const hits=screenNodes.filter(v=>Math.hypot(x-v.x,y-v.y)<=Math.max(v.r+5,9*(canvas.width/Math.max(1,canvas.clientWidth))));return hits.sort((a,b)=>a.z-b.z)[0]?.id||null;}
 function segmentDistance(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a.x-t*dx,y-a.y-t*dy);}
 function pickEdge(x,y){let hit=null,min=8*(canvas.width/Math.max(1,canvas.clientWidth));for(const row of screenEdges)for(let i=1;i<row.pts.length;i++){const a=row.pts[i-1],b=row.pts[i];if(!a||!b)continue;const d=segmentDistance(x,y,a,b);if(d<min){min=d;hit=row.e;}}return hit;}
 function down(e){if(pointer)return;const [x,y]=coords(e);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,node:pickNode(x,y),moved:false,mode:e.shiftKey?"pan":mode};canvas.setPointerCapture(e.pointerId);}
 function move(e){if(!pointer){if(e.pointerType!=="mouse"&&e.pointerType!=="pen")return;const [x,y]=coords(e);const h=pickNode(x,y),edgeKey=h?null:pickEdge(x,y)?.key||null;if(h!==hover||edgeKey!==hoverEdge){hover=h;hoverEdge=edgeKey;schedule();}return;}if(pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.lastX,dy=e.clientY-pointer.lastY;pointer.lastX=e.clientX;pointer.lastY=e.clientY;if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>4)pointer.moved=true;if(!pointer.moved)return;
  if(pointer.mode==="node"&&pointer.node){const p=pos.get(pointer.node),k=2*dist*camera.tan/Math.max(1,host.clientHeight);pos.set(pointer.node,add(p,add(mul(camera.right,dx*k),mul(camera.up,-dy*k))));dirtyGeometry=true;}
  else if(pointer.mode==="pan"){const k=2*dist*camera.tan/Math.max(1,host.clientHeight);target=add(target,add(mul(camera.right,-dx*k),mul(camera.up,dy*k)));}
  else{yaw+=dx*.008;pitch=clamp(pitch+dy*.008,-1.45,1.45);}schedule();}
 function up(e){if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;if(!p.moved){const [x,y]=coords(e),id=pickNode(x,y);if(id){selected=id;selectedEdge=null;onNode(id);}else{const edge=pickEdge(x,y);selected=null;selectedEdge=edge?.key||null;hoverEdge=null;if(edge)onEdge(edge);}schedule();}}
 function cancel(){pointer=null;}
 function wheel(e){e.preventDefault();dist=clamp(dist*Math.exp(e.deltaY*.0012),2,40);schedule();}
 const leave=()=>{hover=null;hoverEdge=null;schedule();};canvas.addEventListener("pointerleave",leave);canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",cancel);canvas.addEventListener("wheel",wheel,{passive:false});
 const observer=new ResizeObserver(schedule);observer.observe(host);
 host._disposeNetwork=()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();gl.deleteBuffer(buf);gl.deleteProgram(program);for(const s of shaders)gl.deleteShader(s);canvas.removeEventListener("pointerleave",leave);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",cancel);canvas.removeEventListener("wheel",wheel);};
 render();onSummary?.(pos.size,projection.edges.length,projection.truncated);
 return {zoom(f){dist=clamp(dist/f,2,40);schedule();},reset(){yaw=.4;pitch=.24;dist=9;target=[0,0,0];schedule();},labels(v){edgeLabels=v;schedule();},fade(v){depthFade=clamp(Number(v)||0,0,.98);schedule();},filter(v){filter={...v};visibleEdges=projection.edges.filter(e=>v.kinds.includes(e.kind)).map(e=>({...e,evidence:e.evidence.filter(x=>v.uncertain||!x.uncertain)})).filter(e=>e.evidence.length);visibleIds=new Set([a,b,...visibleEdges.flatMap(e=>[e.source,e.target])]);hover=null;hoverEdge=null;selected=null;selectedEdge=null;dirtyGeometry=true;onSummary?.(visibleIds.size,visibleEdges.length,projection.truncated);schedule();},rotate(x,y=0){yaw+=x;pitch=clamp(pitch+y,-1.45,1.45);schedule();},mode(v){mode=v;},audit(){return {webgl:true,depthTest:gl.isEnabled(gl.DEPTH_TEST),depthBits:gl.getParameter(gl.DEPTH_BITS),yaw,pitch,dist,target:[...target],positions:[...pos].map(([id,p])=>({id,x:p[0],y:p[1],z:p[2]})),screen:screenNodes.map(v=>({...v})),nodeLabels:screenNodes.map(v=>v.id),edgeCaption:hoverEdge&&edgeLabels?hoverEdge:null,screenEdges:screenEdges.map(r=>({key:r.e.key,points:r.pts})),edges:visibleEdges.length,allEdges:projection.edges.length,visibleIds:[...visibleIds],visibleKinds:[...new Set(visibleEdges.map(e=>e.kind))],edgeTriangles:edgeTriCount/3,lineVertices:lineCount,triangleVertices:triCount,solidEdges:true,depthFade,hover,hoverEdge,selectedEdge,mode,edgeLabels,glError:gl.getError()};}};
}
