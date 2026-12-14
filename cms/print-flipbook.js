(() => {
  'use strict';
  const launch = document.querySelector('.print-book-launch, [data-print-book-launch]');
  if (!launch) return;
  const first = 44, last = 55, ratio = 1414 / 2000;
  const mobile = matchMedia('(max-width: 720px)');
  const dialog = document.createElement('dialog');
  dialog.id = 'printBookDialog';
  dialog.className = 'print-book';
  dialog.setAttribute('aria-labelledby', 'printBookTitle');
  dialog.innerHTML = `
    <header class="print-book-header">
      <div><h2 id="printBookTitle">Against the Cloud</h2><p>The Parlor Magazine · Vol. 2 — The World We’re Building · August 2026</p></div>
      <button type="button" data-close>Close ×</button>
    </header>
    <div class="print-book-stage" tabindex="0" aria-label="Print article pages, scroll when zoomed">
      <div class="print-book-spread"></div>
    </div>
    <footer class="print-book-footer">
      <div class="print-book-controls">
        <button type="button" data-prev aria-label="Previous pages">‹ Previous</button>
        <span class="print-book-count" aria-live="polite"></span>
        <button type="button" data-next aria-label="Next pages">Next ›</button>
      </div>
      <span class="print-book-hint">Use arrow keys to turn pages</span>
      <div class="print-book-zoom">
        <button type="button" data-minus aria-label="Zoom out">−</button>
        <output aria-label="Zoom level">100%</output>
        <button type="button" data-plus aria-label="Zoom in">+</button>
        <button type="button" data-fit>Fit</button>
      </div>
    </footer>`;
  document.body.append(dialog);
  const stage=dialog.querySelector('.print-book-stage'), spread=dialog.querySelector('.print-book-spread');
  const prev=dialog.querySelector('[data-prev]'), next=dialog.querySelector('[data-next]');
  const plus=dialog.querySelector('[data-plus]'), minus=dialog.querySelector('[data-minus]');
  const count=dialog.querySelector('.print-book-count'), zoomLabel=dialog.querySelector('output');
  let page=first, zoom=1, touch=null, savedOverflow='';
  const step=()=>mobile.matches?1:2;
  const path=p=>'/cms/assets/against-the-cloud/'+p+'.webp';
  function size() {
    if(!dialog.open)return;
    const css=getComputedStyle(stage);
    const availableW=stage.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
    const availableH=stage.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
    const width=Math.max(1, Math.floor(Math.min(availableW/step(),availableH*ratio)*zoom));
    for(const img of spread.children){img.style.width=width+'px';img.style.height=(width/ratio)+'px';}
  }
  function render(turn='') {
    spread.replaceChildren();spread.dataset.spread=step()===2?'double':'single';
    spread.dataset.turn=turn;
    const end=Math.min(last,page+step()-1);
    for(let p=page;p<=end;p++) {
      const img=new Image();img.src=path(p);img.alt='Against the Cloud — print page '+p;img.width=1414;img.height=2000;img.draggable=false;spread.append(img);
    }
    count.textContent=(page===end?'Page '+page:'Pages '+page+'–'+end)+' of '+first+'–'+last;
    prev.disabled=page===first;next.disabled=end===last;
    for(let p=end+1;p<=Math.min(last,end+step());p++)new Image().src=path(p);
    size();stage.scrollTo(0,0);
  }
  function turn(direction) {
    const target=page+direction*step();
    if(target<first||target>last)return;
    page=target;render(direction===1?'next':'prev');
  }
  function setZoom(value){
    zoom=Math.max(1,Math.min(3,value));zoomLabel.textContent=Math.round(zoom*100)+'%';
    minus.disabled=zoom===1;plus.disabled=zoom===3;size();
  }
  launch.addEventListener('click',()=>{
    page=first;zoom=1;savedOverflow=document.body.style.overflow;
    dialog.showModal();document.body.style.overflow='hidden';setZoom(1);render();dialog.querySelector('[data-close]').focus();
  });
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{document.body.style.overflow=savedOverflow;spread.replaceChildren();launch.focus();});
  prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));
  plus.addEventListener('click',()=>setZoom(zoom+.5));minus.addEventListener('click',()=>setZoom(zoom-.5));
  dialog.querySelector('[data-fit]').addEventListener('click',()=>{setZoom(1);stage.scrollTo(0,0);});
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}
    if(e.key==='Home'||e.key==='End'){e.preventDefault();page=e.key==='Home'?first:last-step()+1;render();}
  });
  stage.addEventListener('touchstart',e=>{if(zoom===1&&e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null;},{passive:true});
  stage.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1);},{passive:true});
  mobile.addEventListener('change',()=>{if(!dialog.open)return;if(!mobile.matches)page-=((page-first)%2);render();});
  new ResizeObserver(size).observe(stage);
})();
