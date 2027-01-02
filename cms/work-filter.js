(() => {
 'use strict';
 const topics=['platform-architecture','integrated-systems','web-design','motion-interaction','brand-design-system'];
 const defaults={
  'parlor-case-study':['platform-architecture','web-design','brand-design-system'],
  'gb-system-case-study':['integrated-systems','web-design','brand-design-system'],
  'foreign-regime-changes':['web-design'],
  'immigration-laws-by-state':['web-design'],
  'twitch-case-study':['web-design'],
  'community-archaeology':['web-design'],
  'non-da-sola':['platform-architecture','web-design']
 };
 function categories(project){
  const explicit=(project.categories||[]).filter(c=>topics.includes(c));
  if(explicit.length)return [...new Set(explicit)];
  if(defaults[project.id])return defaults[project.id].slice();
  const legacy=project.categories||[],tags=(project.tags||[]).map(t=>t.toLowerCase());
  const mapped=[];
  if(legacy.includes('platform')||tags.includes('platform architecture'))mapped.push('platform-architecture');
  if(tags.includes('integrated systems'))mapped.push('integrated-systems');
  if(legacy.some(c=>['data-viz','editorial','civic','science'].includes(c))||tags.includes('web design'))mapped.push('web-design');
  if(tags.some(t=>['brand identity','design system','brand & design system'].includes(t)))mapped.push('brand-design-system');
  return mapped;
 }
 window.PortfolioWorkFilter={categories};
 const select=document.getElementById('workFilter');
 if(!select)return;
 // Native select remains the value source for the CMS and no-JS fallback.
 const root=document.createElement('div');root.className='work-filter-dropdown';
 const trigger=document.createElement('button');trigger.type='button';trigger.className='work-filter-trigger';trigger.id='workFilterTrigger';
 trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','workFilterOptions');trigger.setAttribute('aria-labelledby','workFilterLabel workFilterValue');
 trigger.innerHTML='<span id="workFilterValue"></span><svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8"><path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
 const value=trigger.querySelector('span');
 const menu=document.createElement('ul');menu.className='work-filter-options';menu.id='workFilterOptions';menu.hidden=true;menu.setAttribute('role','listbox');menu.setAttribute('aria-labelledby','workFilterLabel');
 const items=Array.from(select.options).map(option=>{
  const item=document.createElement('li');item.className='work-filter-option';item.setAttribute('role','option');item.dataset.value=option.value;item.tabIndex=-1;
  const label=document.createElement('span');label.textContent=option.textContent;
  const check=document.createElement('span');check.className='work-filter-option-check';check.setAttribute('aria-hidden','true');check.textContent='✓';item.append(label,check);
  item.addEventListener('click',()=>choose(item));menu.append(item);return item;
 });
 function sync(){value.textContent=select.selectedOptions[0]?.textContent||'All Work';items.forEach(item=>item.setAttribute('aria-selected',String(item.dataset.value===select.value)));}
 function close(focus=false){menu.hidden=true;trigger.setAttribute('aria-expanded','false');if(focus)trigger.focus();}
 function focusAt(index){items[(index+items.length)%items.length]?.focus();}
 function open(index){menu.hidden=false;trigger.setAttribute('aria-expanded','true');focusAt(index??Math.max(0,items.findIndex(i=>i.dataset.value===select.value)));}
 function choose(item){select.value=item.dataset.value;select.dispatchEvent(new Event('change',{bubbles:true}));close(true);}
 trigger.addEventListener('click',()=>menu.hidden?open():close());
 trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(e.key==='ArrowUp'?items.length-1:undefined);}else if(e.key==='Escape')close(true);});
 menu.addEventListener('keydown',e=>{
  const i=items.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();focusAt(i+(e.key==='ArrowDown'?1:-1));}
  else if(e.key==='Home'||e.key==='End'){e.preventDefault();focusAt(e.key==='Home'?0:items.length-1);}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(i>=0)choose(items[i]);}
  else if(e.key==='Escape'){e.preventDefault();close(true);}
  else if(e.key==='Tab'){close();}
  else if(e.key.length===1){const next=items.findIndex((item,k)=>k!==i&&item.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));if(next>=0)focusAt(next);}
 });
 document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close();});
 root.addEventListener('focusout',e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close();});
 select.addEventListener('change',()=>{
  sync();
  // Before the CMS has finished rendering, filter the static cards. After that
  // its own listener manages only visible CMS records and their separators.
  if(document.documentElement.dataset.cmsWorkReady==='true')return;
  let n=0;
  document.querySelectorAll('.work-card').forEach(card=>{
   const match=select.value==='all'||(card.dataset.category||'').split(' ').includes(select.value);
   card.hidden=!match;
   const sep=card.previousElementSibling;
   if(sep?.dataset.separator){sep.hidden=!match;if(match)sep.querySelector('span').textContent=String(++n).padStart(2,'0');}
   if(match)card.classList.add('visible');
  });
 });
 root.append(trigger,menu);select.after(root);select.hidden=true;document.getElementById('workFilterLabel').htmlFor=trigger.id;sync();
})();
