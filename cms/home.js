(async()=>{
 const C=PortfolioCMS;
 const cards=[...document.querySelectorAll('.work-card')],separators=cards.map(c=>c.previousElementSibling),directions=cards.map(c=>getComputedStyle(c).direction);
 const separatorTemplate=separators[0]?.cloneNode(true);
 const status=document.getElementById('cms-work-status');
 const unavailable=()=>{if(status){status.hidden=false;status.removeAttribute('aria-busy');status.removeAttribute('aria-label');const box=C.node('div','cms-load-error','Projects temporarily unavailable.');const retry=C.node('button','cms-retry','Retry');retry.type='button';retry.onclick=()=>location.reload();box.append(retry);status.replaceChildren(box)};for(let i=0;i<cards.length;i++){cards[i].hidden=true;if(separators[i])separators[i].hidden=true}};
 const baseline=await C.seed().catch(()=>null);if(!baseline){unavailable();return;}
 let data;try{data=await C.get()}catch{unavailable();return}
 const {media}=data;const availableProjects=[...data.projects.filter(p=>p.id!==PortfolioGBGate.id),PortfolioGBGate.card];
 // Static case study with a standalone interactive preview.
 const neap={"id": "neapstate-case-study", "title": "NEAPSTATE", "description": "I built NeapState this past summer when I felt overwhelmed by how often I had to switch gears. I’d go from editing a story to reviewing a prototype to booking a doctor’s appointment. Just figuring out what came next meant checking multiple inboxes and hunting through open tabs.\n\nI also tend to hyperfocus, which makes it hard to take breaks and stick to healthy routines. Between Google Calendar, Notion, Google Sheets, phone alarms and an exercise reminder app, I had app fatigue. NeapState brings my work, personal commitments and routines together so I don’t have to keep it all in my head.", "tech": "React · TypeScript · Tauri · Rust · Supabase · Gmail & Google Calendar APIs", "tags": ["Product design", "Desktop App Development", "Integrated systems"], "categories": ["integrated-systems", "platform-architecture", "brand-design-system"], "layout": "wide", "coverItems": [{"type": "image", "value": "/cms/assets/neapstate/board.webp", "label": "NeapState  ·  Calendar and Kanban", "ratio": "auto", "fit": "contain"}], "slides": []};
 const dandelion={id:'dandelion-case-study',title:'DANDELION SEED PRESS',description:'An immersive homepage for an independent children’s book press. I explored typography, visual identity and a fairy-led interaction that turns a single call to action into a small story, using procedural animation and AI-assisted prototyping.',tech:'HTML · CSS · JavaScript · Canvas 2D · AI-assisted prototyping',tags:['Motion & Interaction','Visual Design','Creative coding','Brand identity'],categories:['motion-interaction','web-design','brand-design-system'],layout:'wide',coverItems:[],slides:[]};
 const demcon={id:'demcon-case-study',title:'DEMOCRACY CONFERENCE',description:'I implemented the conference website using the existing brand identity by Ilsa Gallagher (hotxopi), designing scroll-linked reveals, animated navigation, progressive disclosure and participation flows across the site.',tech:'HTML · CSS · JavaScript · Responsive web design',tags:['Motion & Interaction','Web Design','Web Implementation'],categories:['motion-interaction','web-design'],layout:'wide',coverItems:[],slides:[]};
 const observatory={id:'brand-observatory-case-study',title:'THE BRAND OBSERVATORY',description:'An immersive brand strategy studio concept that turns a celestial metaphor into an interactive discovery journey. A shooting star carries visitors from the animated hero into a guided questionnaire, culminating in a tailored service recommendation.',tech:'HTML · CSS · JavaScript · Canvas 2D · AI-assisted prototyping',tags:['Motion & Interaction','Web Design','Brand Strategy'],categories:['motion-interaction','web-design','brand-design-system'],layout:'wide',coverItems:[],slides:[]};
 const featuredIds=['parlor-case-study',dandelion.id,demcon.id,observatory.id,'nrg-energia-case-study',PortfolioGBGate.id,neap.id];
 if(!availableProjects.some(p=>p.id===neap.id))availableProjects.push(neap);
 if(!availableProjects.some(p=>p.id===dandelion.id))availableProjects.push(dandelion);
 if(!availableProjects.some(p=>p.id===demcon.id))availableProjects.push(demcon);
 if(!availableProjects.some(p=>p.id===observatory.id))availableProjects.push(observatory);
 const featuredProjects=featuredIds.map(id=>availableProjects.find(p=>p.id===id)).filter(Boolean);
 const projects=[...featuredProjects,...availableProjects.filter(p=>!featuredIds.includes(p.id))];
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
.project.wide .project-visual.cms-spazi-cover{display:block;min-height:0;height:auto;padding:0;background:#101010;overflow:hidden}
.cms-spazi-stage{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,32%) minmax(0,68%);width:min(100%,1300px);min-height:0;aspect-ratio:16/9;margin:0 auto;overflow:hidden;background:#26372e}
.cms-spazi-stage>.cms-spazi-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 82%;z-index:-2;max-width:none;max-height:none;pointer-events:none}
.cms-spazi-stage::before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(36,52,45,.96) 0%,rgba(36,52,45,.83) 30%,rgba(36,52,45,.18) 46%,rgba(20,20,20,.08) 100%);pointer-events:none}
.cms-spazi-brand{padding:clamp(22px,4vw,60px);display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:clamp(6px,1vw,13px);min-width:0;border-bottom:clamp(12px,2vw,40px) solid #f79965}
.cms-spazi-brand>.cms-spazi-icon{display:block;position:static;width:clamp(60px,9vw,125px);max-width:60%;height:auto;aspect-ratio:1;border-radius:22%;object-fit:contain;box-shadow:0 8px 24px #141b1666;margin-bottom:clamp(12px,2vw,30px)}
.cms-spazi-lockup{display:grid;gap:clamp(5px,.6vw,9px);width:clamp(150px,17vw,235px);max-width:100%;text-align:center}
.cms-spazi-lockup>.cms-spazi-wordmark{display:block;position:static;width:100%;height:auto;max-height:none;box-sizing:border-box;padding:8px 12px;object-fit:contain;filter:url(#spazi-wordmark-transparent)}
.cms-spazi-brand-sub{font:700 clamp(13px,1.3vw,19px)/1.2 'DM Sans',Arial,sans-serif;color:#f8f8f4}
.cms-spazi-brand-detail{font:600 clamp(12px,1.1vw,16px)/1.3 'DM Sans',Arial,sans-serif;color:#d4ded5}
.cms-spazi-brand-role{font:700 clamp(9px,1vw,16px)/1.4 'DM Sans',Arial,sans-serif;color:#f79965;text-transform:uppercase;letter-spacing:.04em;margin-top:auto;padding-top:clamp(16px,4vw,62px)}
.cms-spazi-devices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;justify-items:center;gap:clamp(15px,3vw,42px);padding:clamp(15px,3vw,42px);min-width:0}
.cms-spazi-device{display:grid;justify-items:center;gap:10px;min-width:0;width:100%;margin:0}
.cms-spazi-phone{width:100%;max-width:255px;padding:6px;background:#1c211f;border:2px solid #3b413b;border-radius:17px;box-shadow:0 12px 36px #1c211f66;overflow:hidden;display:block}
.cms-spazi-phone img{width:100%;height:auto;max-height:none;position:static;object-fit:contain;display:block;border-radius:9px}
.cms-spazi-device figcaption{color:#fff;font:700 11px 'DM Sans',sans-serif;text-transform:uppercase;letter-spacing:.08em;text-shadow:0 2px 5px #000}
.cms-spazi-launch{background:#171d19ee;color:#f8c862;font:700 11px 'DM Sans',sans-serif;border:1px solid #e8c547;padding:10px 14px;cursor:pointer;letter-spacing:.06em;text-transform:uppercase}
.cms-spazi-launch:hover,.cms-spazi-launch:focus-visible{background:#e8c547;color:#111}
@media(max-width:720px){.cms-spazi-stage{grid-template-columns:1fr;aspect-ratio:auto}.cms-spazi-stage::before{background:linear-gradient(180deg,#25342ded 0%,#25342dbb 24%,transparent 58%)}.cms-spazi-brand{border-bottom:0;padding:25px;gap:7px}.cms-spazi-brand-role{margin-top:4px;padding-top:8px}.cms-spazi-brand>.cms-spazi-icon{margin-bottom:8px}.cms-spazi-devices{padding:15px;gap:12px}.cms-spazi-launch{font-size:9px;padding:9px 6px}.cms-spazi-phone{padding:4px;border-radius:12px}.cms-spazi-device figcaption{font-size:10px}}
/* Spazi:0: larger artwork panel, with phone centered on the right. */
.cms-spazi-stage{grid-template-columns:minmax(0,60%) minmax(0,40%);background:#25342d}
.cms-spazi-stage>.cms-spazi-bg{inset:0 auto 0 0;width:60%;height:100%;object-fit:cover;object-position:center bottom;max-width:none;max-height:none}
.cms-spazi-stage::before{inset:0 auto 0 0;width:60%;background:linear-gradient(180deg,rgba(25,38,32,.79) 0%,rgba(25,38,32,.62) 35%,rgba(25,38,32,.35) 70%,rgba(25,38,32,.50) 100%)}
.cms-spazi-brand{padding:clamp(20px,3.4vw,48px);justify-content:flex-start;gap:clamp(6px,1vw,13px);text-shadow:0 2px 8px #17231e80}
.cms-spazi-brand>.cms-spazi-icon{margin-bottom:clamp(8px,1.25vw,20px)}
.cms-spazi-brand-role{padding-top:12px;margin-top:auto}
.cms-spazi-devices.cms-spazi-single-preview{background:#35463d;display:flex;align-items:center;justify-content:center;padding:clamp(12px,2vw,30px)}
.cms-spazi-single-preview .cms-spazi-device{width:min(100%,330px);justify-items:center}
.cms-spazi-single-preview .cms-device{width:100%;padding:0 0 32px}
.cms-spazi-single-preview .cms-device-chassis{max-width:min(275px,21vw)}
.cms-spazi-single-preview .cms-device-open{padding:0;bottom:0}
@media(max-width:720px){.cms-spazi-stage{grid-template-columns:1fr;aspect-ratio:auto}.cms-spazi-stage>.cms-spazi-bg{width:100%;height:auto;aspect-ratio:1055/1491;object-fit:contain;object-position:center top}.cms-spazi-stage::before{width:100%;height:auto;aspect-ratio:1055/1491;bottom:auto}.cms-spazi-brand{aspect-ratio:1055/1491;padding:clamp(24px,6vw,45px);border-bottom:12px solid #f79965}.cms-spazi-devices.cms-spazi-single-preview{justify-content:center;padding:24px 16px 28px}.cms-spazi-single-preview .cms-device-chassis{max-width:235px}}
.cms-expand-media{font:500 11px 'DM Sans',sans-serif;letter-spacing:.12em;text-transform:uppercase;border:1px solid #e8c547;color:#e8c547;background:transparent;padding:10px;cursor:pointer;align-self:center}
.cms-preview-dialog{position:fixed;inset:0;width:min(95vw,1400px);height:90vh;max-width:none;max-height:none;padding:12px;background:#101010;color:#f5f0e8;border:1px solid #e8c547}
.cms-preview-dialog[open]{display:grid;grid-template-rows:auto 1fr;gap:10px}.cms-preview-dialog::backdrop{background:#000c}.cms-preview-dialog iframe{width:100%;height:100%;border:0;background:#fff}.cms-preview-dialog button{justify-self:end;cursor:pointer;padding:8px 16px;color:#e8c547;background:#101010;border:1px solid #e8c547}
@media(max-width:768px){.project .project-visual.cms-media-grid{grid-template-columns:minmax(0,1fr)!important;padding:16px!important;min-height:0!important}.project.wide .project-visual.cms-media-grid>.cms-media-item{padding:0!important;height:auto!important;width:100%!important}}
.project#neapstate .project-desc{white-space:pre-line}
.project#neapstate{cursor:default;scroll-margin-top:70px}
.project#neapstate .ns-desktop{display:grid;grid-template-columns:1fr;justify-items:center;gap:14px;min-height:0;background:#101010;padding:0 clamp(16px,4vw,56px) 20px;width:100%}
.ns-desktop .ns-image{width:100%;display:block;border:0;background:none;cursor:pointer;border-radius:10px;overflow:hidden;padding:0}
.ns-desktop .ns-image img{display:block;width:100%;height:auto;pointer-events:none}
.ns-desktop button:focus-visible,.ns-full button:focus-visible{outline:3px solid #e8c547;outline-offset:3px}
dialog.ns-full{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;padding:0;margin:0;border:0;border-radius:0;background:#111;overflow:hidden}
dialog.ns-full::backdrop{background:#000}
html:has(dialog.ns-full[open]){overflow:hidden}
.ns-full .cms-frame-stage{height:100%}
.project .project-visual.ds-visual{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:clamp(16px,4vw,48px);background:#0c0c0c;height:auto;min-height:0}
.ds-stage{width:100%;position:relative;aspect-ratio:1280/780;overflow:hidden;background:#10194d;cursor:pointer}
.observatory-stage{aspect-ratio:1280/860;background:#070B1F}
.ds-stage.observatory-stage iframe{height:860px!important}
.ds-stage iframe{position:absolute!important;inset:0 auto auto 0!important;width:1280px!important;height:780px!important;max-width:none!important;max-height:none!important;transform-origin:top left;pointer-events:none;border:0}
.ns-full iframe{display:block;width:100%;height:100%;border:0;background:#101a24}
.ns-full .ns-close{position:absolute;z-index:2;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:44px;height:44px;display:grid;place-items:center;cursor:pointer;background:#101010;color:#fff;border:1.5px solid #e8c547;border-radius:50%;box-shadow:0 3px 14px #0006}
.ns-close:before,.ns-close:after{content:"";position:absolute;width:21px;height:2.5px;border-radius:3px;background:currentColor;transform:rotate(45deg)}
.ns-close:after{transform:rotate(-45deg)}
.ns-full .ns-close:hover{color:#111;background:#e8c547}
`;document.head.append(styles);
 const live=new Map();const work=document.getElementById('work');
 const marker=document.createComment('CMS projects');work.after(marker);
 function replaceText(el,text){if(el&&el.textContent.trim()!==text)el.textContent=text;}
 const previewOverlays={parlorModal:'parlorOverlay',flipbookModal:'parlorMagOverlay',regimeModal:'regimeOverlay',immigModal:'immigOverlay'};
 function disablePreview(overlay){if(!overlay)return;overlay.hidden=true;const host=overlay.parentElement.closest('[ontouchend]');if(host)for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])host.removeAttribute(attr);}
 function removeCoverMedia(el){el.hidden=true;if(el.tagName==='IFRAME'){el.setAttribute('data-src','about:blank');el.src='about:blank'}else{el.removeAttribute('data-src');el.removeAttribute('src');}if(el.tagName==='SOURCE'){const video=el.parentElement;video.hidden=true;video.load();}}
 function showPreview(src,label){
  const dialog=C.node('dialog','cms-preview-dialog'),close=C.node('button','','Close ×'),frame=C.node('iframe');
  close.type='button';frame.title=label||'Expanded project preview';frame.src=src;frame.allowFullscreen=true;frame.referrerPolicy='no-referrer';dialog.setAttribute('aria-label',frame.title);
  close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>dialog.remove());const stage=C.node('div','cms-frame-stage');C.mountPreviewFrame(stage,frame);dialog.append(close,stage);document.body.append(dialog);dialog.showModal();close.focus();
 }
 function renderSpaziCover(p,visual){
  const spec=p.spaziCover;visual.replaceChildren();visual.classList.add('cms-spazi-cover');
  const stage=C.node('div','cms-spazi-stage'),background=C.mediaElement('image',spec.background,media,'Illustrative Spazi:0 interior concept');
  if(background){background.className='cms-spazi-bg';stage.append(background)}
  const brand=C.node('div','cms-spazi-brand'),icon=C.mediaElement('image',spec.icon,media,'Spazi:0 app icon');
  if(icon){icon.className='cms-spazi-icon';brand.append(icon)}
  const lockup=C.node('div','cms-spazi-lockup');
  const wordmark=C.mediaElement('image','/cms/assets/spazi0/wordmark.webp',media,'Spazi:0');
  if(wordmark){wordmark.className='cms-spazi-wordmark';lockup.append(wordmark)}
  lockup.append(C.node('div','cms-spazi-brand-sub',spec.subtitle),C.node('div','cms-spazi-brand-detail',spec.detail));
  brand.append(lockup);
  const devices=C.node('div','cms-spazi-devices cms-spazi-single-preview'),figure=C.node('figure','cms-spazi-device');
  const preview=C.deviceMockup('mobile-mockup',spec.preview,media,'Spazi:0 guest app · interactive prototype',spec.preview);
  if(preview)figure.append(preview);devices.append(figure);
  stage.addEventListener('click',()=>location.href=C.projectLink(p));stage.style.cursor='pointer';stage.append(brand,devices);visual.append(stage)
 }
 function renderCoverItems(p,visual){
  for(const attr of ['style','onmouseenter','onmouseleave','ontouchstart','ontouchend'])visual.removeAttribute(attr);
  visual.replaceChildren();visual.classList.add('cms-media-grid');visual.classList.toggle('cms-stack',p.coverArrangement==='stack');
  let count=0;
  for(const item of p.coverItems){
   const mockup=C.isMockup(item.type),el=mockup?C.deviceMockup(item.type,item.value,media,item.label,item.previewUrl):C.mediaElement(item.type,item.value,media,item.label);if(!el)continue;count++;
   const figure=C.node('figure','cms-media-item'),frame=C.node('div','cms-media-frame');
   const ratio=({'wide':'16 / 9','square':'1 / 1','portrait':'3 / 4'})[item.ratio];
   if(mockup){figure.append(el)}else{if(item.type==='image'&&item.ratio==='auto'&&item.fit==='contain')frame.classList.add('cms-natural');else frame.style.aspectRatio=ratio||'16 / 10';el.style.objectFit=item.fit;if(item.type==='embed')C.mountPreviewFrame(frame,el);else frame.append(el);figure.append(frame);}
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
  const href=p.id===neap.id?'/neapstate-case-study/':card.tagName==='A'?card.href:cta.getAttribute?.('href')||(p.slides.length?C.projectLink(p):'');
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
  const nrg=p.id===window.PortfolioNRG?.id;
  if(!card){const gb=p.id===PortfolioGBGate.id,ns=p.id===neap.id,ds=p.id===dandelion.id,dc=p.id===demcon.id,bo=p.id===observatory.id,spazi=p.id==='spazi0-case-study'&&p.spaziCover,interactive=gb||spazi||ns||ds||nrg||dc||bo;card=C.node(interactive?'article':'a','project work-card cms-new-card visible in-view');if(!interactive)card.href=C.projectLink(p);const v=C.node('div','project-visual');const inf=C.node('div','project-info');inf.append(C.node('div','project-tags'),C.node('h3','project-title'),C.node('p','project-desc'));const ft=C.node('div','project-footer');const cta=C.node(interactive?'a':'div','project-cta','Read More ↗');if(interactive)cta.href=ns?'/neapstate-case-study/':ds?'/dandelion-case-study/':dc?'/demcon-case-study/':bo?'/brand-observatory-case-study/':C.projectLink(p);ft.append(C.node('div','project-tech'),cta);inf.append(ft);card.append(v,inf)}
  card.classList.toggle('wide',p.layout==='wide');card.dataset.category=PortfolioWorkFilter.categories(p).join(' ');
  const visual=card.querySelector('.project-visual');
  if(base){if(!Array.isArray(p.coverItems)){C.applyFields(visual,base.cardFields,p.cardFields,media,removeCoverMedia);
   }
   if(p.slides.length&&!base.slides.length){card.tabIndex=0;card.setAttribute('role','link');card.onclick=()=>location.href=C.projectLink(p);card.onkeydown=e=>{if(e.key==='Enter'&&e.target===card)location.href=C.projectLink(p)};replaceText(card.querySelector('.project-cta'),'Read More ↗')}}
  if(p.id===neap.id){
   card.id='neapstate';
   const cover=C.node('button','ns-image'),image=C.node('img'),launch=C.node('button','cms-gb-launch','Open interactive preview ↗');
   cover.type=launch.type='button';
   image.src='/cms/assets/neapstate/desk.webp';image.alt='NeapState collapsed on a Mac desktop';image.width=1600;image.height=900;
   cover.setAttribute('aria-label','Open NeapState desktop preview');cover.append(image);
   for(const trigger of [cover,launch]){
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click',()=>{
     const dialog=C.node('dialog','ns-full'),close=C.node('button','ns-close'),frame=C.node('iframe');
     dialog.setAttribute('aria-label','NeapState interactive preview');
     close.type='button';close.title='Close preview (Esc)';close.setAttribute('aria-label','Close preview');
     frame.title='NeapState desktop prototype';frame.allowFullscreen=true;frame.src='/neapstate-demo/?preview=modal';
     close.onclick=()=>dialog.close();
     dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true})},{once:true});
     const stage=C.node('div','cms-frame-stage');C.mountPreviewFrame(stage,frame);dialog.append(close,stage);document.body.append(dialog);dialog.showModal();close.focus();
    });
   }
   visual.classList.add('ns-desktop');visual.replaceChildren(cover,launch);
   card.querySelector('.project-cta').textContent='Read case study ↗';
  }
  else if(p.id===dandelion.id){
   card.id='dandelion-seed-press';
   const stage=C.node('div','ds-stage'),poster=C.node('iframe'),launch=C.node('button','cms-gb-launch','Open interactive preview ↗');
   poster.src='/dandelion-hero-demo/?poster=1';poster.title='Dandelion Seed Press homepage';poster.loading='lazy';poster.tabIndex=-1;poster.setAttribute('aria-hidden','true');poster.inert=true;
   launch.type='button';launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-label','Open Dandelion Seed Press interactive homepage preview');
   const open=()=>showPreview('/dandelion-hero-demo/','Dandelion Seed Press homepage');
   stage.append(poster);stage.addEventListener('click',open);launch.addEventListener('click',open);
   visual.classList.add('ds-visual');visual.replaceChildren(stage,launch);
   const fit=()=>poster.style.transform='scale('+stage.clientWidth/1280+')';new ResizeObserver(fit).observe(stage);fit();
   card.querySelector('.project-cta').textContent='Read case study ↗';
  }
  else if(p.id===demcon.id){
   card.id='demcon';
   const stage=C.node('div','ds-stage'),poster=C.node('iframe'),launch=C.node('button','cms-gb-launch','Open interactive preview ↗');
   poster.src='/demcon-demo/?poster=1';poster.title='Democracy Conference homepage';poster.loading='lazy';poster.tabIndex=-1;poster.setAttribute('aria-hidden','true');poster.inert=true;
   launch.type='button';launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-label','Open Democracy Conference interactive homepage preview');
   const open=()=>showPreview('/demcon-demo/','Democracy Conference homepage');
   stage.append(poster);stage.addEventListener('click',open);launch.addEventListener('click',open);
   visual.classList.add('ds-visual');visual.replaceChildren(stage,launch);
   const fit=()=>poster.style.transform='scale('+stage.clientWidth/1280+')';new ResizeObserver(fit).observe(stage);fit();
   card.querySelector('.project-cta').textContent='Read case study ↗';
  }
  else if(p.id===observatory.id){
   card.id='brand-observatory';
   const stage=C.node('div','ds-stage observatory-stage'),poster=C.node('iframe'),launch=C.node('button','cms-gb-launch','Open interactive preview ↗');
   poster.src='/brand-observatory-demo/?preview=card&v=4';poster.title='The Brand Observatory animated homepage';poster.loading='eager';poster.tabIndex=-1;poster.setAttribute('aria-hidden','true');poster.inert=true;
   launch.type='button';launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-label','Open The Brand Observatory interactive preview');
   const open=()=>showPreview('/brand-observatory-demo/?v=3','The Brand Observatory · Interactive experience');
   stage.append(poster);stage.addEventListener('click',open);launch.addEventListener('click',open);
   visual.classList.add('ds-visual');visual.replaceChildren(stage,launch);
   const fit=()=>poster.style.transform='scale('+stage.clientWidth/1280+')';new ResizeObserver(fit).observe(stage);fit();
   let visible=!('IntersectionObserver' in window);
   const sendVisibility=()=>poster.contentWindow?.postMessage({type:'observatory-card-visibility',visible},location.origin);
   poster.addEventListener('load',sendVisibility);
   window.addEventListener('message',event=>{
    if(event.source===poster.contentWindow&&event.origin===location.origin&&event.data?.type==='observatory-card-ready')sendVisibility();
   });
   if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=0.05;sendVisibility();
   },{threshold:[0,0.05]}).observe(stage);
   else sendVisibility();
   card.querySelector('.project-cta').textContent='Read case study ↗';
  }
  else if(p.id==='spazi0-case-study'&&p.spaziCover)renderSpaziCover(p,visual);
  else if(p.id===PortfolioGBGate.id&&Array.isArray(p.gbPreviews))renderGBPreviews(p,visual);
  else if(nrg){card.id='nrg-energia';visual.classList.add('nrg-project-visual');visual.replaceChildren(PortfolioNRG.cover());}
  else if(Array.isArray(p.coverItems))renderCoverItems(p,visual);
  else if(p.cover.type!=='none'){const v=card.querySelector('.project-visual');const cover=C.mediaElement(p.cover.type,p.cover.url,media);if(cover){for(const attr of ['onmouseenter','onmouseleave','ontouchstart','ontouchend'])v.removeAttribute(attr);const wrapper=C.node('div','cms-cover');wrapper.append(cover);v.replaceChildren(wrapper)}}
  if(p.id!==PortfolioGBGate.id&&![...visual.querySelectorAll('img, iframe, video')].some(el=>!el.hidden)){visual.hidden=true;card.classList.add('cms-text-only');}
  if(p.id===PortfolioGBGate.id){const cta=card.querySelector('.project-cta');cta.href=PortfolioGBGate.connectLink;replaceText(cta,'Read More ↗');}
  replaceText(card.querySelector('.project-title'),p.title);replaceText(card.querySelector('.project-desc'),p.description);
  const tech=card.querySelector('.project-tech');if(!base||p.tech!==base.tech){tech.textContent=p.tech;tech.style.whiteSpace='pre-line'}
  const tags=card.querySelector('.project-tags');if(!base||JSON.stringify(p.tags)!==JSON.stringify(base.tags)){tags.replaceChildren(...p.tags.map((x,i)=>C.node('span','project-tag'+(i<2?' active':''),x)))}
  return card;
 }
 const fragments=[];
 for(const p of projects){
  const idx=baseline.findIndex(b=>b.id===p.id);const base=baseline[idx];const sep=idx>=0?separators[idx]:separatorTemplate.cloneNode(true);
  const cmsOnly=p.id==='parlor-case-study'||p.id==='twitch-case-study';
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
 if(location.hash==="#dandelion-seed-press")requestAnimationFrame(()=>document.getElementById("dandelion-seed-press")?.scrollIntoView({block:"start"}));
 if(location.hash==="#brand-observatory")requestAnimationFrame(()=>document.getElementById("brand-observatory")?.scrollIntoView({block:"start"}));
 if(location.hash==="#demcon")requestAnimationFrame(()=>document.getElementById("demcon")?.scrollIntoView({block:"start"}));
 if(location.hash==="#neapstate")requestAnimationFrame(()=>document.getElementById("neapstate")?.scrollIntoView({block:"start"}));
})().catch(error=>{console.error(error);const status=document.getElementById('cms-work-status');if(status){status.hidden=false;status.removeAttribute('aria-busy');status.removeAttribute('aria-label');status.replaceChildren();const box=document.createElement('div');box.className='cms-load-error';box.textContent='Projects temporarily unavailable.';const retry=document.createElement('button');retry.className='cms-retry';retry.type='button';retry.textContent='Retry';retry.onclick=()=>location.reload();box.append(retry);status.append(box)}});


