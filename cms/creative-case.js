(() => {
 'use strict';
 const slides=[...document.querySelectorAll('[data-slide]')];
 if(!slides.length)return;
 const prev=document.querySelector('[data-prev]'),next=document.querySelector('[data-next]'),count=document.getElementById('creativeSlideCount'),dots=document.getElementById('creativeDots'),dialog=document.querySelector('.creative-zoom'),image=dialog.querySelector('img');
 let current=0,touch=null,opener=null;
 const buttons=slides.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='creative-dot';b.setAttribute('aria-label','Go to slide '+(i+1));b.addEventListener('click',()=>go(i,true));dots.append(b);return b;});
 function go(i,focus=false){
  current=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,j)=>{s.hidden=j!==current;});
  prev.disabled=current===0;next.disabled=current===slides.length-1;
  count.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  buttons.forEach((b,j)=>j===current?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  if(focus){slides[current].querySelector('h1,h2').focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});}
 }
 prev.addEventListener('click',()=>go(current-1,true));next.addEventListener('click',()=>go(current+1,true));
 document.addEventListener('keydown',e=>{if(dialog.open||document.getElementById('printBookDialog')?.open||e.defaultPrevented)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1),true);}});
 const stage=document.getElementById('creativeSlides');
 stage.addEventListener('touchstart',e=>{if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null;},{passive:true});
 stage.addEventListener('touchend',e=>{if(!touch)return;let dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;touch=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?1:-1),true);},{passive:true});
 document.querySelectorAll('[data-zoom]').forEach(b=>b.addEventListener('click',()=>{opener=b;image.src=b.dataset.zoom;image.alt=b.dataset.alt;dialog.dataset.rotate=b.dataset.rotate||'false';dialog.showModal();dialog.querySelector('[data-close-zoom]').focus();}));
 dialog.querySelector('[data-close-zoom]').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{image.removeAttribute('src');opener?.focus();});
 go(0);
})();
