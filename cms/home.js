(async()=>{
 const C=PortfolioCMS;
 const cards=[...document.querySelectorAll('.work-card')],separators=cards.map(c=>c.previousElementSibling),directions=cards.map(c=>getComputedStyle(c).direction);
 const baseline=await C.seed().catch(()=>null);if(!baseline)return;
 let data;try{data=await C.get()}catch{for(let i=0;i<cards.length;i++){cards[i].hidden=true;if(separators[i])separators[i].hidden=true}document.getElementById('work').insertAdjacentHTML('afterend','<p style="padding:24px">Projects temporarily unavailable. Please refresh.</p>');return}
 const {projects,media}=data;
 const styles=document.createElement('style');styles.textContent='[hidden]{display:none!important}.cms-cover{width:100%;height:100%;object-fit:contain;position:absolute;inset:0;background:#0c0c0c}.cms-cover video,.cms-cover iframe,.cms-cover img{width:100%;height:100%;object-fit:contain;border:0;position:static}.cms-cover video{object-fit:cover}.cms-new-card{min-height:420px}.project.cms-text-only{grid-template-columns:1fr;min-height:0}';document.head.append(styles);
 const live=new Map();const work=document.getElementById('work');
 const marker=document.createComment('CMS projects');work.after(marker);
 function replaceText(el,text){if(el&&el.textContent.trim()!==text)el.textContent=text;}
 const previewOverlays={parlorModal:'parlorOverlay',flipbookModal:'parlorMagOverlay',regimeModal:'regimeOverlay',immigModal:'immigOverlay',twitchModal:'twitchOverlay'};
 function disablePreview(overlay){if(!overlay)return;overlay.hidden=true;const host=overlay.parentElement.closest('[ontouchend]');if(host)for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])host.removeAttribute(attr);}
 function removeCoverMedia(el){el.hidden=true;if(el.tagName==='IFRAME'){el.setAttribute('data-src','about:blank');el.src='about:blank'}else{el.removeAttribute('data-src');el.removeAttribute('src');}if(el.tagName==='SOURCE'){const video=el.parentElement;video.hidden=true;video.load();}}
 function renderCard(p,base,card){
  if(!card){card=C.node('a','project work-card cms-new-card visible in-view');card.href=C.projectLink(p);const v=C.node('div','project-visual');const inf=C.node('div','project-info');inf.append(C.node('div','project-tags'),C.node('h3','project-title'),C.node('p','project-desc'));const ft=C.node('div','project-footer');ft.append(C.node('div','project-tech'),C.node('div','project-cta','Read More ↗'));inf.append(ft);card.append(v,inf)}
  card.classList.toggle('wide',p.layout==='wide');card.dataset.category=p.categories.join(' ');
  const visual=card.querySelector('.project-visual');
  if(base){C.applyFields(visual,base.cardFields,p.cardFields,media,removeCoverMedia);
   if(p.id==='parlor-case-study'){const panels=[visual.children[0],visual.children[2]];for(const panel of panels)if(panel.querySelector('img')?.hidden)panel.hidden=true;if(panels.some(panel=>panel.hidden)){visual.children[1].hidden=true;visual.style.gridTemplateColumns='1fr';}}
   if(p.slides.length&&!base.slides.length){card.tabIndex=0;card.setAttribute('role','link');card.onclick=()=>location.href=C.projectLink(p);card.onkeydown=e=>{if(e.key==='Enter')location.href=C.projectLink(p)};replaceText(card.querySelector('.project-cta'),'Read More ↗')}}
  if(p.cover.type!=='none'){const v=card.querySelector('.project-visual');const cover=C.mediaElement(p.cover.type,p.cover.url,media);if(cover){for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])v.removeAttribute(attr);const wrapper=C.node('div','cms-cover');wrapper.append(cover);v.replaceChildren(wrapper)}}
  if(![...visual.querySelectorAll('img, iframe, video')].some(el=>!el.hidden)){visual.hidden=true;card.classList.add('cms-text-only');}
  replaceText(card.querySelector('.project-title'),p.title);replaceText(card.querySelector('.project-desc'),p.description);
  const tech=card.querySelector('.project-tech');if(!base||p.tech!==base.tech){tech.textContent=p.tech;tech.style.whiteSpace='pre-line'}
  const tags=card.querySelector('.project-tags');if(!base||JSON.stringify(p.tags)!==JSON.stringify(base.tags)){tags.replaceChildren(...p.tags.map((x,i)=>C.node('span','project-tag'+(i<2?' active':''),x)))}
  return card;
 }
 const fragments=[];
 for(const p of projects){
  const idx=baseline.findIndex(b=>b.id===p.id);const base=baseline[idx];const sep=idx>=0?separators[idx]:separators[0].cloneNode(true);
  const card=renderCard(p,base,idx>=0?cards[idx]:null);if(idx>=0)card.style.direction=directions[idx];
  for(const f of p.modalFields||[]){const b=base?.modalFields?.find(x=>x.id===f.id);if(!b||b.value===f.value)continue;const frame=document.getElementById(b.modalId)?.querySelector('iframe');const src=C.url(f.value,media);if(f.value===''){disablePreview(document.getElementById(previewOverlays[b.modalId]));if(frame){frame.removeAttribute('src');frame.closest('[id$="Modal"]')?.setAttribute('hidden','');}continue;}if(!frame||!src)continue;if(frame.getAttribute('src'))frame.src=src;new MutationObserver(()=>{if(frame.getAttribute('src')&&frame.getAttribute('src')!==src)frame.src=src}).observe(frame,{attributes:true,attributeFilter:['src']});}
  live.set(p.id,{card,sep});fragments.push(sep,card);
 }
 for(let i=0;i<cards.length;i++)if(!live.has(baseline[i].id)){cards[i].hidden=true;separators[i].hidden=true;}
 for(const el of fragments){marker.parentNode.insertBefore(el,marker);el.hidden=false}
 const filter=document.getElementById('workFilter');
 const renumber=()=>{let n=0;for(const {card,sep} of live.values()){const match=filter.value==='all'||card.dataset.category.split(' ').includes(filter.value);card.hidden=!match;sep.hidden=!match;if(match){sep.querySelector('span').textContent=String(++n).padStart(2,'0');card.classList.add('visible')}}};
 filter.addEventListener('change',renumber);renumber();
})().catch(console.error);
