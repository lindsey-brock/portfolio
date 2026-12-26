(async()=>{
 const C=PortfolioCMS;const route=location.pathname.split('/').filter(Boolean)[0];const id=route==='project'?new URLSearchParams(location.search).get('id'):route;
 function returnToProducts(){const link=document.querySelector('.next-project-footer');link.href='/digital-products/';link.querySelector('.next-footer-title').textContent='Back to Digital Products';const label=link.querySelector('.next-footer-label');if(label)label.textContent='Portfolio';}
 const parlorLoad=id==='parlor-case-study'?window.parlorCaseLoad:null;
 if(parlorLoad?.expired)return;
 const track=document.getElementById('track');const original=[...track.querySelectorAll('.slide')];
 function refreshError(message){
  if(parlorLoad?.expired)return;
  parlorLoad?.finish();
  const staticStudy=track.querySelector('[data-static-case-study]');
  const box=C.node('div','cms-load-error');box.setAttribute('role','status');
  box.append(C.node('p','',staticStudy?'Live updates are temporarily unavailable. You can still read the published case study below.':message));
  const retry=C.node('button','cms-retry','Retry');retry.type='button';retry.addEventListener('click',()=>{retry.disabled=true;box.setAttribute('aria-busy','true');const pulse=C.node('div','cms-skeleton-bar cms-skeleton-line');pulse.setAttribute('aria-hidden','true');box.append(pulse);location.reload()});box.append(retry);
  if(staticStudy){staticStudy.querySelector('.cms-choice-grid').before(box);return}
  const fallback=C.node('div','slide cms-case-loading');const back=C.node('a','back-link','← Back to Digital Products');back.href='/digital-products/';fallback.append(back,box);
  track.replaceChildren(fallback);window.cmsRefreshSlides();returnToProducts();
 }
 const queryChapter=new URLSearchParams(location.search).get('chapter');
 const publicConnect=id==='gb-system-case-study'&&['connect','client','installer'].includes(queryChapter);
 let data;try{
  if(id===window.PortfolioGBGate?.id){
   document.title='GB System — Case study';
   try{data=await PortfolioGBGate.load(publicConnect)}catch(error){if(error.status!==401)throw error;if(!await PortfolioGBGate.prompt()){location.assign('/digital-products/');return;}data=await PortfolioGBGate.load()}
  }else{
   parlorLoad?.beginRequest();
   data=await C.get();
  }
 }catch(error){refreshError(id===window.PortfolioGBGate?.id?error.message:'Project temporarily unavailable.');return}
 if(parlorLoad?.expired)return;
 const p=data.projects.find(x=>x.id===id);if(!p){track.querySelector('[data-static-case-study]')?.remove();refreshError('This project is not available.');return}
 // Legacy slides store their copy as editable fields. Render them only after
 // the public API has included this project, without a static slide template.
 if(id==='twitch-case-study'){
  document.title=p.title+' — Case Study — Lindsey Brock Morales';
  for(const slide of p.slides){
   if(!slide.fields?.length||slide.layout)continue;
   const content=[];
   for(const field of slide.fields){
    const value=field.value?.trim();
    if(!value)continue;
    if(field.label==='slide label'){slide.label=value;continue}
    if(field.label.startsWith('case tag'))continue;
    if(field.tag==='h1'||field.tag==='h2'){
     // Old exports omitted whitespace at line breaks.
     slide.title=value.replace(/([a-zA-Z])([.])(?=[A-Z])/g,'$1$2 ').replace(/(STREAMING|HARD|TWITCH'S|ANIMATION)(?=[A-Z])/g,'$1 ');
     continue;
    }
    if(field.kind==='media'){content.push({type:field.tag==='iframe'?'embed':'image',value});continue}
    if(['case meta value','stat label'].includes(field.label)&&content.at(-1)?.type==='text'){
     content.at(-1).value+=' · '+value;
    }else content.push({type:'text',value});
   }
   slide.blocks=[...content,...(slide.blocks||[])];
  }
 }
 const baseline=['parlor-case-study','twitch-case-study'].includes(id)?null:(await C.seed().catch(()=>[])).find(x=>x.id===id);
 const byId=new Map(p.slides.map(s=>[s.id,s]));
 const hasChapters=p.slides.some(s=>Array.isArray(s.choices)&&s.choices.length)&&p.slides.some(s=>s.chapter);
 let activeChapter='';
 const connectHub=p.id==='gb-system-case-study'?p.connectHub:null;
 const connectRoutes=connectHub?{
  connect:connectHub.hub,client:connectHub.client,installer:connectHub.installer,
  ...Object.fromEntries(p.slides.filter(slide=>slide.chapter && ![connectHub.hub,connectHub.client,connectHub.installer].some(id=>byId.get(id)?.chapter===slide.chapter)).map(slide=>[slide.chapter,slide.id]).reverse())
 }:null;
 const connectChapterKey=()=>Object.keys(connectRoutes||{}).find(key=>byId.get(connectRoutes[key])?.chapter===activeChapter);
 const withinConnect=()=>['client','installer'].includes(connectChapterKey());
 function goToParent(){
  if(publicConnect&&!withinConnect()){location.assign('/digital-products/');return;}
  renderDeck(withinConnect()?connectHub.hub:undefined);
 }

 const next=data.projects.slice(data.projects.indexOf(p)+1).find(x=>x.slides.length);
 const footer=document.querySelector('.next-project-footer');
 const footerTitle=footer.querySelector('.next-footer-title');
 const footerLabel=footer.querySelector('.next-footer-label');
 function updateFooter(){
  const continueAdmin=p.id==='parlor-case-study'&&activeChapter==='reader'&&byId.has('admin-overview');
  if(continueAdmin){
   const params=new URLSearchParams(location.search);params.set('chapter','admin');
   footer.href='?'+params.toString();footerTitle.textContent='Continue to the Administrative Product';if(footerLabel)footerLabel.textContent='Next case study';
   footer.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();renderDeck('admin-overview')};
  }else if(connectHub&&activeChapter&&(!publicConnect||withinConnect())){
   const url=new URL(location.href);
   if(withinConnect())url.searchParams.set('chapter','connect');else url.searchParams.delete('chapter');
   footer.href=url.href;
   footerTitle.textContent=withinConnect()?'Back to GB System Connect':'Back to GB System';
   if(footerLabel)footerLabel.textContent='Case study';
   footer.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();goToParent();};
  }else if(p.id==='spazi0-case-study'&&activeChapter){
   footer.href='/project/?id=spazi0-case-study';footerTitle.textContent='Back to Spazi:0 overview';if(footerLabel)footerLabel.textContent='Spazi:0';footer.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();renderDeck()};
  }else{
   footer.href=next?C.projectLink(next):'/digital-products/';footerTitle.textContent=next?next.title:'Back to Digital Products';if(footerLabel)footerLabel.textContent=next?'Next case study':'Portfolio';footer.onclick=null;
  }
 }
 function renderDeck(target,updateHistory=true,nrgSolution){
  const requested=byId.get(target);
  if(hasChapters)activeChapter=requested?.chapter||'';
  if(p.id==='spazi0-case-study'){const active=new URL(location.href);if(activeChapter)active.searchParams.set('chapter',activeChapter);else active.searchParams.delete('chapter');history.replaceState(null,'',active)}
  if(connectHub&&updateHistory){
   const url=new URL(location.href),key=connectChapterKey();
   if(key)url.searchParams.set('chapter',key);else url.searchParams.delete('chapter');
   if(url.href!==location.href)history.pushState(null,'',url);
  }
  const chapterSlides=p.id==='spazi0-case-study'&&activeChapter==='design'
   ?p.slides.filter(s=>s.id==='spazi-design-system')
   :hasChapters?p.slides.filter(s=>connectHub?(s.chapter||'')===activeChapter:!s.chapter||s.chapter===activeChapter):p.slides;
  const selected=withinConnect()?chapterSlides.map((slide,index)=>{
   const label=typeof slide.label==='string'?slide.label.trim().replace(/^\d+\s*·\s*/,''):'';
   return label?{...slide,label:String(index+1).padStart(2,'0')+' · '+label}:slide;
  }):chapterSlides;
  const navigation={open:renderDeck,back:goToParent,hasTarget:target=>byId.has(target),nrgSolution,
   backLabel:connectHub?(withinConnect()?'← GB System Connect':publicConnect?'← Back to Digital Products':'← GB System'):null};
  let deck=[];
  for(let i=0;i<selected.length;i++){const s=selected[i];const b=baseline?.slides.find(x=>x.legacyIndex===s.legacyIndex);
   if(p.id!=='parlor-case-study'&&b&&original[s.legacyIndex]&&!s.choices&&!s.layout){let el=original[s.legacyIndex];C.applyFields(el,b.fields,s.fields,data.media);if(s.blocks.length&&!el.querySelector('.cms-blocks')){const extra=C.node('div','cms-blocks');C.blocks(extra,s.blocks,data.media);el.append(extra)}deck.push(el)}
   else deck.push(C.slide(p,s,data.media,i,navigation));
  }
  if(!deck.length)deck.push(C.slide(p,{label:'Overview',title:p.title,blocks:[{type:'text',value:p.description}]},data.media,0));
  const idx=target?selected.findIndex(s=>s.id===target):0;
  track.replaceChildren(...deck);
  if(parlorLoad)window.cmsRefreshSlides(Math.max(0,idx));
  else{
   window.cmsRefreshSlides();
   if(idx>0&&typeof window.goTo==='function')window.goTo(idx);
  }
  updateFooter();
 }
 if(connectHub)window.addEventListener('popstate',()=>renderDeck(connectRoutes[new URLSearchParams(location.search).get('chapter')],false));
 const spaziTarget={research:'research-context',guest:'guest-overview',host:'host-overview',design:'spazi-design-system'}[queryChapter];renderDeck(connectHub?connectRoutes[queryChapter]:p.id==='spazi0-case-study'&&byId.has(spaziTarget)?spaziTarget:p.id==='parlor-case-study'&&['admin','reader'].includes(queryChapter)&&byId.has(queryChapter+'-overview')?queryChapter+'-overview':undefined,false);if(p.id!=='parlor-case-study')document.title=p.title+' — Lindsey Brock Morales';
 const style=document.createElement('style');style.textContent='.cms-blocks{display:grid;gap:24px;margin-top:24px}.cms-figure{margin:0;max-width:100%}.cms-media{display:block;max-width:100%;width:100%;max-height:60vh;object-fit:contain;border:0;position:static}.cms-figure iframe{height:55vh}.cms-figure figcaption{margin-top:12px}';style.textContent+=`
.gb-case-preview-link{margin:0 0 16px}
.cms-study-hub{margin:0 0 14px!important}
.gb-architecture{margin:0;display:grid;gap:12px;min-width:0;font:400 clamp(13px,1vw,15px)/1.45 'DM Sans',sans-serif;color:#c9c0b2}
.gb-architecture p{margin:0;overflow-wrap:anywhere}
.gb-architecture figcaption{margin-bottom:3px}
.gb-arch-entry,.gb-arch-engineering,.gb-arch-services,.gb-arch-sites{display:grid;min-width:0;gap:12px}
.gb-arch-entry{grid-template-columns:2fr 1fr}
.gb-arch-engineering{grid-template-columns:minmax(0,1fr) max-content minmax(0,1fr)}
.gb-arch-services,.gb-arch-sites{grid-template-columns:repeat(3,minmax(0,1fr));list-style:none;padding:0;margin:0}
.gb-arch-services{gap:26px}
.gb-arch-card{position:relative;min-width:0;display:grid;align-content:start;gap:4px;padding:12px 14px;border:1px solid #534932;border-radius:6px;background:#191816}
.gb-arch-title{color:#f5f0e8;font-size:clamp(15px,1.25vw,19px);line-height:1.25}
.gb-arch-meta,.gb-arch-path{color:#e8c547}
.gb-arch-export{align-self:center;text-align:center;color:#e8c547;font-size:.88em}
.gb-arch-export::after{content:'\\2192';display:block;font-size:18px;line-height:1}
.gb-arch-link{display:flex;align-items:center;justify-content:center;gap:8px;text-align:center;color:#e8c547}
.gb-arch-link::before{content:'\\2193';font-size:18px;line-height:1}
.gb-arch-region,.gb-arch-local,.gb-arch-offline{display:grid;gap:10px;border:1px solid #534932;border-radius:6px;padding:12px;background:#161512}
.gb-arch-region-header{display:flex;align-items:baseline;justify-content:space-between;gap:8px 16px;flex-wrap:wrap}
.gb-arch-heading{margin:0;font:700 .88em/1.35 'DM Sans',sans-serif;color:#e8c547;text-transform:uppercase;letter-spacing:.08em}
.gb-arch-services li:not(:last-child)::after{content:'\\2194';color:#e8c547;position:absolute;left:100%;width:26px;text-align:center;top:50%;transform:translateY(-50%)}
.gb-arch-messaging{border-style:dashed}
.gb-arch-local-header,.gb-arch-offline{display:grid;gap:5px}
.gb-arch-offline{background:#211c12}
.gb-arch-validation{font-size:.88em}
.gb-protocol-architecture{padding:clamp(12px,2vw,24px);border:1px solid #534932;border-radius:6px;background:#141312}
.gb-protocol-stack{display:grid;gap:20px;list-style:none;padding:0;margin:0 0 8px;text-align:center}
.gb-protocol-stack>li:first-child{background:#211c12}
.gb-protocol-stack>li::after{content:'';position:absolute;top:100%;left:50%;width:1px;height:20px;background:#e8c547;opacity:.65}
.gb-protocol-architecture .gb-arch-local>.gb-arch-heading{text-align:center}
@media(max-width:760px){
 .gb-arch-entry,.gb-arch-engineering,.gb-arch-services,.gb-arch-sites{grid-template-columns:minmax(0,1fr)}
 .gb-arch-engineering{gap:6px}
 .gb-arch-export::after{content:'\\2193'}
 .gb-arch-services{gap:20px}
 .gb-arch-services li:not(:last-child)::after{content:'\\2195';top:100%;left:0;width:100%;height:20px;line-height:20px;transform:none}
 .gb-arch-link{align-items:flex-start}
}
.gb-signal-table{width:100%;border:1px solid #534932;border-collapse:collapse;background:#171717;color:#f5f0e8;font:clamp(12px,1.15vw,16px)/1.5 'DM Sans',sans-serif;text-align:left}
.gb-signal-table caption{color:#e8c547;text-align:left;margin-bottom:12px}
.gb-signal-table th,.gb-signal-table td{border-bottom:1px solid #38342d;padding:clamp(8px,1.2vw,16px);vertical-align:top}
.gb-signal-table thead th{color:#e8c547;background:#201d17}
.gb-signal-table tbody th{font-weight:500}
.cms-study-heading{font-size:clamp(32px,4.8vw,64px)!important;line-height:1.02;margin-bottom:22px!important}
.cms-study-content{margin:8px 0 20px!important;gap:24px!important}
.cms-study-content .body-text{font-size:clamp(14px,1.2vw,18px);line-height:1.65;max-width:none;margin:0}
.cms-study-split{display:grid;grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr);align-items:start;gap:clamp(20px,4vw,52px)!important}
.cms-study-copy,.cms-study-visual{display:grid;gap:18px;min-width:0}
.cms-study-split .cms-study-visual .cms-media{max-height:none;width:100%;object-fit:contain;border:1px solid #38342d;border-radius:5px;background:#141414}
.cms-study-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.cms-study-grid>.body-text{grid-column:1/-1}
.cms-study-design-system{display:grid;gap:26px!important}.cms-study-design-system>.body-text{max-width:1050px!important;line-height:1.6}
.cms-specimen{--spec-base:#101010;--spec-card:#161616;--spec-raised:#191919;--spec-border:#ffffff1a;--spec-primary:#777;--spec-hover:#888;--spec-accent:#aaa;--spec-white:#fff;--spec-muted:#bbb;--spec-ok:#22c55e;--spec-warn:#f5a623;--spec-over:#f97316;--spec-danger:#ef4444;--spec-ok-text:#6ee79a;--spec-danger-text:#fca5a5;--spec-tint-violet:#7b35e038;--spec-tint-amber:#f5a62326;--spec-tint-ok:#22c55e26;--spec-tint-danger:#ef44442e;background:var(--spec-base);color:var(--spec-white);font:400 14px/1.5 system-ui,sans-serif;display:grid;gap:24px;border:1px solid #534932;border-radius:8px;padding:clamp(16px,2.3vw,32px);min-width:0}
.cms-spec-section{min-width:0;display:grid;gap:12px}.cms-spec-section+.cms-spec-section{padding-top:20px;border-top:1px solid var(--spec-border)}.cms-spec-heading{font:600 13px/1.4 'DM Sans',sans-serif!important;letter-spacing:.13em;text-transform:uppercase;color:#e8c547!important;margin:0!important}
.cms-spec-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px}.cms-spec-sample{display:flex;flex-direction:column;align-items:flex-start;gap:10px;min-width:0;background:var(--spec-card);border:1px solid var(--spec-border);padding:14px;border-radius:12px}.cms-spec-label{color:var(--spec-muted);font:600 11px/1.4 'DM Sans',sans-serif;letter-spacing:.08em;text-transform:uppercase}
.cms-spec-logos{grid-template-columns:repeat(4,minmax(0,1fr))}.cms-spec-logo-frame{width:100%;min-height:104px;display:flex;align-items:center;justify-content:center;gap:9px;padding:12px;background:var(--spec-base);border:1px solid var(--spec-border);border-radius:8px;overflow:hidden}.cms-spec-logo-frame img{width:100%;max-width:220px;height:65px;object-fit:contain;border:0!important;background:transparent!important}.cms-spec-logo-frame:has(.cms-spec-lockup) img{width:min(54%,130px)}.cms-spec-lockup{font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--spec-accent);border-left:1px solid var(--spec-border);padding-left:8px}.cms-spec-swatches{grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr))}.cms-spec-swatch{gap:5px;padding:9px}.cms-spec-patch{height:50px;width:100%;border:1px solid var(--spec-border);border-radius:5px}.cms-spec-code{font:11px/1.4 ui-monospace,monospace;color:var(--spec-muted);overflow-wrap:anywhere}.cms-spec-caption{font:400 12px/1.5 system-ui,sans-serif;color:var(--spec-muted)}
.cms-spec-typegrid{grid-template-columns:repeat(2,minmax(0,1fr))}.cms-spec-type-row{display:grid;gap:3px;width:100%;padding:8px 0;border-bottom:1px solid var(--spec-border)}.cms-spec-type-row:last-child{border:0}.cms-spec-space{display:grid;gap:8px;margin-bottom:8px;width:100%}.cms-spec-space-item{display:flex;align-items:center;gap:10px;height:14px}.cms-spec-space-item i{display:block;height:12px;border-radius:2px;background:var(--spec-accent)}.cms-spec-radius{display:flex;gap:12px;flex-wrap:wrap}.cms-spec-radius div{display:grid;gap:5px;justify-items:center}.cms-spec-radius i{display:block;width:36px;height:30px;background:var(--spec-raised);border:1px solid var(--spec-accent)}
.cms-spec-buttons{grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr))}.cms-spec-button{font:inherit;font-weight:600;font-size:12px;line-height:1.4;min-height:36px;padding:8px 14px;color:var(--spec-white);border:1px solid transparent;border-radius:8px;cursor:pointer;white-space:normal}.cms-spec-button-primary{background:var(--spec-primary)}.cms-spec-button-primary:hover,.cms-spec-button-hover{background:var(--spec-hover)}.cms-spec-button-outline{background:transparent;border-color:var(--spec-border)}.cms-spec-button-outline:hover{border-color:var(--spec-accent)}.cms-spec-button-ghost{background:transparent;border-color:var(--spec-border);color:var(--spec-muted);font-weight:400}.cms-spec-button-focus{background:var(--spec-primary);outline:2px solid var(--spec-accent);outline-offset:1px}.cms-spec-button-disabled{background:var(--spec-primary);opacity:.6;cursor:default}.cms-spec-toggle-row{display:flex;gap:10px;align-items:center}.cms-spec-toggle{position:relative;width:42px;height:24px;flex:none;border-radius:999px;background:#ffffff12;border:1px solid var(--spec-border);cursor:pointer}.cms-spec-toggle[aria-checked=true]{background:var(--spec-primary);border-color:var(--spec-hover)}.cms-spec-knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--spec-muted);transition:transform .2s,background .2s}.cms-spec-toggle[aria-checked=true] .cms-spec-knob{transform:translateX(18px);background:var(--spec-white)}
.cms-spec-cards{grid-template-columns:repeat(3,minmax(0,1fr))}.cms-spec-card{display:grid;gap:9px;background:var(--spec-card);border:1px solid var(--spec-border);padding:18px;border-radius:14px;min-height:150px;width:100%}.cms-spec-card-service{border-radius:16px}.cms-spec-card p{font-size:13px;font-weight:400;line-height:1.6;color:var(--spec-muted);margin:0}.cms-spec-card strong{line-height:1.35;overflow-wrap:anywhere}.cms-spec-value{font-size:30px;line-height:1.1!important;font-weight:600}.cms-spec-action{color:var(--spec-accent);font-weight:600;font-size:12px;margin-top:auto}
.cms-spec-feedback{grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))}.cms-spec-status{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;padding:4px 10px;border-radius:999px;white-space:normal;max-width:100%}.cms-spec-dot{width:8px;height:8px;border-radius:50%;flex:none;background:currentColor}.cms-spec-tone-ok{background:var(--spec-tint-ok);color:var(--spec-ok-text)}.cms-spec-tone-warn{background:var(--spec-tint-amber);color:var(--spec-warn)}.cms-spec-tone-over{background:var(--spec-tint-amber);color:var(--spec-over)}.cms-spec-tone-danger{background:var(--spec-tint-danger);color:var(--spec-danger-text)}.cms-spec-tone-muted{background:#ffffff12;color:var(--spec-muted)}.cms-spec-tone-accent{background:var(--spec-tint-violet);color:var(--spec-accent)}.cms-spec-state-message{font:400 13px/1.5 system-ui,sans-serif;color:var(--spec-muted);margin:0!important}.cms-spec-field{display:grid;gap:5px;color:var(--spec-muted);font-size:12px;width:100%}.cms-spec-input{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--spec-danger);background:#0005;color:var(--spec-white);font:inherit;border-radius:8px}.cms-spec-error{color:var(--spec-danger-text);font-size:12px}.cms-spec-footnote{color:var(--spec-muted);font-size:12px;margin:0!important}
@media(max-width:900px){.cms-spec-logos,.cms-spec-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:550px){.cms-spec-typegrid,.cms-spec-cards,.cms-spec-logos{grid-template-columns:1fr}.cms-specimen{gap:18px}.cms-spec-grid{gap:8px}}

.cms-flow-copy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.cms-flow-chart{list-style:none;padding:0;margin:0;display:flex;align-items:stretch;gap:42px;min-width:0}
.cms-flow-step{position:relative;display:flex;flex-direction:column;flex:1;min-width:0;gap:9px;padding:15px;border:1px solid #534932;border-radius:6px;background:#171717}
.cms-flow-step:not(:last-child)::after{content:'→';position:absolute;left:calc(100% + 7px);top:50%;color:#e8c547;font:24px/1 'DM Sans',sans-serif;width:28px;text-align:center;pointer-events:none}
.cms-flow-step-number{font:600 12px/1.3 'DM Sans',sans-serif;color:#e8c547;letter-spacing:.13em}
.cms-flow-step-title{font:600 clamp(13px,1.05vw,17px)/1.4 'DM Sans',sans-serif;color:#f5f0e8;margin:0}
.cms-flow-zoom{display:flex;flex-direction:column;gap:0;flex:1;align-items:center;justify-content:flex-end;background:#0c0c0c;color:#e8c547;border:1px solid #413b2f;border-radius:4px;padding:0;cursor:zoom-in;overflow:hidden}
.cms-flow-zoom:focus-visible,.cms-flow-zoom:hover{outline:2px solid #e8c547;outline-offset:2px}
.cms-flow-zoom .cms-media{width:100%;height:clamp(180px,33vh,415px);max-height:none;object-fit:contain;display:block;background:#0c0c0c}
.cms-flow-zoom-label{font:500 11px/1.4 'DM Sans',sans-serif;color:#e8c547;align-self:stretch;padding:9px;text-align:center;background:#201d17}
.cms-flow-phase{flex:1;min-height:185px;justify-content:flex-start;padding:20px;background:#181818}.cms-flow-phase:last-child{border-color:#c4a746;background:#221e14}.cms-flow-phase .cms-flow-step-title{font-size:clamp(16px,1.5vw,20px)}.cms-flow-phase .cms-flow-step-note{font-size:clamp(13px,1.2vw,16px);line-height:1.65}
.cms-flow-note{flex:.48;justify-content:center;background:#1a1711;border-style:dashed}
.cms-flow-step-note{font:400 13px/1.65 'DM Sans',sans-serif;color:#c9c0b2;margin:0}
.cms-image-zoom{padding:0;width:96vw;max-width:1600px;height:92vh;max-height:92vh;border:1px solid #6c5b3a;border-radius:8px;background:#101010;color:#f5f0e8;overflow:hidden}
.cms-image-zoom[open]{display:flex;flex-direction:column}.cms-image-zoom::backdrop{background:rgba(0,0,0,.88)}
.cms-image-zoom-header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;gap:12px;border-bottom:1px solid #534932;background:#191919;font:600 14px/1.4 'DM Sans',sans-serif}
.cms-image-zoom-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-shrink:0}
.cms-image-zoom-actions button{color:#e8c547;border:1px solid #67583d;background:transparent;padding:6px 12px;border-radius:3px;cursor:pointer;font:600 13px/1.4 'DM Sans',sans-serif}
.cms-image-zoom-actions button:disabled{opacity:.45;cursor:default}
.cms-image-zoom-stage{flex:1;min-height:0;overflow:auto;padding:16px;background:#101010}
.cms-image-zoom-wrap{min-width:100%;min-height:100%;width:max-content;display:flex;align-items:center;justify-content:center}
.cms-image-expanded{display:block;max-width:none;max-height:none;height:auto}
@media(max-width:760px){.cms-flow-copy{grid-template-columns:1fr;gap:12px}.cms-flow-chart{flex-direction:column;gap:36px}.cms-flow-step:not(:last-child)::after{content:'↓';left:calc(50% - 14px);top:calc(100% + 6px)}.cms-flow-note{min-height:120px}.cms-flow-zoom .cms-media{height:clamp(210px,42vh,420px)}.cms-image-zoom-header{flex-wrap:wrap;padding:10px}.cms-image-zoom-actions button{padding:5px 9px}}

/* The root screenshot sits above the branching navigation, never in a linear sequence. */
.cms-tree{--tree-line:#b79a3a;display:flex;flex-direction:column;align-items:center;min-width:0;gap:0;font-family:'DM Sans',sans-serif}
.cms-tree-root{width:min(100%,620px);display:grid;gap:10px;padding:12px;background:#171717;border:1px solid #766039;border-radius:6px;text-align:center}
.cms-tree-root-title{color:#f5f0e8;font:600 17px/1.4 'DM Sans',sans-serif;margin:0}
.cms-tree-root-zoom .cms-media{height:auto;max-height:clamp(180px,28vh,300px);object-fit:contain}
.cms-tree-branches{--branches:3;position:relative;display:grid;grid-template-columns:repeat(var(--branches),minmax(0,1fr));gap:20px;align-items:start;width:100%;padding-top:36px}
.cms-tree-branches::before{content:'';position:absolute;height:18px;left:50%;top:0;border-left:1px solid var(--tree-line)}
.cms-tree-branch{position:relative;min-width:0;display:grid;gap:10px;background:transparent}
.cms-tree-branch::before{content:'';position:absolute;top:-18px;left:50%;height:18px;border-left:1px solid var(--tree-line)}
.cms-tree-branch::after{content:'';position:absolute;top:-18px;left:-10px;right:-10px;border-top:1px solid var(--tree-line)}
.cms-tree-branch:first-child::after{left:50%}.cms-tree-branch:last-child::after{right:50%}
.cms-tree-branch-title{margin:0;text-align:center;padding:10px 8px;background:#231e12;border:1px solid #8f7531;border-radius:4px;font:600 12px/1.4 'DM Sans',sans-serif;text-transform:uppercase;letter-spacing:.08em;color:#e8c547}
.cms-tree-leaves{display:grid;gap:6px;padding-left:12px;border-left:1px solid #665631;margin-left:12px}
.cms-tree-leaf{position:relative;background:#181818;border:1px solid #514938;border-radius:4px;padding:8px 10px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:5px;color:#f5f0e8;font:500 13px/1.4 'DM Sans',sans-serif;min-width:0}
.cms-tree-leaf::before{content:'';position:absolute;top:50%;left:-13px;width:12px;border-top:1px solid #665631}
.cms-tree-thumbnail-zoom{flex:0 0 100%;min-width:0}
.cms-tree-thumbnail-zoom .cms-media{height:auto;max-height:160px}
.cms-tree-leaf-zoom{padding:0;background:transparent;border:0;color:#e8c547;font:500 11px/1.4 'DM Sans',sans-serif;cursor:zoom-in}
.cms-tree-leaf-zoom:focus-visible{outline:2px solid #e8c547;outline-offset:3px}
@media(max-width:760px){.cms-tree-branches{grid-template-columns:1fr;gap:16px;padding-top:24px;padding-left:16px}.cms-tree-branches::before{left:7px;height:100%;top:0}.cms-tree-branch::before{top:19px;left:-9px;width:9px;height:0;border-left:0;border-top:1px solid var(--tree-line)}.cms-tree-branch::after{display:none}.cms-tree-root{width:100%}}
/* Lifecycle stages with evidence in the cards, including parallel email examples. */
.cms-journey-copy{max-width:100%}
.cms-journey-chart{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 38px;min-width:0}
.cms-journey-stage{position:relative;min-width:0;background:#171717;border:1px solid #65573a;border-radius:6px;display:flex;flex-direction:column;gap:7px;padding:12px}
.cms-journey-stage:last-child{border-color:#c4a746;background:#221e14}
.cms-journey-note{color:#c9c0b2;font:400 12px/1.5 'DM Sans',sans-serif;margin:0}
.cms-journey-evidence{display:flex;gap:8px;flex:1;min-width:0;align-items:stretch;margin-top:4px}
.cms-journey-zoom{min-width:0;flex:1;justify-content:flex-end}
.cms-journey-zoom .cms-media{height:clamp(94px,17vh,195px);min-width:0;max-height:none;object-fit:contain}
.cms-journey-zoom .cms-flow-zoom-label{padding:6px;font-size:10px}
.cms-journey-decision{justify-content:center;background:#1a1711;border-style:dashed}
.cms-journey-stage::after{position:absolute;color:#e8c547;font:22px/1 'DM Sans',sans-serif;pointer-events:none;content:'→';left:calc(100% + 7px);top:48%}
.cms-journey-stage:last-child::after{display:none}
.cms-journey-chart:not(.cms-journey-six) .cms-journey-stage:nth-child(3n)::after{display:none}
.cms-journey-six .cms-journey-stage:nth-child(4){grid-column:3;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(5){grid-column:2;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(6){grid-column:1;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(3)::after{content:'↓';left:calc(50% - 9px);top:calc(100% + 4px)}
.cms-journey-six .cms-journey-stage:nth-child(4)::after,.cms-journey-six .cms-journey-stage:nth-child(5)::after{content:'←';left:auto;right:calc(100% + 7px)}
@media(max-width:760px){.cms-journey-chart{grid-template-columns:1fr;gap:28px}.cms-journey-six .cms-journey-stage:nth-child(n){grid-column:auto;grid-row:auto}.cms-journey-chart .cms-journey-stage:nth-child(n):not(:last-child)::after{display:block;content:'↓';left:calc(50% - 9px);right:auto;top:calc(100% + 4px)}.cms-journey-zoom .cms-media{height:clamp(130px,25vh,260px)}.cms-journey-decision{min-height:95px}}
.cms-study-content .cms-figure figcaption{font-size:12px;margin-top:8px;color:#b5aea0}
.cms-screenshot-pending{min-height:130px;padding:20px;border:1px dashed #81714d;border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#b5aea0;gap:8px;background:#181713}
.cms-pending-label{color:#e8c547;font-size:10px;letter-spacing:.16em}
.cms-screenshot-pending p{font:14px/1.5 'DM Sans',sans-serif;max-width:420px}
.cms-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:10px;margin-bottom:24px}
.cms-choice-card{background:#161616;border:1px solid #5b5140;border-radius:7px;text-align:left;display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;color:#f5f0e8;font:inherit;cursor:pointer;transition:border-color .2s}
.cms-choice-card:hover,.cms-choice-card:focus-visible{border-color:#e8c547;outline:2px solid #e8c547;outline-offset:2px}
.cms-choice-card:disabled{cursor:not-allowed;opacity:.5}
.cms-choice-card .cms-media,.cms-choice-placeholder{width:100%;aspect-ratio:16/9;height:auto;max-height:260px;object-fit:contain;display:block;border:0;background:#0c0c0c;border-radius:5px}
.cms-choice-placeholder{display:grid;place-items:center;color:#a29b8d}
.cms-choice-eyebrow{font:600 11px/1.4 'DM Sans',sans-serif;letter-spacing:.13em;text-transform:uppercase;color:#e8c547}
.cms-choice-title{font:500 clamp(20px,2vw,30px)/1.2 'DM Sans',sans-serif}
.cms-eyebrow-heading{color:#f5f0e8;font-size:clamp(32px,3.8vw,52px)!important;letter-spacing:.025em;margin-top:8px!important}
.cms-choice-eyebrow-title{color:#f5f0e8;font-size:clamp(19px,1.8vw,27px);font-weight:600;letter-spacing:.035em;text-transform:uppercase}
.cms-choice-description{font:14px/1.5 'DM Sans',sans-serif;color:#b5aea0}
.cms-choice-link{font:600 13px/1.4 'DM Sans',sans-serif;color:#e8c547;margin-top:auto}
.cms-design-choice{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;text-decoration:none;border-color:#9c8240;gap:clamp(18px,3vw,40px)}
.cms-design-choice .cms-media{max-height:210px;object-fit:contain}
.cms-design-choice-copy{display:flex;flex-direction:column;gap:10px;min-width:0}
.cms-design-dialog{padding:0;border:1px solid #61533a;border-radius:10px;background:#101010;color:#f5f0e8;width:min(97vw,1700px);height:94vh;max-width:none;max-height:none;overflow:hidden}
.cms-design-dialog[open]{display:flex;flex-direction:column}
.cms-design-dialog::backdrop{background:rgba(0,0,0,.86)}
.cms-design-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;background:#191919;border-bottom:1px solid #494239;font:600 14px/1.4 'DM Sans',sans-serif}
.cms-design-actions{display:flex;gap:10px;align-items:center}
.cms-design-actions a,.cms-design-actions button{background:transparent;color:#e8c547;text-decoration:none;border:1px solid #67583d;padding:7px 12px;font:500 12px/1.4 'DM Sans',sans-serif;cursor:pointer;border-radius:3px;white-space:nowrap}
.cms-design-frame{width:100%;flex:1;min-height:0;border:0;background:#101010}
@media(max-width:760px){.cms-design-choice{grid-template-columns:1fr}.cms-design-dialog{width:100vw;height:100dvh;border-radius:0}.cms-design-header{padding:10px 8px;font-size:12px}.cms-design-actions{gap:5px}.cms-design-actions a,.cms-design-actions button{font-size:10px;padding:6px}}
@font-face{font-family:Sora;src:url('/cms/assets/gb/sora-latin-ext.woff2') format('woff2');font-style:normal;font-weight:100 800;font-display:swap;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:Sora;src:url('/cms/assets/gb/sora-latin.woff2') format('woff2');font-style:normal;font-weight:100 800;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
.gb-specimen,.gb-specimen .cms-spec-caption,.gb-specimen .cms-spec-state-message{font-family:Sora,system-ui,sans-serif}
.gb-specimen .cms-spec-logos{grid-template-columns:2fr 1fr 1fr}
.gb-specimen .cms-spec-logo-frame{min-height:124px;gap:14px}
.gb-specimen .cms-spec-logo-wide img{width:min(92%,320px);max-width:320px;height:auto}
.gb-specimen .cms-spec-logo-icon img{width:72px;height:72px}
.gb-favicon-size{display:grid;justify-items:center;gap:6px;min-width:0}
.gb-specimen .gb-favicon-size img{width:auto;height:auto}
.gb-specimen .cms-spec-logo-description{margin:0}
.gb-specimen .cms-spec-type-row>span:first-child{overflow-wrap:anywhere}
.gb-spec-icons{grid-template-columns:repeat(auto-fit,minmax(min(100%,108px),1fr))}
.gb-spec-icon{align-items:center;text-align:center;padding:12px 8px;overflow-wrap:anywhere}
.gb-spec-icon svg{width:24px;height:24px;color:#c69af8}
.gb-specimen .cms-spec-button-pressed{background:#491799;transform:translateY(1px)}
.gb-specimen .cms-spec-button-loading{display:inline-flex;align-items:center;gap:8px;background:var(--spec-primary)}
.gb-specimen .cms-spec-buttons .cms-spec-button{cursor:default}
.gb-spec-spinner{width:14px;height:14px;flex:none;border:2px solid #fff5;border-top-color:white;border-radius:50%;animation:gb-spec-spin .85s linear infinite}
@keyframes gb-spec-spin{to{transform:rotate(360deg)}}
.gb-spec-skeleton{width:100%;display:grid;gap:9px;padding:12px;border:1px solid var(--spec-border);border-radius:8px}
.gb-spec-skeleton i{height:11px;width:88%;background:var(--spec-raised);border-radius:4px;animation:gb-spec-pulse 1.8s ease-in-out infinite alternate}
.gb-spec-skeleton i:first-child{width:43%}.gb-spec-skeleton i:last-child{width:65%}
@keyframes gb-spec-pulse{to{background:#382657}}
.gb-spec-progress{width:100%;accent-color:var(--spec-accent)}
.gb-spec-waiting{font-size:28px;line-height:1;color:var(--spec-muted)}
@media(max-width:700px){.gb-specimen .cms-spec-logos{grid-template-columns:repeat(2,minmax(0,1fr))}.gb-specimen .cms-spec-logo-wide{grid-column:1/-1}}
@media(max-width:380px){.gb-specimen .cms-spec-logos{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.gb-spec-spinner,.gb-spec-skeleton i{animation:none}}
.gb-specimen .cms-spec-value,.gb-spec-control output,.gb-spec-actions output{font-variant-numeric:tabular-nums}
.gb-spec-control{display:grid;gap:8px;width:100%;color:var(--spec-muted)}
.gb-spec-control input{width:100%;margin:0;accent-color:var(--spec-accent)}
.gb-spec-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.gb-specimen [hidden]{display:none}
.gb-specimen :is(button,input):focus-visible{outline:2px solid #c69af8;outline-offset:3px}
.gb-specimen .cms-spec-button:disabled{opacity:.6;cursor:default}
.cms-chapter-back{align-self:flex-start;background:transparent;border:1px solid #665638;color:#e8c547;font:500 12px/1.4 'DM Sans',sans-serif;padding:8px 12px;margin-bottom:16px;cursor:pointer}
@media(max-width:760px){.cms-study-split,.cms-study-grid,.cms-choice-grid{grid-template-columns:minmax(0,1fr)}.cms-choice-card{padding:12px}.cms-study-heading{font-size:clamp(30px,8vw,50px)!important}}

.spazi-research-link{align-self:flex-start;display:inline-flex;color:#e8c547;background:transparent;border:1px solid #665638;padding:10px 15px;border-radius:4px;font:600 13px/1.5 'DM Sans',sans-serif;cursor:pointer;margin:0 0 8px}.spazi-research-link:hover,.spazi-research-link:focus-visible{outline:2px solid #e8c547;outline-offset:2px}
.spazi-design-teaser{width:100%;min-height:190px;background:#f8f8f4;border-radius:7px;color:#1c211f;display:grid;align-content:center;gap:12px;padding:18px;box-sizing:border-box}
.spazi-teaser-title{font:750 16px/1.3 system-ui,sans-serif}.spazi-teaser-swatches{display:flex;gap:5px}.spazi-teaser-swatches span{display:block;height:25px;flex:1;border-radius:4px;border:1px solid #cdd2c8}.spazi-teaser-examples{display:flex;gap:8px;flex-wrap:wrap;font:700 12px/1.4 system-ui,sans-serif}.spazi-teaser-primary,.spazi-teaser-secondary{display:inline-block;padding:8px 12px;border-radius:6px}.spazi-teaser-primary{background:#f79965}.spazi-teaser-secondary{border:1px solid #cdd2c8;background:white}.spazi-teaser-status{font:700 11px system-ui,sans-serif;color:#305941;background:#e7eee6;border-radius:40px;padding:6px 10px;justify-self:start}
.spazi-specimen .cms-spec-heading{color:#25342d!important}.spazi-specimen .cms-spec-button-outline,.spazi-specimen .cms-spec-button-ghost{color:#1c211f}.spazi-specimen .cms-spec-button-primary,.spazi-specimen .cms-spec-button-focus,.spazi-specimen .cms-spec-button-disabled{color:#1c211f}.spazi-specimen .cms-spec-toggle[aria-checked=true]{background:#305941;border-color:#305941}.spazi-specimen .cms-spec-toggle[aria-checked=true] .cms-spec-knob{background:#f8f8f4}
.spazi-spec-segment,.spazi-spec-stepper{display:flex;gap:6px;align-items:center}.spazi-spec-segment{padding:4px;border-radius:8px;background:#e7eee6}.spazi-spec-segment button,.spazi-spec-stepper button{border:1px solid #cdd2c8;border-radius:7px;background:#fff;padding:8px 11px;color:#1c211f;font:700 13px system-ui,sans-serif;cursor:pointer}.spazi-spec-segment button[aria-pressed=true]{background:#25342d;color:#fff;border-color:#25342d}.spazi-spec-stepper strong{font:800 24px system-ui,sans-serif}.spazi-spec-stepper button:disabled{opacity:.45;cursor:default}.spazi-spec-door{display:flex;align-items:center;gap:12px}.spazi-spec-ring{width:48px;height:48px;border-radius:50%;background:#f79965;display:grid;place-items:center;color:#25342d;font-size:21px;box-shadow:0 0 0 5px #f799653f}.spazi-spec-door[data-open=true] .spazi-spec-ring{background:#9ec7a5;box-shadow:0 0 0 5px #9ec7a53f}

/* Spazi:0 documentation uses the portfolio chrome; product specimens keep their own palette. */
.spazi-specimen{background:#111;color:#f5f0e8;border:1px solid #34312b;border-radius:8px;padding:clamp(14px,2.1vw,30px);gap:24px;font-family:system-ui,sans-serif}
.spazi-specimen .cms-spec-section{background:#171717;border:1px solid #35332e;border-radius:7px;padding:clamp(15px,2vw,28px);gap:18px}
.spazi-specimen .cms-spec-section+.cms-spec-section{border-top:1px solid #35332e;padding-top:clamp(15px,2vw,28px)}
.spazi-specimen .cms-spec-heading{color:#e8c547!important;letter-spacing:.13em}
.spazi-specimen .cms-spec-sample{background:#1b1b1b;border-color:#3b3933;border-radius:7px;color:#f5f0e8;padding:16px}
.spazi-specimen .cms-spec-label{color:#bcb5aa}.spazi-specimen .cms-spec-caption,.spazi-specimen .cms-spec-code,.spazi-specimen .cms-spec-state-message,.spazi-specimen .cms-spec-footnote{color:#bdb7ad}
.spazi-specimen .cms-spec-logos{grid-template-columns:2fr 1fr;gap:16px}
.spazi-specimen .cms-spec-logo-frame{min-height:clamp(118px,11vw,170px);border:1px solid #cdd2c8;border-radius:5px}
.spazi-specimen .cms-spec-logo-wide .cms-spec-logo-frame img{max-width:420px;width:88%;height:auto;max-height:135px}
.spazi-specimen .cms-spec-logo-icon .cms-spec-logo-frame img{width:94px;height:94px;max-width:100%;max-height:unset}
.spazi-specimen .cms-spec-logo-description{margin:0!important}
.spazi-specimen .cms-spec-swatches{grid-template-columns:repeat(auto-fit,minmax(min(100%,124px),1fr))}
.spazi-specimen .cms-spec-swatch{padding:10px;gap:6px}
.spazi-specimen .cms-spec-patch{border-color:#77746a}
.spazi-specimen .cms-spec-facegrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.spazi-specimen .cms-spec-face-name{font-size:19px;font-weight:700}
.spazi-specimen .cms-spec-face-example{font-size:clamp(26px,3.6vw,44px);line-height:1.15;font-weight:700;letter-spacing:-.025em;overflow-wrap:anywhere}
.spazi-specimen .cms-spec-type-row{border-bottom-color:#37342e;padding:11px 0;gap:6px}
.spazi-specimen .cms-spec-type-row>span:first-child{overflow-wrap:anywhere;color:#f5f0e8}
.spazi-specimen .cms-spec-space-item i{background:#f79965}
.spazi-specimen .cms-spec-radius i{background:#f8f8f4;border-color:#cdd2c8}
.spazi-specimen .cms-spec-button-outline,.spazi-specimen .cms-spec-button-ghost{background:#f8f8f4;border-color:#cdd2c8;color:#1c211f}
.spazi-specimen .cms-spec-button-focus{outline-color:#944125;outline-offset:3px}
.spazi-specimen .cms-spec-button-disabled{opacity:1;background:#f7996599;color:#1c211f}
.spazi-specimen .cms-spec-toggle{background:#aeb8ac;border-color:#aeb8ac}.spazi-specimen .cms-spec-knob{background:#f8f8f4}
.spazi-specimen .cms-spec-card{background:#f8f8f4;border-color:#cdd2c8;color:#1c211f}
.spazi-specimen .cms-spec-card .cms-spec-caption,.spazi-specimen .cms-spec-card p{color:#4e5850}
.spazi-specimen .cms-spec-tone-muted{background:#e7eee6;color:#4e5850}
.spazi-specimen .cms-spec-field{color:#bdb7ad}.spazi-specimen .cms-spec-input{background:#f8f8f4;color:#1c211f}.spazi-specimen .cms-spec-error{color:#f79965}
.spazi-specimen .cms-spec-footnote{padding:0 6px}
.spazi-specimen .spazi-spec-segment{align-self:flex-start}
.spazi-specimen .spazi-spec-stepper{flex-wrap:wrap}
@media(max-width:650px){.spazi-specimen .cms-spec-logos,.spazi-specimen .cms-spec-facegrid{grid-template-columns:1fr}.spazi-specimen .cms-spec-section{padding:14px}.spazi-specimen .cms-spec-sample{padding:12px}.spazi-specimen .cms-spec-swatch{padding:9px}}
`;document.head.append(style);
 parlorLoad?.finish();
})().catch(error=>{console.error(error);if(window.parlorCaseLoad?.expired)return;window.parlorCaseLoad?.finish();const track=document.getElementById('track');if(!track)return;const staticStudy=track.querySelector('[data-static-case-study]');const box=document.createElement('div');box.className='cms-load-error';box.setAttribute('role','status');box.textContent=staticStudy?'Live updates are temporarily unavailable.':'Project temporarily unavailable.';const retry=document.createElement('button');retry.type='button';retry.className='cms-retry';retry.textContent='Retry';retry.onclick=()=>location.reload();box.append(retry);if(staticStudy)staticStudy.prepend(box);else{const slide=document.createElement('div');slide.className='slide';slide.append(box);track.replaceChildren(slide);window.cmsRefreshSlides?.();}});


