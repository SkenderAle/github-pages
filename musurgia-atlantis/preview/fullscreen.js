/* Musurgia Atlantis: spatial fullscreen and accessible viewport fallback. */
(()=>{
  'use strict';
  const panel=document.getElementById('spatialTools'),canvas=document.getElementById('space');
  if(!panel||!canvas||document.getElementById('spaceFullscreen'))return;
  const toolbar=document.getElementById('spaceReset').parentElement;
  const style=document.createElement('style');
  style.textContent="#spaceFullscreen{margin-left:auto;white-space:nowrap;display:inline-flex;align-items:center;gap:7px;cursor:pointer;border-color:#5288a4}#spaceFullscreen:focus-visible{outline:2px solid #7dd3fc;outline-offset:3px}#spaceFullscreen svg{width:16px;height:16px;flex-shrink:0}#spatialTools.fullscreen-expanded{display:flex;flex-direction:column;gap:5px;width:100%;height:100%;padding:12px;background:#080e1b;overflow:hidden;color:#e5e7eb}#spatialTools.fullscreen-fallback{position:fixed;inset:0;z-index:10000;height:100dvh;box-sizing:border-box}#spatialTools.fullscreen-expanded>.tools{flex:0 0 auto;margin:2px 0;gap:6px;max-width:100%}#spatialTools.fullscreen-expanded select{min-width:0;max-width:100%}#spatialTools.fullscreen-expanded #spaceLegend{flex:0 0 auto}#spatialTools.fullscreen-expanded #space{flex:1 1 0;min-height:0;width:100%;height:0;border-color:#28374d}#spatialTools.fullscreen-expanded #spaceTooltip,#spatialTools.fullscreen-expanded #spaceStatus{flex:0 0 auto;margin:0;max-height:2.8em;overflow:auto}#spatialTools.fullscreen-expanded>p:not(#spaceStatus){display:none}body.atlantis-fullscreen-fallback{overflow:hidden}#spaceFullscreen[aria-pressed=true]{background:#164e63;border-color:#38bdf8}@media(max-width:600px){#spatialTools.fullscreen-expanded{padding:8px;gap:4px}#spatialTools.fullscreen-expanded>.tools{gap:4px}#spatialTools.fullscreen-expanded button,#spatialTools.fullscreen-expanded select{padding:5px;font-size:12px}#spatialTools.fullscreen-expanded #spaceLegend{font-size:10px;gap:4px}#spatialTools.fullscreen-expanded #spaceFullscreen{margin-left:0}}";document.head.append(style);
  const btn=document.createElement('button');
  btn.type='button';btn.id='spaceFullscreen';btn.setAttribute('aria-pressed','false');
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','2');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');icon.append(path);
  const label=document.createElement('span');btn.append(icon,label);toolbar.append(btn);
  let fallback=false,busy=false;
  const expanded=()=>fallback||document.fullscreenElement===panel;
  const redraw=()=>window.dispatchEvent(new Event('resize'));
  function sync(){
    const on=expanded();
    panel.classList.toggle('fullscreen-expanded',on);
    panel.classList.toggle('fullscreen-fallback',fallback);
    document.body.classList.toggle('atlantis-fullscreen-fallback',fallback);
    btn.setAttribute('aria-pressed',String(on));
    label.textContent=on?'Esci da schermo intero':'Schermo intero';
    btn.title=on?'Esci da schermo intero (Esc)':'Espandi la vista spaziale';
    path.setAttribute('d',on?'M8 3v5H3 M16 3v5h5 M3 16h5v5 M21 16h-5v5':'M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5');
    requestAnimationFrame(redraw);
  }
  async function toggle(){
    if(busy)return;busy=true;
    try{
      if(fallback){fallback=false;sync();btn.focus();return}
      if(document.fullscreenElement===panel){await document.exitFullscreen();sync();btn.focus();return}
      if(document.fullscreenElement)return;
      if(typeof panel.requestFullscreen==='function'&&document.fullscreenEnabled){
        try{await panel.requestFullscreen();sync();return}catch(_){/* iOS or restricted browser: expand in page */}
      }
      fallback=true;sync();
    }finally{busy=false}
  }
  btn.addEventListener('click',toggle);
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback){e.preventDefault();fallback=false;sync();btn.focus()}});
  if(typeof ResizeObserver==='function')new ResizeObserver(redraw).observe(canvas);
  sync();
})();
