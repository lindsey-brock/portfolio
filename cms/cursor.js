/* A local, pointer-only text loupe. Actual page text is cloned into a clipped,
   scaled lens; it never changes the underlying document or intercepts clicks. */
(() => {
  const media=matchMedia('(hover: hover) and (pointer: fine)');
  if(!media.matches)return;
  const root=document.documentElement, SIZE=100, ZOOM=1.75, EXIT_DELAY=125, EXIT_TRANSITION=150, EDGE_BUFFER=14;
  const lens=document.createElement('div'), layer=document.createElement('div');
  lens.className='portfolio-lens';lens.hidden=true;lens.setAttribute('aria-hidden','true');lens.inert=true;
  layer.className='portfolio-lens-layer';lens.append(layer);document.body.append(lens);
  let source=null,frame=0,last=null,pressed=false,leaveTimer=0,finishTimer=0;
  const props=['display','box-sizing','font-family','font-size','font-style','font-weight','font-stretch','font-variant','line-height','letter-spacing','word-spacing','text-align','text-indent','text-transform','text-decoration','text-decoration-color','text-decoration-thickness','text-shadow','white-space','overflow-wrap','word-break','direction','writing-mode','color','background-color','background-image','background-size','background-position','background-clip','-webkit-background-clip','-webkit-text-fill-color','padding-top','padding-right','padding-bottom','padding-left','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','border-color','vertical-align','margin-top','margin-right','margin-bottom','margin-left','max-width','min-width','align-items','justify-content','gap','flex-wrap'];
  function cancelExit(){
    clearTimeout(leaveTimer);clearTimeout(finishTimer);leaveTimer=finishTimer=0;lens.classList.remove('is-leaving');
  }
  function hide(){cancelExit();lens.hidden=true;root.removeAttribute('data-cursor-lens');source=null;layer.replaceChildren();}
  function nearRect(r,x,y,padX=0,padY=padX){return r.width>0&&r.height>0&&x>=r.left-padX&&x<=r.right+padX&&y>=r.top-padY&&y<=r.bottom+padY;}
  function textAt(x,y){
    let n;
    if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);n=p?.offsetNode;}
    else if(document.caretRangeFromPoint){n=document.caretRangeFromPoint(x,y)?.startContainer;}
    if(!n||n.nodeType!==Node.TEXT_NODE||!n.data.trim())return null;
    // Use each rendered text line, not individual glyphs: spaces no longer drop the lens.
    const range=document.createRange();range.selectNodeContents(n);
    for(const r of range.getClientRects())if(nearRect(r,x,y,4,4))return n;
    return null;
  }
  function withinSource(el,x,y){
    if(!el?.isConnected)return false;
    // A button/link stays active across its padding; paragraphs stay active across
    // their lines and the inter-line gaps, with a forgiving edge buffer.
    if(el.matches('button,a,[role="button"]'))return nearRect(el.getBoundingClientRect(),x,y,EDGE_BUFFER);
    const range=document.createRange();range.selectNodeContents(el);
    for(const r of range.getClientRects())if(nearRect(r,x,y,EDGE_BUFFER,EDGE_BUFFER))return true;
    return false;
  }
  function scheduleExit(){
    if(!source||leaveTimer||finishTimer)return;
    leaveTimer=setTimeout(()=>{
      leaveTimer=0;
      // Keep the native cursor hidden while the lens gently shrinks to dot size.
      lens.classList.add('is-leaving');
      finishTimer=setTimeout(hide,EXIT_TRANSITION);
    },EXIT_DELAY);
  }
  function container(n){
    let el=n.parentElement;
    const control=el?.closest('button,a,[role="button"]');
    if(control&&control.textContent.length<800&&!control.querySelector('img,svg,video,iframe,input,textarea,select,script,style'))el=control;
    while(el&&el.parentElement&&getComputedStyle(el).display==='inline'&&el.parentElement.textContent.length<2500&&!el.parentElement.querySelector('img,svg,video,iframe,input,textarea'))el=el.parentElement;
    if(!el||el.textContent.length>4000||el.querySelectorAll('*').length>45||el.querySelector('img,svg,video,iframe,input,textarea,select,script,style'))return null;
    return el;
  }
  function surface(el){
    for(let e=el;e;e=e.parentElement){
      const c=getComputedStyle(e).backgroundColor;
      if(c&&c!=='transparent'&&!/rgba\([^)]*,\s*0\s*\)$/.test(c))return c;
    }
    return '#101010';
  }
  function cloneText(el){
    const copy=el.cloneNode(true), originals=[el,...el.querySelectorAll('*')], copies=[copy,...copy.querySelectorAll('*')];
    for(let i=0;i<originals.length;i++){
      const computed=getComputedStyle(originals[i]),dest=copies[i];
      for(const attr of [...dest.attributes])if(attr.name==='id'||attr.name==='name'||attr.name==='tabindex'||attr.name==='href'||attr.name.startsWith('on'))dest.removeAttribute(attr.name);
      for(const prop of props){const value=computed.getPropertyValue(prop);if(value)dest.style.setProperty(prop,value,'important');}
      dest.style.setProperty('animation','none','important');dest.style.setProperty('transition','none','important');
    }
    const r=el.getBoundingClientRect();
    for(const [k,v] of Object.entries({position:'absolute',left:'0px',top:'0px',width:r.width+'px',height:r.height+'px',maxWidth:'none',minWidth:'0px',margin:'0px',transform:'none',boxSizing:'border-box'}))copy.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important');
    if(getComputedStyle(el).display==='inline')copy.style.setProperty('display','block','important');
    layer.replaceChildren(copy);
  }
  function position(el,x,y,colorTarget){
    const r=el.getBoundingClientRect();
    if(colorTarget){
      const computed=getComputedStyle(colorTarget);
      lens.style.setProperty('--lens-color',computed.getPropertyValue('--portfolio-lens-color').trim()||'#e8c547');
      lens.style.setProperty('--lens-surface',surface(el));
    }
    lens.style.left=x+'px';lens.style.top=y+'px';
    layer.style.transform='translate('+(SIZE/2-2-(x-r.left)*ZOOM)+'px,'+(SIZE/2-2-(y-r.top)*ZOOM)+'px) scale('+ZOOM+')';
  }
  function update(){
    frame=0;if(!last||pressed||!media.matches){hide();return;}
    const {x,y}=last,target=document.elementFromPoint(x,y);
    if(!target||target.closest('input,textarea,select,[contenteditable="true"],[aria-disabled="true"],dialog[open]')||window.getSelection()?.type==='Range'){hide();return;}
    // Keep the existing clone while crossing spaces, line gaps and the edge buffer.
    if(source&&withinSource(source,x,y)){
      cancelExit();position(source,x,y,source);return;
    }
    const n=textAt(x,y),el=n&&container(n);
    if(el){
      cancelExit();
      if(source!==el){source=el;cloneText(el);}
      position(el,x,y,target);lens.hidden=false;root.setAttribute('data-cursor-lens','on');return;
    }
    if(source&&source.isConnected){
      position(source,x,y,null);scheduleExit();return;
    }
    hide();
  }
  document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&e.pointerType!=='pen'){hide();return;}last={x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(update);},{passive:true});
  document.addEventListener('pointerdown',()=>{pressed=true;hide()},{passive:true});
  document.addEventListener('pointerup',()=>{pressed=false},{passive:true});
  document.addEventListener('pointercancel',()=>{pressed=false;hide()},{passive:true});
  document.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);window.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);
  media.addEventListener?.('change',hide);
})();
