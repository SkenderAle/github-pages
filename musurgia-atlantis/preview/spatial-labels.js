/* Persistent labels for the visible neighbourhood of a selected work. */
window.atlasDrawSpatialLabels=function(ctx,points,selected,near,showNeighbours,W,H){
  const wanted=points.filter(p=>p.id===selected||(showNeighbours&&near.has(p.id)));
  const root=wanted.find(p=>p.id===selected);
  const items=wanted.filter(p=>p.id!==selected);
  items.sort((a,b)=>a.y-b.y||a.x-b.x||a.id.localeCompare(b.id));
  if(root)items.unshift(root);
  ctx.save();
  ctx.globalAlpha=1;
  ctx.textBaseline='top';
  const font=items.length>120?10:12;
  const lineHeight=font+3,maxWidth=Math.max(70,Math.min(270,W*.48));
  const rects=[],bins=new Map();let collisions=0;
  const step=64;
  function cells(b){const out=[];for(let x=Math.floor(b.x/step);x<=Math.floor((b.x+b.w)/step);x++)for(let y=Math.floor(b.y/step);y<=Math.floor((b.y+b.h)/step);y++)out.push(x+','+y);return out}
  function nearby(b){const out=new Set();for(const k of cells(b))for(const r of bins.get(k)||[])out.add(r);return out}
  function register(b){rects.push(b);for(const k of cells(b)){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)}}
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,Math.max(a,b)));
  function wrap(name){
    const words=String(name||'').trim().split(/\s+/),lines=[];
    let line='';
    for(let word of words){
      if(line&&ctx.measureText(line+' '+word).width>maxWidth){lines.push(line);line=''}
      while(ctx.measureText(word).width>maxWidth&&word.length>1){
        let n=1;
        while(n<word.length&&ctx.measureText(word.slice(0,n+1)).width<=maxWidth)n++;
        lines.push(word.slice(0,n));word=word.slice(n);
      }
      line+=(line?' ':'')+word;
    }
    if(line||!lines.length)lines.push(line);
    return lines;
  }
  function overlap(a,b){return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))}
  for(const p of items){
    const isRoot=p.id===selected;
    ctx.font=(isRoot?'600 ':'')+font+'px system-ui, sans-serif';
    const lines=wrap(p.n.name);
    const w=Math.min(W-8,Math.max(...lines.map(s=>ctx.measureText(s).width))+10),h=lines.length*lineHeight+6;
    const ax=clamp(p.x,4,W-4),ay=clamp(p.y,4,H-4);
    let best=null,score=Infinity;
    for(const dy of (items.length>400?[0,-1,1,-2,2]:[0,-1,1,-2,2,-3,3,-4,4,-5,5])){
      for(const side of [1,-1]){
        const x=clamp(side===1?ax+9:ax-w-9,3,W-w-3),y=clamp(ay-h/2+dy*(h+3),3,H-h-3);
        const box={x,y,w,h};
        let cost=0;
        for(const q of nearby(box))cost+=overlap(box,q);
        const rank=cost*1000+Math.abs(dy)*12+Math.abs(x+w/2-ax)*.025;
        if(rank<score){score=rank;best=box}
      }
      if(score<1000&&dy===0)break;
    }
    if([...nearby(best)].some(q=>overlap(best,q)>0))collisions++;
    p.labelOrder=rects.length;register(best);
    p.labelRect=best;
    p.labelLines=lines;
  }
  // Draw leaders below text, so a line never obscures another label.
  ctx.lineWidth=.75;
  ctx.strokeStyle='rgba(185,204,225,.42)';
  for(const p of items){
    const b=p.labelRect;
    ctx.beginPath();ctx.moveTo(p.x,p.y);
    ctx.lineTo(clamp(p.x,b.x,b.x+b.w),clamp(p.y,b.y,b.y+b.h));ctx.stroke();
  }
  // Draw the selected work last, keeping its name readable in dense clusters.
  for(const p of [...items].reverse()){
    const b=p.labelRect,isRoot=p.id===selected;
    ctx.fillStyle=isRoot?'rgba(26,46,66,.96)':'rgba(8,14,27,.88)';
    ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.font=(isRoot?'600 ':'')+font+'px system-ui, sans-serif';
    ctx.fillStyle=isRoot?'#ffffff':'#e2e8f0';
    p.labelLines.forEach((s,i)=>ctx.fillText(s,b.x+5,b.y+3+i*lineHeight));
  }
  ctx.restore();
  return {count:items.length,collisions};
};
