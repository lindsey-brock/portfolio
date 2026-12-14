(async()=>{
 const C=PortfolioCMS;
 const cards=[...document.querySelectorAll('.work-card')],separators=cards.map(c=>c.previousElementSibling),directions=cards.map(c=>getComputedStyle(c).direction);
 const separatorTemplate=separators[0]?.cloneNode(true);
 const status=document.getElementById('cms-work-status');
 const unavailable=()=>{if(status)status.textContent='Projects temporarily unavailable. Please refresh.';for(let i=0;i<cards.length;i++){cards[i].hidden=true;if(separators[i])separators[i].hidden=true}};
 const baseline=await C.seed().catch(()=>null);if(!baseline){unavailable();return;}
 let data;try{data=await C.get()}catch{unavailable();return}
 const {media}=data;const projects=[...data.projects.filter(p=>p.id!==PortfolioGBGate.id),PortfolioGBGate.card];
 const styles=document.createElement('style');styles.textContent='[hidden]{display:none!important}.cms-cover{width:100%;height:100%;object-fit:contain;position:absolute;inset:0;background:#0c0c0c}.cms-cover video,.cms-cover iframe,.cms-cover img{width:100%;height:100%;object-fit:contain;border:0;position:static}.cms-cover video{object-fit:cover}.cms-new-card{min-height:420px}.project.cms-text-only{grid-template-columns:1fr;min-height:0}';styles.textContent+=`
.project .project-visual.cms-media-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:center;align-items:start;gap:16px;padding:24px;min-width:0;min-height:0;height:auto;background:#0c0c0c}
.project .project-visual.cms-media-grid.cms-single,.project .project-visual.cms-media-grid.cms-stack{grid-template-columns:minmax(0,1fr)}
.project .project-visual.cms-media-grid>.cms-media-item{margin:0;min-width:0;display:flex;flex-direction:column;gap:10px;align-self:center;width:100%}
[data-separator].cms-wide-heading{padding:28px clamp(20px,3.5vw,48px)!important;gap:clamp(14px,2vw,28px)!important;align-items:flex-start!important;direction:ltr}
.cms-wide-heading .cms-project-number{margin-top:4px;flex:none}
.cms-wide-heading .cms-project-heading{min-width:0;flex:0 1 auto;display:flex;flex-direction:column;gap:12px}
.cms-wide-heading .project-title{margin:0;font-size:clamp(34px,4.8vw,72px);line-height:1.04;overflow-wrap:anywhere}
.cms-wide-heading .project-tags{margin:0;flex-wrap:wrap}
.cms-wide-heading .cms-project-heading a{color:inherit;text-decoration:none}
.cms-wide-heading .cms-project-heading a:focus-visible{outline:2px solid #e8c547;outline-offset:4px}
.cms-wide-heading .cms-heading-rule{align-self:center;min-width:24px}
.project.wide.cms-wide-layout .project-info{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;text-align:left;direction:ltr;gap:24px;padding:clamp(28px,4vw,56px) clamp(24px,4vw,56px)}
.project.wide.cms-wide-layout .cms-wide-details{display:flex;flex-direction:column;gap:20px;min-width:0;justify-content:center}
.project.wide.cms-wide-layout .project-desc{width:100%;max-width:900px;flex:none;margin:0;text-align:left}
.project.wide.cms-wide-layout .project-tech{text-align:left;line-height:1.8}
.project.wide.cms-wide-layout .cms-wide-action{display:flex;justify-content:flex-start;align-items:center;min-width:0}
.project.wide.cms-wide-layout .project-cta{align-self:center!important;width:min(100%,360px);justify-content:center;padding:16px 20px;font-size:11px}
@media(max-width:768px){[data-separator].cms-wide-heading{padding:24px 20px!important;gap:14px!important}.cms-wide-heading .cms-project-number{font-size:32px!important}.cms-wide-heading .cms-heading-rule{display:none}.cms-wide-heading .project-title{font-size:clamp(32px,7vw,48px)}.project.wide.cms-wide-layout .project-info{grid-template-columns:minmax(0,1fr);gap:20px!important}.project.wide.cms-wide-layout .cms-wide-details{gap:14px}.project.wide.cms-wide-layout .cms-wide-action{justify-content:flex-start}.project.wide.cms-wide-layout .project-cta{width:100%}}
.cms-media-frame{position:relative;width:100%;min-width:0;background:#101010;overflow:hidden;display:flex;align-items:center;justify-content:center}
.cms-media-frame>.cms-media{display:block;position:static;width:100%;height:100%;max-height:560px;border:0}
.cms-media-frame.cms-natural>img{height:auto;max-height:560px;object-fit:contain}
 .project.wide .cms-gb-previews{min-height:0;padding:clamp(22px,4vw,56px);gap:28px;background:#0c0c0c}
.cms-gb-preview{display:grid!important;gap:12px!important}
.cms-gb-screen{aspect-ratio:16/10;min-width:0;position:relative;display:flex;align-items:center;justify-content:center;isolation:isolate;background:radial-gradient(ellipse at center,#251641 0%,#141118 55%,#101010 85%);overflow:hidden;border:1px solid #3a343f;border-radius:7px;padding:7%}
.cms-gb-screen .cms-gb-desktop{width:100%;min-width:0;padding:1.4% 1.4% 2.3%;border:1px solid #4c4b50;border-radius:7px;background:linear-gradient(145deg,#343238,#171619);box-shadow:0 16px 30px #0009;position:relative}
.cms-gb-screen .cms-gb-desktop img,.cms-gb-screen .cms-gb-phone img{display:block;position:static;width:100%;height:auto;max-height:none;object-fit:contain;border-radius:3px}
.cms-gb-screen .cms-gb-desktop img{aspect-ratio:16/10}
.cms-gb-screen .cms-gb-laptop-base{position:absolute;bottom:-4.3%;left:-5%;width:110%;height:4.4%;border-radius:0 0 35% 35%;background:linear-gradient(#777,#25242a);box-shadow:0 5px 8px #0008;clip-path:polygon(0 0,100% 0,96% 100%,4% 100%)}
.cms-gb-screen.cms-gb-dual{justify-content:flex-start;padding-left:6%;padding-right:15%}
.cms-gb-dual .cms-gb-desktop{width:90%;flex:none}
.cms-gb-screen .cms-gb-phone{width:23%;position:absolute;right:6%;bottom:8%;padding:1%;background:#171619;border:1px solid #64616b;border-radius:clamp(7px,1vw,15px);box-shadow:-5px 8px 20px #000c;overflow:hidden}
.cms-gb-screen .cms-gb-phone img{aspect-ratio:390/844;border-radius:clamp(4px,.7vw,10px)}
.cms-gb-launch{cursor:pointer;position:relative;border:1px solid #e8c547;background:transparent;color:#e8c547;padding:10px 16px;justify-self:center;font:500 11px/1.4 'DM Sans',sans-serif;text-transform:uppercase;letter-spacing:.1em}.cms-gb-launch:hover{background:#e8c547;color:#111}.cms-gb-launch:focus-visible,.cms-gb-screen[role=button]:focus-visible{outline:2px solid #e8c547;outline-offset:4px}.cms-gb-screen[role=button]{cursor:pointer}.cms-gb-screen[role=button]:hover{border-color:#e8c547}.cms-gb-preview-pending{font:500 12px/1.5 'DM Sans',sans-serif;color:#9d9182;letter-spacing:.1em;text-transform:uppercase}
.cms-media-item figcaption{font:500 10px/1.5 'DM Sans',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(245,240,232,.65);text-align:center;overflow-wrap:anywhere}
.cms-expand-media{font:500 11px 'DM Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;border:1px solid #e8c547;color:#e8c547;background:transparent;padding:10px;cursor:pointer;align-self:center}
.cms-preview-dialog{position:fixed;inset:0;width:min(95vw,1400px);height:90vh;max-width:none;max-height:none;padding:12px;background:#101010;color:#f5f0e8;border:1px solid #e8c547}
.cms-preview-dialog[open]{display:grid;grid-template-rows:auto 1fr;gap:10px}.cms-preview-dialog::backdrop{background:#000c}.cms-preview-dialog iframe{width:100%;height:100%;border:0;background:#fff}.cms-preview-dialog button{justify-self:end;cursor:pointer;padding:8px 16px;color:#e8c547;background:#101010;border:1px solid #e8c547}
@media(max-width:768px){.project .project-visual.cms-media-grid{grid-template-columns:minmax(0,1fr)!important;padding:16px!important;min-height:0!important}.project.wide .project-visual.cms-media-grid>.cms-media-item{padding:0!important;height:auto!important;width:100%!important}}
`;document.head.append(styles);
 const live=new Map();const work=document.getElementById('work');
 const marker=document.createComment('CMS projects');work.after(marker);
 function replaceText(el,text){if(el&&el.textContent.trim()!==text)el.textContent=text;}
 const previewOverlays={parlorModal:'parlorOverlay',flipbookModal:'parlorMagOverlay',regimeModal:'regimeOverlay',immigModal:'immigOverlay',twitchModal:'twitchOverlay'};
 function disablePreview(overlay){if(!overlay)return;overlay.hidden=true;const host=overlay.parentElement.closest('[ontouchend]');if(host)for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])host.removeAttribute(attr);}
 function removeCoverMedia(el){el.hidden=true;if(el.tagName==='IFRAME'){el.setAttribute('data-src','about:blank');el.src='about:blank'}else{el.removeAttribute('data-src');el.removeAttribute('src');}if(el.tagName==='SOURCE'){const video=el.parentElement;video.hidden=true;video.load();}}
 function showPreview(src,label){
  const dialog=C.node('dialog','cms-preview-dialog'),close=C.node('button','','Close ×'),frame=C.node('iframe');
  close.type='button';frame.title=label||'Expanded project preview';frame.src=src;frame.allowFullscreen=true;frame.referrerPolicy='no-referrer';dialog.setAttribute('aria-label',frame.title);
  close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>dialog.remove());dialog.append(close,frame);document.body.append(dialog);dialog.showModal();close.focus();
 }
 function renderCoverItems(p,visual){
  for(const attr of ['style','onmouseenter','onmouseleave','ontouchstart','ontouchend'])visual.removeAttribute(attr);
  visual.replaceChildren();visual.classList.add('cms-media-grid');visual.classList.toggle('cms-stack',p.coverArrangement==='stack');
  let count=0;
  for(const item of p.coverItems){
   const mockup=C.isMockup(item.type),el=mockup?C.deviceMockup(item.type,item.value,media,item.label,item.previewUrl):C.mediaElement(item.type,item.value,media,item.label);if(!el)continue;count++;
   const figure=C.node('figure','cms-media-item'),frame=C.node('div','cms-media-frame');
   const ratio=({'wide':'16 / 9','square':'1 / 1','portrait':'3 / 4'})[item.ratio];
   if(mockup){figure.append(el)}else{if(item.type==='image'&&item.ratio==='auto'&&item.fit==='contain')frame.classList.add('cms-natural');else frame.style.aspectRatio=ratio||'16 / 10';el.style.objectFit=item.fit;frame.append(el);figure.append(frame);}
   if(item.label)figure.append(C.node('figcaption','',item.label));
   const src=C.url(item.previewUrl,media);if(src&&!mockup){const open=C.node('button','cms-expand-media','Expand preview ↗');open.type='button';open.setAttribute('aria-label','Expand '+(item.label||'media')+' preview');open.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showPreview(src,item.label)});figure.append(open);}
   visual.append(figure);
  }
  visual.classList.toggle('cms-single',count<=1);
 }
 function layoutWideCard(card,sep,p){
  const info=card.querySelector('.project-info'),title=info?.querySelector('.project-title'),tags=info?.querySelector('.project-tags'),desc=info?.querySelector('.project-desc'),footer=info?.querySelector('.project-footer'),tech=footer?.querySelector('.project-tech'),cta=footer?.querySelector('.project-cta');
  if(!info||!title||!tags||!desc||!footer||!tech||!cta||!sep)return;
  const heading=C.node('div','cms-project-heading'),number=sep.firstElementChild,rule=sep.lastElementChild;
  if(number)number.classList.add('cms-project-number');if(rule)rule.classList.add('cms-heading-rule');
  // Keep the title navigable even though it is now outside the main card link.
  const href=card.tagName==='A'?card.href:(p.slides.length||p.id==='gb-system-case-study')?C.projectLink(p):'';
  if(href){const link=C.node('a','',title.textContent);link.href=href;title.replaceChildren(link);card.setAttribute('aria-label',p.title);}
  heading.append(title,tags);sep.insertBefore(heading,rule);sep.classList.add('cms-wide-heading');
  const details=C.node('div','cms-wide-details'),action=C.node('div','cms-wide-action');details.append(desc,tech);action.append(cta);info.replaceChildren(details,action);card.classList.add('cms-wide-layout');
 }
 function renderGBPreviews(p,visual){
  visual.replaceChildren();visual.classList.add('cms-gb-previews','cms-media-grid');
  for(const item of p.gbPreviews){
   const figure=C.node('figure','cms-media-item cms-gb-preview');
   const frame=C.node('div','cms-gb-screen'+(item.mobile?' cms-gb-dual':''));
   const image=item.value?C.mediaElement('image',item.value,media,item.label+' — desktop'):null;
   if(image){const device=C.node('div','cms-gb-desktop');device.append(image,C.node('div','cms-gb-laptop-base'));frame.append(device);}
   else frame.append(C.node('span','cms-gb-preview-pending','Preview unavailable'));
   if(item.mobile){const phoneImage=C.mediaElement('image',item.mobile,media,'Corporate website — mobile');if(phoneImage){const phone=C.node('div','cms-gb-phone');phone.append(phoneImage);frame.append(phone);}}
   figure.append(frame,C.node('figcaption','',item.label));
   const launch=C.node('button','cms-gb-launch','Open interactive preview ↗');launch.type='button';launch.setAttribute('aria-label','Open '+item.label+' interactive preview');
   launch.addEventListener('click',()=>PortfolioGBGate.openPreview(item.preview,item.label,launch));
   // The entire visual is also a pointer target; the separate button provides keyboard access.
   frame.addEventListener('click',()=>PortfolioGBGate.openPreview(item.preview,item.label,launch));
   figure.append(launch);visual.append(figure);
  }
 }
 function renderCard(p,base,card){
  if(!card){const gb=p.id===PortfolioGBGate.id;card=C.node(gb?'article':'a','project work-card cms-new-card visible in-view');if(!gb)card.href=C.projectLink(p);const v=C.node('div','project-visual');const inf=C.node('div','project-info');inf.append(C.node('div','project-tags'),C.node('h3','project-title'),C.node('p','project-desc'));const ft=C.node('div','project-footer');const cta=C.node(gb?'a':'div','project-cta','Read More ↗');if(gb)cta.href=C.projectLink(p);ft.append(C.node('div','project-tech'),cta);inf.append(ft);card.append(v,inf)}
  card.classList.toggle('wide',p.layout==='wide');card.dataset.category=PortfolioWorkFilter.categories(p).join(' ');
  const visual=card.querySelector('.project-visual');
  if(base){if(!Array.isArray(p.coverItems)){C.applyFields(visual,base.cardFields,p.cardFields,media,removeCoverMedia);
   }
   if(p.slides.length&&!base.slides.length){card.tabIndex=0;card.setAttribute('role','link');card.onclick=()=>location.href=C.projectLink(p);card.onkeydown=e=>{if(e.key==='Enter'&&e.target===card)location.href=C.projectLink(p)};replaceText(card.querySelector('.project-cta'),'Read More ↗')}}
  if(p.id===PortfolioGBGate.id&&Array.isArray(p.gbPreviews))renderGBPreviews(p,visual);
  else if(Array.isArray(p.coverItems))renderCoverItems(p,visual);
  else if(p.cover.type!=='none'){const v=card.querySelector('.project-visual');const cover=C.mediaElement(p.cover.type,p.cover.url,media);if(cover){for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])v.removeAttribute(attr);const wrapper=C.node('div','cms-cover');wrapper.append(cover);v.replaceChildren(wrapper)}}
  if(p.id!==PortfolioGBGate.id&&![...visual.querySelectorAll('img, iframe, video')].some(el=>!el.hidden)){visual.hidden=true;card.classList.add('cms-text-only');}
  if(p.id===PortfolioGBGate.id)replaceText(card.querySelector('.project-cta'),'Read More ↗');
  replaceText(card.querySelector('.project-title'),p.title);replaceText(card.querySelector('.project-desc'),p.description);
  const tech=card.querySelector('.project-tech');if(!base||p.tech!==base.tech){tech.textContent=p.tech;tech.style.whiteSpace='pre-line'}
  const tags=card.querySelector('.project-tags');if(!base||JSON.stringify(p.tags)!==JSON.stringify(base.tags)){tags.replaceChildren(...p.tags.map((x,i)=>C.node('span','project-tag'+(i<2?' active':''),x)))}
  return card;
 }
 const fragments=[];
 for(const p of projects){
  const idx=baseline.findIndex(b=>b.id===p.id);const base=baseline[idx];const sep=idx>=0?separators[idx]:separatorTemplate.cloneNode(true);
  const cmsOnly=p.id==='parlor-case-study';
  const model=cmsOnly&&!Array.isArray(p.coverItems)?{...p,coverItems:C.coverItems(p)}:p;
  const card=renderCard(model,cmsOnly?null:base,cmsOnly?null:idx>=0?cards[idx]:null);if(idx>=0)card.style.direction=directions[idx];if(p.layout==='wide')layoutWideCard(card,sep,p);
  if(cmsOnly&&idx>=0)cards[idx].remove();
  if(cmsOnly||Array.isArray(p.coverItems)){for(const b of base?.modalFields||[]){const modal=document.getElementById(b.modalId);if(modal){modal.hidden=true;const frame=modal.querySelector('iframe');if(frame)frame.src='about:blank';}}}
  else for(const f of p.modalFields||[]){const b=base?.modalFields?.find(x=>x.id===f.id);if(!b||b.value===f.value)continue;const frame=document.getElementById(b.modalId)?.querySelector('iframe');const src=C.url(f.value,media);if(f.value===''){disablePreview(document.getElementById(previewOverlays[b.modalId]));if(frame){frame.removeAttribute('src');frame.closest('[id$="Modal"]')?.setAttribute('hidden','');}continue;}if(!frame||!src)continue;if(frame.getAttribute('src'))frame.src=src;new MutationObserver(()=>{if(frame.getAttribute('src')&&frame.getAttribute('src')!==src)frame.src=src}).observe(frame,{attributes:true,attributeFilter:['src']});}
  live.set(p.id,{card,sep});fragments.push(sep,card);
 }
 for(let i=0;i<cards.length;i++)if(!live.has(baseline[i].id)){cards[i].hidden=true;separators[i].hidden=true;}
 for(const el of fragments){marker.parentNode.insertBefore(el,marker);el.hidden=false}
 const filter=document.getElementById('workFilter');
 const renumber=()=>{let n=0;for(const {card,sep} of live.values()){const match=filter.value==='all'||card.dataset.category.split(' ').includes(filter.value);card.hidden=!match;sep.hidden=!match;if(match){sep.querySelector('span').textContent=String(++n).padStart(2,'0');card.classList.add('visible')}}};
 document.documentElement.dataset.cmsWorkReady='true';filter.addEventListener('change',renumber);renumber();if(status)status.hidden=true;
})().catch(error=>{console.error(error);const status=document.getElementById('cms-work-status');if(status){status.hidden=false;status.textContent='Projects temporarily unavailable. Please refresh.'}});

