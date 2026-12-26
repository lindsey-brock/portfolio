window.PortfolioCMS=(()=>{
 let payload;
 const node=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const get=async()=>{if(!payload){const r=await fetch('/api/cms?action=public',{cache:'no-store'});if(!r.ok)throw Error('Portfolio content unavailable');payload=await r.json()}return payload};
 const seed=async()=>{const r=await fetch('/cms/seed.json?v=2');if(!r.ok)throw Error('Templates unavailable');return r.json()};
 const gbBrandAssets=new Set(['/cms/assets/gb/wordmark.svg','/cms/assets/gb/bolt-icon.svg']);
 const url=(value,media)=>{let s=media?.[value]||value||'';return (s==='/spazi0-preview/'||s==='/spazi0-preview/?journey=guest'||s==='/spazi0-preview/?journey=host'||s==='/spazi0-preview/logo.png')||gbBrandAssets.has(s)||/^(https:\/\/|blob:)/i.test(s)||/^\/cms\/assets\/[a-z0-9_-]+\/[a-z0-9_-]+\.(png|webp|jpg|jpeg)$/i.test(s)?s:''};
 const projectLink=p=>p.legacy&&(p.id==='parlor-case-study'||p.slides.some(s=>Number.isInteger(s.legacyIndex)))?'/'+p.id+'/':'/project/?id='+encodeURIComponent(p.id);
 function setMedia(el,field,media){
  const src=url(field.value,media);if(!src){el.removeAttribute(field.attr||'src');return}
  el.setAttribute(field.attr||'src',src);
  if(field.attr==='data-src'&&el.tagName==='IFRAME')el.src=src;
  if(el.tagName==='SOURCE')el.parentElement?.load();
 }
 function applyFields(root,base,fields,media,onRemove){
  const used=new Set();
  for(const f of base){
   const candidates=[...root.querySelectorAll(f.tag)];
   const el=candidates.find(el=>!used.has(el)&&(f.kind==='media'?el.getAttribute(f.attr)===f.value:clean(el.textContent)===clean(f.value)));
   if(!el)continue;used.add(el);
   const edit=fields.find(x=>x.id===f.id);if(!edit||edit.value===f.value)continue;
   if(f.kind==='media'){if(edit.value===''&&onRemove)onRemove(el,f);else setMedia(el,edit,media);}
   else{el.textContent=edit.value;el.style.whiteSpace='pre-line';}
  }
 }
 // Migrate old cover fields for editing without changing untouched legacy cards.
 function coverItems(p){
  if(Array.isArray(p.coverItems))return p.coverItems;
  const item=(type,value,label='',fit='contain',ratio='auto',previewUrl)=>({type,value,label,fit,ratio,...(previewUrl?{previewUrl}:{})});
  if(p.cover?.type!=='none'&&p.cover?.url)return [item(p.cover.type,p.cover.url,'',p.cover.type==='video'?'cover':'contain')];
  const modals=p.modalFields||[],items=[];
  for(const [i,f] of (p.cardFields||[]).entries()){
   const modal=modals[i],type=f.tag==='iframe'?'embed':f.tag==='source'||f.tag==='video'?'video':'image';
   const label=p.id==='parlor-case-study'?['Website','Print Magazine'][i]||'':(f.label&&!/^(img|iframe)\s*$/i.test(f.label)?f.label.replace(/^iframe\s+/i,''):'');
   if(f.value)items.push(item(type,f.value,label,type==='video'?'cover':'contain','auto',modal?.value));
   else if(modal?.value)items.push(item('embed',modal.value,modal.label||''));
  }
  for(const m of modals.slice((p.cardFields||[]).length))if(m.value)items.push(item('embed',m.value,m.label||''));
  return items;
 }
 const isMockup=type=>type==='desktop-mockup'||type==='mobile-mockup';
 let deviceStyles=false,deviceObserver,watched=new Set();
 function ensureDeviceStyles(){
  if(deviceStyles)return;deviceStyles=true;
  const style=node('style');style.textContent=`
.cms-device{position:relative;display:grid;justify-items:center;width:100%;padding:18px 8%;box-sizing:border-box;isolation:isolate;direction:ltr}
.cms-device::before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at center,rgba(232,197,71,.18),transparent 70%);pointer-events:none}
.cms-device-chassis{position:relative;width:100%;max-width:750px;padding:10px 10px 14px;background:linear-gradient(145deg,#333,#111);border:1px solid #454545;border-radius:14px 14px 5px 5px;box-shadow:0 24px 42px -18px #000;box-sizing:border-box;transform:perspective(1800px) rotateY(-8deg) rotateX(3deg);transition:transform .25s}
.cms-device:hover .cms-device-chassis,.cms-device:focus-within .cms-device-chassis{transform:none}
.cms-device-camera{width:15%;max-width:58px;height:8px;margin:0 auto 4px;background:#090909;border-radius:0 0 6px 6px}
.cms-device-screen{position:relative;overflow:hidden;width:100%;aspect-ratio:16/10;background:#fff;border-radius:4px}
.cms-device-screen iframe{position:absolute;top:0;left:0;max-width:none!important;max-height:none!important;border:0;transform-origin:top left;pointer-events:none;background:#fff}
.cms-device-base{height:22px;width:calc(100% + 12%);max-width:840px;background:linear-gradient(180deg,#555,#191919);clip-path:polygon(7% 0,93% 0,100% 100%,0 100%);position:relative}
.cms-device-base::after{content:'';position:absolute;top:2px;left:42%;width:16%;height:5px;border-radius:0 0 4px 4px;background:#777}
.cms-device-phone .cms-device-chassis{max-width:240px;padding:7px;border:2px solid #606060;border-radius:28px;transform:none}
.cms-device-phone .cms-device-camera{width:28%;height:7px;border-radius:10px;margin:0 auto 5px}
.cms-device-phone .cms-device-screen{aspect-ratio:390/844;border-radius:19px}
.cms-device-phone .cms-device-chassis::after{content:'';display:block;height:4px;background:#666;border-radius:4px;width:32%;margin:6px auto 0}
.cms-spazi-thumbnail .cms-device-chassis::after{display:none}.cms-spazi-thumbnail .cms-device-chassis{padding:5px;border:2px solid #69716c;border-radius:30px;background:#151b18;box-shadow:0 18px 35px #10171382}.cms-spazi-thumbnail .cms-device-screen{border-radius:23px;background:#313d35}
.cms-device-open{position:absolute;inset:0;width:100%;border:0;background:transparent;cursor:zoom-in;display:flex;align-items:flex-end;justify-content:center;padding:0;z-index:1;color:#e8c547;font:600 11px/1.4 'DM Sans',Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;box-sizing:border-box}
.cms-device-open span{background:#101010ea;border:1px solid #e8c547;padding:7px 12px;border-radius:3px;transition:background .15s}
.cms-device-open:hover span,.cms-device-open:focus-visible span{background:#e8c547;color:#101010}
.cms-device-open:focus-visible{outline:2px solid #e8c547;outline-offset:3px}
.cms-role-journey-mockup{padding:0 0 38px;max-width:390px;margin-inline:auto}
.cms-role-journey-mockup .cms-device-chassis{max-width:clamp(155px,calc(46vh - 135px),220px)}
.cms-role-journey-mockup .cms-device-open{inset:0 0 0}
@media(min-width:901px){.cms-role-journey-mockup{margin-top:-64px}}
@media(max-width:900px){.cms-role-journey-mockup{max-width:100%;margin-top:0;padding-bottom:42px}.cms-role-journey-mockup .cms-device-chassis{max-width:220px}}
dialog.cms-device-dialog{position:fixed;inset:0;margin:auto;width:min(96vw,1800px);height:92vh;height:92dvh;max-width:none;max-height:none;box-sizing:border-box;padding:0;background:#151515;border:1px solid #444;color:#f5f0e8;border-radius:8px;overflow:hidden;direction:ltr;z-index:10000}
dialog.cms-device-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}
.cms-device-dialog::backdrop{background:#000d}
.cms-device-dialog-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;flex-wrap:wrap;border-bottom:1px solid #383838;background:#191919}
.cms-device-dialog-title{flex:1;min-width:120px;font:600 14px/1.4 'DM Sans',Arial,sans-serif;overflow-wrap:anywhere}
.cms-device-switch{display:flex;align-items:center;gap:3px;padding:3px;border:1px solid #383838;background:#101010;border-radius:999px}
.cms-device-dialog button,.cms-device-newtab{cursor:pointer;color:#f5f0e8;border:1px solid #444;background:transparent;border-radius:4px;padding:8px 12px;text-decoration:none;font:500 11px/1.4 'DM Sans',Arial,sans-serif;text-transform:uppercase;letter-spacing:.06em}
.cms-device-switch button{border:0;border-radius:999px}
.cms-device-switch button[aria-pressed=true]{background:#e8c547;color:#101010;font-weight:700}
.cms-device-dialog button:focus-visible,.cms-device-newtab:focus-visible{outline:2px solid #e8c547;outline-offset:2px}
.cms-device-stage{min-height:0;min-width:0;overflow:auto;background:#101010;display:flex;justify-content:center;align-items:stretch}
.cms-device-stage iframe{display:block;min-width:0;flex:none;width:100%;height:100%;border:0;background:white}
.cms-device-stage[data-view=desktop] iframe{min-width:1024px}
.cms-device-stage[data-view=desktop]{justify-content:flex-start}
.cms-device-stage[data-view=mobile] iframe{width:390px;max-width:100%}
dialog.cms-device-dialog.cms-mobile-only{width:min(96vw,500px);height:min(94dvh,900px)}.cms-mobile-only .cms-device-dialog-header{flex-wrap:nowrap}.cms-mobile-only .cms-device-dialog-title{flex-basis:auto}.cms-mobile-only .cms-device-stage iframe{width:100%;max-width:450px;background:#101010}
@media(max-width:700px){dialog.cms-device-dialog{width:100vw;height:100dvh;border-radius:0}.cms-device-dialog-header{padding:10px;gap:8px}.cms-device-dialog-title{flex-basis:100%}.cms-device-dialog button,.cms-device-newtab{padding:8px}.cms-device-chassis{transform:none}}
@media(prefers-reduced-motion:reduce){.cms-device-chassis,.cms-device-open span{transition:none}}
`;document.head.append(style);
 }
 function mountPreviewFrame(host,frame){
  const status=node('div','cms-frame-loading');
  status.setAttribute('role','status');
  status.setAttribute('aria-label','Loading '+(frame.title||'project preview'));
  status.setAttribute('aria-busy','true');
  const skeleton=node('div','cms-skeleton');
  skeleton.setAttribute('aria-hidden','true');
  skeleton.append(node('div','cms-skeleton-bar cms-skeleton-title'),node('div','cms-skeleton-bar cms-skeleton-line short'),node('div','cms-skeleton-card'));
  status.append(skeleton);
  frame.classList.add('cms-frame-pending');
  frame.addEventListener('load',()=>{
   frame.classList.remove('cms-frame-pending');
   status.remove();
  },{once:true});
  host.append(frame,status);
 }
 function embedFrame(src,label,interactive){
  const iframe=node('iframe');iframe.title=label;iframe.src=src;iframe.referrerPolicy='no-referrer';iframe.setAttribute('sandbox',interactive?'allow-scripts allow-same-origin allow-forms allow-popups':'allow-scripts allow-same-origin');
  if(interactive)iframe.allowFullscreen=true;else{iframe.loading='lazy';iframe.tabIndex=-1;iframe.setAttribute('aria-hidden','true')}
  return iframe;
 }
 function openDevicePreview(src,label,initial,trigger){
  ensureDeviceStyles();const mobileOnly=new URL(src,location.href).origin===location.origin&&new URL(src,location.href).pathname.replace(/\/$/,'')==='/spazi0-preview';const dialog=node('dialog','cms-device-dialog'+(mobileOnly?' cms-mobile-only':'')),header=node('div','cms-device-dialog-header'),title=node('div','cms-device-dialog-title',mobileOnly?(new URL(src,location.href).searchParams.has('journey')?label:'Spazi:0 app · interactive prototype'):(label||'Interactive project preview')),switcher=node('div','cms-device-switch'),stage=node('div','cms-device-stage');
  dialog.setAttribute('aria-label',label||'Interactive project preview');switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Preview viewport');
  const mobile=node('button','','Mobile'),desktop=node('button','','Desktop'),close=node('button','','Close ×'),external=node('a','cms-device-newtab','Open site ↗');
  for(const btn of [mobile,desktop,close])btn.type='button';
  external.href=src;external.target='_blank';external.rel='noopener noreferrer';external.setAttribute('aria-label','Open preview in a new tab');
  const frame=embedFrame(src,label||'Interactive website',true);mountPreviewFrame(stage,frame);
  const setView=view=>{stage.dataset.view=view;mobile.setAttribute('aria-pressed',String(view==='mobile'));desktop.setAttribute('aria-pressed',String(view==='desktop'));stage.scrollLeft=0};
  mobile.addEventListener('click',()=>setView('mobile'));desktop.addEventListener('click',()=>setView('desktop'));close.addEventListener('click',()=>dialog.close());
  const priorOverflow=document.body.style.overflow;dialog.addEventListener('close',()=>{dialog.remove();document.body.style.overflow=priorOverflow;if(trigger?.isConnected)trigger.focus()});switcher.append(mobile,desktop);if(mobileOnly)header.append(title,close);else header.append(title,switcher,external,close);dialog.append(header,stage);setView(mobileOnly?'mobile':initial);document.body.append(dialog);dialog.showModal();document.body.style.overflow='hidden';close.focus();
 }
 function deviceMockup(type,value,media,label='',previewUrl=''){
  const src=url(value,media);if(!src)return null;ensureDeviceStyles();
  const phone=type==='mobile-mockup',w=phone?390:1680,h=phone?844:1050;
  const parsed=new URL(src,location.href),spazi=phone&&parsed.origin===location.origin&&parsed.pathname.replace(/\/$/,'')==='/spazi0-preview';
  const thumbnail=spazi?parsed.pathname+'?'+new URLSearchParams([...parsed.searchParams,['mockup','1']]).toString():src;
  const device=node('div','cms-device'+(phone?' cms-device-phone':'')+(spazi?' cms-spazi-thumbnail':'')),chassis=node('div','cms-device-chassis'),camera=node('div','cms-device-camera'),screen=node('div','cms-device-screen'),iframe=embedFrame(thumbnail,label||'Website mockup',false),open=node('button','cms-device-open');
  iframe.style.width=w+'px';iframe.style.height=h+'px';iframe.style.transform='scale(0)';
  mountPreviewFrame(screen,iframe);if(!spazi)chassis.append(camera);chassis.append(screen);device.append(chassis);if(!phone)device.append(node('div','cms-device-base'));
  open.type='button';open.setAttribute('aria-label','Open interactive '+(label||'website')+' preview');open.append(node('span','','Open interactive preview ↗'));open.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openDevicePreview(url(typeof previewUrl==='function'?previewUrl():previewUrl,media)||src,label,phone?'mobile':'desktop',open)});device.append(open);
  // Use the actual viewport width, then scale the full desktop or mobile page to fit the mockup.
  if(typeof ResizeObserver==='function'){
   if(!deviceObserver)deviceObserver=new ResizeObserver(entries=>{for(const entry of entries){const target=entry.target,frame=target.firstElementChild;if(!target.isConnected){deviceObserver.unobserve(target);watched.delete(target);continue}frame.style.transform='scale('+(entry.contentRect.width/Number(frame.dataset.viewportWidth))+')'}});
   requestAnimationFrame(()=>{for(const old of watched)if(!old.isConnected){deviceObserver.unobserve(old);watched.delete(old)}});
   iframe.dataset.viewportWidth=String(w);watched.add(screen);deviceObserver.observe(screen);
  }else requestAnimationFrame(()=>{iframe.style.transform='scale('+(screen.clientWidth/w)+')'});
  return device;
 }
 function mediaElement(type,value,media,caption=''){
  let src=url(value,media);if(!src)return null;
  let el=node(type==='image'?'img':type==='video'?'video':'iframe','cms-media');
  el.src=src;if(type==='image'){el.alt=caption||'Project visual';el.loading='lazy'}else if(type==='video'){el.controls=true;el.playsInline=true;el.preload='metadata'}else{el.title=caption||'Project preview';el.loading='lazy';el.allowFullscreen=true;el.referrerPolicy='no-referrer'}
  return el;
 }
 function architectureCard(item,tag='div'){
  const el=node(tag,'gb-arch-card');
  el.append(node('strong','gb-arch-title',item.title));
  if(item.role||item.status)el.append(node('p','gb-arch-meta',item.role||item.status));
  el.append(node('p','',item.detail));
  return el;
 }
 function protocolArchitectureDiagram(data){
  const figure=node('figure','gb-architecture gb-protocol-architecture');
  const caption=node('figcaption','gb-arch-heading',data.caption);
  const stack=node('ol','gb-protocol-stack');
  for(const layer of data.layers)stack.append(architectureCard(layer,'li'));
  const adapters=node('div','gb-arch-local');
  const protocols=node('ul','gb-arch-sites');
  for(const protocol of data.protocols)protocols.append(architectureCard(protocol,'li'));
  adapters.append(node('h3','gb-arch-heading','Local protocol adapters'),protocols);
  figure.append(caption,stack,adapters);
  return figure;
 }
 function architectureDiagram(data){
  const figure=node('figure','gb-architecture');
  const entry=node('div','gb-arch-entry');
  const engineering=node('div','gb-arch-engineering');
  const exportLink=node('p','gb-arch-export',data.entry.exportLabel);
  engineering.append(architectureCard(data.entry.engineering),exportLink,architectureCard(data.entry.installer));
  entry.append(engineering,architectureCard(data.entry.client));

  const cloud=node('div','gb-arch-region');
  const cloudHeader=node('div','gb-arch-region-header');
  cloudHeader.append(node('h3','gb-arch-heading',data.cloud.title),node('p','',data.cloud.scope));
  const services=node('ol','gb-arch-services');
  for(const service of data.cloud.services)services.append(architectureCard(service,'li'));
  const messaging=architectureCard(data.cloud.messaging);
  messaging.classList.add('gb-arch-messaging');
  cloud.append(cloudHeader,services,messaging);

  const local=node('div','gb-arch-local');
  const localHeader=node('div','gb-arch-local-header');
  localHeader.append(node('h3','gb-arch-heading',data.local.title),node('p','',data.local.runtime));
  const sites=node('ul','gb-arch-sites');
  for(const site of data.local.sites){
   const el=architectureCard(site,'li');
   el.insertBefore(node('p','gb-arch-path',data.local.path),el.lastChild);
   sites.append(el);
  }
  local.append(localHeader,sites);
  const offline=node('div','gb-arch-offline');
  offline.append(node('h3','gb-arch-heading','During an outage'),node('p','',data.offline));
  figure.append(node('figcaption','body-text',data.summary),entry,
   node('p','gb-arch-link',data.entry.webLink),cloud,node('p','gb-arch-link',data.connection),
   local,offline,node('p','gb-arch-validation',data.validation));
  return figure;
 }
 function blocks(container,arr,media,options={}){
  for(const b of arr||[]){
   if(b.type==='text'){
    const p=node('p','body-text',b.lead||b.bold?undefined:b.value);p.style.whiteSpace='pre-line';
    if(b.lead)p.append(node('strong','',b.lead));
    if(b.bold)p.append(node('strong','',b.value));
    else if(b.lead)p.append(document.createTextNode(b.value));
    if(b.source?.label&&/^https:\/\//.test(b.source.url)){
     const link=node('a','',b.source.label);link.href=b.source.url;link.target='_blank';link.rel='noopener noreferrer';
     p.append(document.createTextNode(' '),link);
    }
    container.append(p);
   }
   else if(b.type==='gb-architecture'){container.append(architectureDiagram(b));}
   else if(b.type==='gb-protocol-architecture'){container.append(protocolArchitectureDiagram(b));}
   else if(b.type==='gb-signal-table'){
    const table=node('table','gb-signal-table'),head=node('thead'),header=node('tr'),body=node('tbody');
    table.append(node('caption','',b.caption),head,body);head.append(header);
    for(const label of b.columns||['KNX signal','Direction','Client interface']){const cell=node('th','',label);cell.scope='col';header.append(cell)}
    for(const [name,...values] of b.rows){
     const row=node('tr'),signal=node('th','',name);signal.scope='row';
     row.append(signal,...values.map(value=>node('td','',value)));body.append(row);
    }
    container.append(table);
   }
   else if(b.type==='embed'&&b.mockup==='mobile'&&b.value==='/spazi0-preview/'){
    const journey=['guest','host'].includes(options.journeyRole)?options.journeyRole:null;
    const previewUrl=journey?b.value+'?journey='+journey:b.value;
    const preview=deviceMockup('mobile-mockup',b.value,media,journey?'Spazi:0 '+journey+' journey · interactive prototype':'Spazi:0 app · interactive prototype',previewUrl);
    if(preview){preview.classList.add('cms-opening-mockup');if(journey)preview.classList.add('cms-role-journey-mockup');else{preview.style.padding='8px 0 36px';preview.style.maxWidth='390px';preview.style.marginInline='auto'}container.append(preview)}
   }
   else{const el=mediaElement(b.type,b.value,media,b.caption),f=node('figure','cms-figure');
    if(!el&&!b.placeholder)continue;
    if(el&&b.type==='image'&&b.zoom){
 const zoom=node('button','cms-flow-zoom cms-evidence-zoom');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+(b.caption||'image'));el.style.height='auto';el.style.maxHeight='60vh';if((options.chatCallout||options.checkoutCallout)&&b.value==='/cms/assets/spazi0/guest-dashboard.webp'){
 zoom.classList.add('spazi-chat-zoom');if(options.checkoutCallout)zoom.style.overflow='visible';if(!document.getElementById('spazi-chat-arrow-style')){const style=node('style');style.id='spazi-chat-arrow-style';style.textContent='.spazi-chat-zoom .spazi-chat-arrow{opacity:0;transition:opacity .2s ease}.spazi-chat-zoom:hover .spazi-chat-arrow,.spazi-chat-zoom:focus-visible .spazi-chat-arrow{opacity:1}@media(prefers-reduced-motion:reduce){.spazi-chat-zoom .spazi-chat-arrow{transition:none}}';document.head.append(style)}
 const wrap=node('span','spazi-chat-callout');Object.assign(wrap.style,{display:'block',position:'relative',width:'min(100%,36.48vh)',lineHeight:'0'});el.style.width='100%';el.style.maxHeight='none';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 628 1033');svg.setAttribute('class','spazi-chat-arrow');svg.setAttribute('aria-hidden','true');Object.assign(svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',overflow:'visible',pointerEvents:'none'});
 const pathData=options.checkoutCallout?'M 786 748 C 786 833 700 870 578 870 M 598 855 L 578 870 L 598 885':'M 786 840 C 786 930 713 966 599 966 M 619 951 L 599 966 L 619 981';for(const [color,width] of [['#25342d','10'],['#e8c547','5.5']]){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',pathData);path.setAttribute('fill','none');path.setAttribute('stroke',color);path.setAttribute('stroke-width',width);path.setAttribute('stroke-linejoin','round');path.setAttribute('stroke-linecap','round');svg.append(path)}
 wrap.append(el,svg);zoom.append(wrap,node('span','cms-flow-zoom-label','⌕ View full-size image'));
 }else zoom.append(el,node('span','cms-flow-zoom-label','⌕ View full-size image'));zoom.addEventListener('click',()=>zoomFlowImage(el.src,b.caption||'Project visual',zoom));f.append(zoom);
 }else if(el&&b.type==='embed'){const stage=node('div','cms-frame-stage');mountPreviewFrame(stage,el);f.append(stage);}
 else if(el)f.append(el);else{const holder=node('div','cms-screenshot-pending');holder.append(node('span','cms-pending-label','SCREENSHOT PENDING'),node('p','',b.placeholder));f.append(holder);}
    if(b.caption)f.append(node('figcaption','body-text',b.caption));
 if(el&&b.type==='embed'&&b.open){el.style.height='min(790px,75vh)';el.style.maxHeight='none';if(new URL(el.src,location.href).origin===location.origin&&new URL(el.src,location.href).pathname.replace(/\/$/,'')==='/spazi0-preview'){const btn=node('button','project-cta','Open mobile preview ↗');btn.type='button';btn.style.cssText='display:inline-flex;margin-top:12px;padding:12px 18px;';btn.addEventListener('click',()=>openDevicePreview(el.src,'Spazi:0 guest app · interactive prototype','mobile',btn));f.append(btn);}else{const a=node('a','project-cta','Open interactive preview ↗');a.href=el.src;a.target='_blank';a.rel='noopener';a.style.cssText='display:inline-flex;margin-top:12px;padding:12px 18px;';f.append(a);}}container.append(f);
   }
  }
 }
 function zoomFlowImage(src,caption,trigger){
  const dialog=node('dialog','cms-image-zoom');if(typeof dialog.showModal!=='function'){window.open(src,'_blank','noopener');return}
  dialog.setAttribute('aria-label',caption||'Expanded screenshot');
  const header=node('div','cms-image-zoom-header'),title=node('strong','',caption||'Screenshot'),actions=node('div','cms-image-zoom-actions');
  const minus=node('button','','−'),plus=node('button','','+'),reset=node('button','','Fit'),close=node('button','','× Close'),readout=node('span','','100%');
  minus.setAttribute('aria-label','Zoom out');plus.setAttribute('aria-label','Zoom in');reset.setAttribute('aria-label','Fit screenshot');readout.setAttribute('aria-live','polite');
  for(const b of [minus,plus,reset,close])b.type='button';
  actions.append(minus,readout,plus,reset,close);header.append(title,actions);
  const stage=node('div','cms-image-zoom-stage'),wrap=node('div','cms-image-zoom-wrap'),img=node('img','cms-image-expanded');img.alt=caption||'Screenshot';wrap.append(img);stage.append(wrap);dialog.append(header,stage);
  let scale=1;function apply(){if(!img.naturalWidth)return;const fit=Math.min(img.naturalWidth,Math.max(1,stage.clientWidth-32),Math.max(1,stage.clientHeight-32)*img.naturalWidth/img.naturalHeight);img.style.width=Math.round(fit*scale)+'px';readout.textContent=Math.round(scale*100)+'%';minus.disabled=scale<=1;plus.disabled=scale>=4;}
  minus.addEventListener('click',()=>{scale=Math.max(1,scale-.5);apply()});plus.addEventListener('click',()=>{scale=Math.min(4,scale+.5);apply()});reset.addEventListener('click',()=>{scale=1;apply();stage.scrollTop=stage.scrollLeft=0});close.addEventListener('click',()=>dialog.close());img.addEventListener('load',apply);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{window.removeEventListener('resize',apply);dialog.remove();trigger.focus()},{once:true});
  document.body.append(dialog);dialog.showModal();img.src=src;window.addEventListener('resize',apply);if(img.complete)apply();close.focus();
 }
 function flowBlocks(content,items,media){
  const phase=b=>b.type==='text'&&typeof b.flowStage==='string'&&b.flowStage.trim();
  const copy=node('div','cms-flow-copy');blocks(copy,items.filter(b=>b.type==='text'&&!phase(b)),media);content.append(copy);
  const steps=node('ol','cms-flow-chart');steps.setAttribute('aria-label','Process stages');
  for(const b of items.filter(b=>phase(b)||(b.type!=='text'&&(b.value||b.placeholder)))){
   const isPhase=!!phase(b),visual=isPhase?null:mediaElement(b.type,b.value,media,b.caption),step=node('li','cms-flow-step'+(isPhase?' cms-flow-phase':!visual&&b.placeholder?' cms-flow-note':''));
   step.append(node('span','cms-flow-step-number',String(steps.children.length+1).padStart(2,'0')),node('h3','cms-flow-step-title',isPhase?b.flowStage:b.caption||'Step'));
   if(isPhase){step.append(node('p','cms-flow-step-note',b.value));steps.append(step);continue;}
   if(visual&&b.type==='image'){
    const zoom=node('button','cms-flow-zoom');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+(b.caption||'screenshot'));zoom.append(visual,node('span','cms-flow-zoom-label','⌕ View screenshot'));
    zoom.addEventListener('click',()=>zoomFlowImage(visual.src,b.caption,zoom));step.append(zoom);
   }else if(visual)step.append(visual);
   else step.append(node('p','cms-flow-step-note',b.placeholder));
   steps.append(step);
  }
  content.append(steps);
 }
 function treeBlocks(content,items,media){
  const copy=node('div','cms-flow-copy');blocks(copy,items.filter(b=>b.type==='text'),media);content.append(copy);
  const diagram=node('div','cms-tree');diagram.setAttribute('aria-label','Product navigation tree');
  const screens=items.filter(b=>b.type!=='text');
  if(!screens.length)return;
  function makeNode(b,root=false){
   const card=node('div',root?'cms-tree-root':'cms-tree-leaf');
   card.append(node(root?'h3':'span',root?'cms-tree-root-title':'cms-tree-leaf-title',b.caption||(root?'Dashboard':'Page')));
   const visual=mediaElement(b.type,b.value,media,b.caption);
   if(visual&&b.type==='image'){
    const showImage=root||b.treeThumbnail===true;
    const zoom=node('button',showImage?'cms-flow-zoom'+(root?' cms-tree-root-zoom':' cms-tree-thumbnail-zoom'):'cms-tree-leaf-zoom');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+(b.caption||'screenshot'));
    if(showImage)zoom.append(visual,node('span','cms-flow-zoom-label','⌕ View screenshot'));
    else zoom.append(node('span','','⌕ View screenshot'));
    zoom.addEventListener('click',()=>zoomFlowImage(visual.src,b.caption,zoom));card.append(zoom);
   }else if(visual&&root)card.append(visual);
   return card;
  }
  diagram.append(makeNode(screens[0],true));
  const groups=new Map();
  for(const b of screens.slice(1)){const group=b.treeBranch?.trim()||'Pages';if(!groups.has(group))groups.set(group,[]);groups.get(group).push(b)}
  const branches=node('div','cms-tree-branches');branches.style.setProperty?.('--branches',String(groups.size));branches.className+=' cms-tree-count-'+groups.size;
  for(const [name,children] of groups){
   const group=node('section','cms-tree-branch');
   group.append(node('h4','cms-tree-branch-title',name));
   const leaves=node('div','cms-tree-leaves');
   for(const b of children)leaves.append(makeNode(b));
   group.append(leaves);branches.append(group);
  }
  if(groups.size)diagram.append(branches);
  content.append(diagram);
 }
 function journeyBlocks(content,items,media){
  const copy=node('div','cms-journey-copy');blocks(copy,items.filter(b=>b.type==='text'),media);content.append(copy);
  const chart=node('ol','cms-journey-chart');chart.setAttribute('aria-label','Event participation lifecycle');
  const groups=new Map();
  for(const b of items.filter(b=>b.type!=='text')){
   const name=b.journeyStage?.trim()||b.caption||'Stage';
   if(!groups.has(name))groups.set(name,[]);groups.get(name).push(b);
  }
  if(groups.size===6)chart.className+=' cms-journey-six';
  for(const [name,evidence] of groups){
   const step=node('li','cms-journey-stage');step.append(node('span','cms-flow-step-number',String(chart.children.length+1).padStart(2,'0')),node('h3','cms-flow-step-title',name));
   const note=evidence.find(b=>b.placeholder)?.placeholder;if(note)step.append(node('p','cms-journey-note',note));
   const gallery=node('div','cms-journey-evidence');
   for(const b of evidence){
    const visual=mediaElement(b.type,b.value,media,b.caption);if(!visual)continue;
    if(b.type==='image'){
     const zoom=node('button','cms-flow-zoom cms-journey-zoom');zoom.type='button';zoom.setAttribute('aria-label','Enlarge '+(b.caption||name));zoom.append(visual,node('span','cms-flow-zoom-label',b.caption||'View screenshot'));
     zoom.addEventListener('click',()=>zoomFlowImage(visual.src,b.caption||name,zoom));gallery.append(zoom);
    }else gallery.append(visual);
   }
   if(gallery.children.length)step.append(gallery);else step.className+=' cms-journey-decision';
   chart.append(step);
  }
  content.append(chart);
 }
 function designSystemBlocks(content,items,media,spec){
  blocks(content,items.filter(b=>b.type==='text'),media);
  const gb=spec.theme==='gb';
  const board=node('div','cms-specimen'+(spec.theme==='spazi'?' spazi-specimen':gb?' gb-specimen':''));board.setAttribute('aria-label','Design system component specimens');
  const safeColor=v=>typeof v==='string'&&/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(v);
  for(const [k,v] of Object.entries(spec.colors||{}))if(/^[a-z-]+$/.test(k)&&safeColor(v))board.style.setProperty?.('--spec-'+k,v);
  if(typeof spec.fontData==='string'&&spec.fontData.length<250000&&/^[A-Za-z0-9+/]+={0,2}$/.test(spec.fontData)&&typeof FontFace!=='undefined'){
   try{const font=new FontFace('PortfolioSpecimenFont','url(data:font/ttf;base64,'+spec.fontData+')',{weight:'100 800'});font.load().then(f=>document.fonts.add(f)).catch(()=>{});board.style.fontFamily='PortfolioSpecimenFont, system-ui, sans-serif';}catch{}
  }
  const section=(title,cls='')=>{const el=node('section','cms-spec-section '+cls);el.append(node('h3','cms-spec-heading',title));board.append(el);return el};
  const grid=(parent,cls='')=>{const el=node('div','cms-spec-grid '+cls);parent.append(el);return el};
  const sample=(parent,label,cls='')=>{const el=node('div','cms-spec-sample '+cls);if(label)el.append(node('span','cms-spec-label',label));parent.append(el);return el};
  const heading=(n,title)=>String(n).padStart(2,'0')+' · '+title;
  const logos=grid(section(heading(1,'Brand identity')),'cms-spec-logos');
  for(const [index,l] of (spec.logos||[]).entries()){
   const el=sample(logos,l.label,l.variant==='wordmark'?'cms-spec-logo-wide':l.variant==='icon'?'cms-spec-logo-icon':'');
   const frame=node('div','cms-spec-logo-frame');if(safeColor(l.background))frame.style.background=l.background;
   const logo=mediaElement('image',l.image,media,l.label);
   if(logo&&gb)logo.loading='eager';
   if(logo&&gb&&index===1){
    for(const size of [16,32]){
     const specimen=node('div','gb-favicon-size'),icon=logo.cloneNode();icon.style.width=size+'px';icon.style.height=size+'px';icon.alt=size+' px favicon';
     specimen.append(icon,node('span','cms-spec-caption',size+' px'));frame.append(specimen);
    }
   }else if(logo)frame.append(logo);
   if(l.lockup)frame.append(node('span','cms-spec-lockup',l.lockup));
   el.append(frame);if(l.description)el.append(node('p','cms-spec-caption cms-spec-logo-description',l.description));
  }
  const swatches=grid(section(heading(2,'Color tokens')),'cms-spec-swatches');
  for(const c of spec.swatches||[]){if(!safeColor(c.hex))continue;const el=sample(swatches,'','cms-spec-swatch');const patch=node('div','cms-spec-patch');patch.style.background=c.hex;el.append(patch,node('strong','',c.name),node('span','cms-spec-code',c.hex.toUpperCase()),node('span','cms-spec-caption',c.use));}
  const typeSection=section(heading(3,'Typography & spacing'));
  if(Array.isArray(spec.fontFaces)&&spec.fontFaces.length){const faceGrid=grid(typeSection,'cms-spec-facegrid');for(const face of spec.fontFaces){const el=sample(faceGrid,face.role,'cms-spec-face');const title=node('strong','cms-spec-face-name',face.name),example=node('div','cms-spec-face-example',face.text);if(face.family==='mono')example.style.fontFamily='ui-monospace, monospace';else example.style.fontFamily='system-ui, sans-serif';el.append(title,example,node('span','cms-spec-caption',face.description),node('span','cms-spec-code',face.weights));}}
  const typography=grid(typeSection,'cms-spec-typegrid');
  const type=sample(typography,spec.fontName||'Type scale');
  for(const t of spec.type||[]){const row=node('div','cms-spec-type-row'),example=node('span','',t.text);example.style.fontSize=Math.max(10,Math.min(48,Number(t.size)||14))+'px';example.style.fontWeight=String(Math.max(100,Math.min(800,Number(t.weight)||400)));if(t.face==='mono')example.style.fontFamily='ui-monospace, monospace';else if(t.face==='system')example.style.fontFamily='system-ui, sans-serif';if(Number.isFinite(t.lineHeight))example.style.lineHeight=String(Math.max(1,Math.min(2,t.lineHeight)));if(Number.isFinite(t.tracking))example.style.letterSpacing=Math.max(-.1,Math.min(.1,t.tracking))+'em';row.append(example,node('span','cms-spec-caption',t.label+' · '+(t.detail||t.size+' px / '+t.weight)));type.append(row);}
  const space=sample(typography,'Spacing scale (px)'),bars=node('div','cms-spec-space');
  for(const n of spec.spacing||[]){if(typeof n!=='number'||n<4||n>64)continue;const bar=node('div','cms-spec-space-item'),ink=node('i');ink.style.width=n*2+'px';bar.append(ink,node('span','cms-spec-code',String(n)));bars.append(bar);}space.append(bars);
  const radii=node('div','cms-spec-radius');for(const n of spec.radii||[]){if(typeof n!=='number'||n<0||n>999)continue;const x=node('div','');const rect=node('i');rect.style.borderRadius=n+'px';x.append(rect,node('span','cms-spec-code',n===999?'Pill':n+' px'));radii.append(x);}space.append(node('span','cms-spec-label','Corner radii'),radii);
  if(gb){
   const icons=grid(section(heading(4,'Iconography')),'gb-spec-icons');
   for(const [name,path] of spec.icons||[]){
    const glyph=document.createElementNS('http://www.w3.org/2000/svg','svg');
    for(const [attribute,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))glyph.setAttribute(attribute,value);
    const shape=document.createElementNS(glyph.namespaceURI,'path');shape.setAttribute('d',path);glyph.append(shape);
    sample(icons,'','gb-spec-icon').append(glyph,node('span','cms-spec-caption',name));
   }
  }
  const buttons=grid(section(heading(gb?5:4,'Buttons & controls')),'cms-spec-buttons');
  for(const b of spec.buttons||[]){
   const el=sample(buttons,b.state);
   const variants=['primary','hover','outline','ghost','focus','disabled','pressed','loading'];
   const variant=variants.includes(b.variant)?b.variant:'outline';
   const button=node(gb?'span':'button','cms-spec-button cms-spec-button-'+variant,b.text);
   if(gb&&variant==='loading'){
    const spinner=node('span','gb-spec-spinner');spinner.setAttribute('aria-hidden','true');button.prepend(spinner);
   }else if(!gb){button.type='button';button.disabled=variant==='disabled';}
   el.append(button);
  }
  const control=sample(buttons,gb?'Lighting switch':'Toggle · simulated');const row=node('div','cms-spec-toggle-row'),toggle=node('button','cms-spec-toggle');toggle.type='button';toggle.setAttribute('role','switch');toggle.setAttribute('aria-checked','false');toggle.setAttribute('aria-label',gb?'Luci reparto':'Toggle preview');const knob=node('span','cms-spec-knob');toggle.append(knob);const label=node('span','cms-spec-caption',gb?'Spento':'Off');let active=false;toggle.addEventListener('click',()=>{active=!active;toggle.setAttribute('aria-checked',String(active));label.textContent=gb?(active?'Acceso':'Spento'):(active?'On':'Off');});row.append(toggle,label);control.append(row);
  const cards=grid(section(heading(gb?6:5,'Cards & data display')),'cms-spec-cards');
  for(const c of spec.cards||[]){const el=sample(cards,c.label),card=node('div','cms-spec-card cms-spec-card-'+(c.kind==='metric'?'metric':'service'));
   if(c.kind==='metric'){card.append(node('span','cms-spec-caption',c.title),node('strong','cms-spec-value',c.value),node('span','cms-spec-caption',c.description));}
   else{card.append(node('strong','',c.title),node('p','',c.description));if(c.action)card.append(node('span','cms-spec-action',c.action));}
   el.append(card);}
  const states=grid(section(heading(gb?7:6,'Feedback, status & error states')),'cms-spec-feedback');
  for(const state of spec.states||[]){const tone=['ok','warn','danger','over','muted','accent'].includes(state.tone)?state.tone:'muted';const el=sample(states,state.label);const status=node('span','cms-spec-status cms-spec-tone-'+tone);status.append(node('i','cms-spec-dot'),node('span','',state.title));el.append(status);if(state.message)el.append(node('p','cms-spec-state-message',state.message));}
  if(spec.input){const el=sample(states,'Form validation');const field=node('label','cms-spec-field');field.append(node('span','',spec.input.label));const input=node('input','cms-spec-input');input.type='text';input.value=spec.input.value||'';input.readOnly=true;input.setAttribute('aria-invalid','true');field.append(input,node('span','cms-spec-error',spec.input.error));el.append(field);}
  if(spec.theme==='spazi'){
   const interactions=grid(section('07 · Interactive patterns'),'spazi-patterns');
   const roles=sample(interactions,'Role switch'),seg=node('div','spazi-spec-segment'),roleStatus=node('p','cms-spec-caption','Vista ospite');seg.setAttribute('role','group');seg.setAttribute('aria-label','Select demo role');
   const roleButtons=['Ospite','Gestore'].map((name,i)=>{const b=node('button','',name);b.type='button';b.setAttribute('aria-pressed',String(i===0));b.addEventListener('click',()=>{for(const x of roleButtons)x.setAttribute('aria-pressed',String(x===b));roleStatus.textContent=i===0?'Vista ospite':'Vista gestore'});return b});seg.append(...roleButtons);roles.append(seg,roleStatus);
   const climate=sample(interactions,'Temperature control'),stepper=node('div','spazi-spec-stepper'),minus=node('button','','−'),value=node('strong','','21 °C'),plus=node('button','','+');let temp=21;minus.type=plus.type='button';minus.setAttribute('aria-label','Decrease temperature');plus.setAttribute('aria-label','Increase temperature');value.setAttribute('aria-live','polite');const updateTemp=()=>{value.textContent=temp+' °C';minus.disabled=temp===18;plus.disabled=temp===25};minus.onclick=()=>{temp=Math.max(18,temp-1);updateTemp()};plus.onclick=()=>{temp=Math.min(25,temp+1);updateTemp()};stepper.append(minus,value,plus);climate.append(stepper,node('p','cms-spec-caption','Min 18 °C · Max 25 °C'));
   const access=sample(interactions,'Door access state'),state=node('div','spazi-spec-door'),readout=node('strong','','Porta chiusa'),action=node('button','cms-spec-button cms-spec-button-outline','Simula apertura');let open=false;state.dataset.open='false';state.append(node('span','spazi-spec-ring','◉'),readout);readout.setAttribute('aria-live','polite');action.type='button';action.onclick=()=>{open=!open;state.dataset.open=String(open);readout.textContent=open?'Porta aperta':'Porta chiusa';action.textContent=open?'Simula chiusura':'Simula apertura'};access.append(state,action);
  }
  if(gb){
   const loading=grid(section(heading(8,'Loading & progress')));
   const pending=sample(loading,'Preview loading');
   const skeleton=node('div','gb-spec-skeleton');
   skeleton.setAttribute('aria-hidden','true');
   skeleton.append(node('i'),node('i'),node('i'));
   pending.append(skeleton,node('p','cms-spec-caption','Caricamento anteprima…'));
   const check=sample(loading,'Diagnostic in progress');
   const progress=node('progress','gb-spec-progress');progress.max=6;progress.value=4;
   progress.setAttribute('aria-label','Verifica diagnostica');
   check.append(node('strong','','Verifica in corso'),progress,node('span','cms-spec-caption','4 di 6 punti verificati'));
   const reading=sample(loading,'Waiting for data');
   reading.append(node('strong','','Temperatura Sala server'),node('span','cms-spec-waiting','—'),node('span','cms-spec-caption','In attesa di lettura'));
   const interactions=grid(section(heading(9,'Interactive patterns')));
   const lighting=sample(interactions,'Lighting dimmer');
   const field=node('label','gb-spec-control','Intensità plafoniere');
   const dimmer=node('input'),percent=node('output','','80%');
   dimmer.type='range';dimmer.min='0';dimmer.max='100';dimmer.value='80';
   dimmer.addEventListener('input',()=>{percent.value=dimmer.value+'%'});
   field.append(dimmer,percent);lighting.append(field);
   const climate=sample(interactions,'Setpoint confirmation');
   const applied=node('p','cms-spec-caption','Impostata · 22 °C');
   applied.setAttribute('aria-live','polite');
   const controls=node('div','gb-spec-actions'),confirm=node('div','gb-spec-control');
   const button=(name,variant='outline')=>{const el=node('button','cms-spec-button cms-spec-button-'+variant,name);el.type='button';return el};
   const edit=button('Modifica setpoint'),minus=button('−'),plus=button('+'),apply=button('Imposta','primary');
   const value=node('output','','22 °C'),question=node('p','cms-spec-caption'),no=button('No'),yes=button('Sì','primary');
   minus.setAttribute('aria-label','Riduci setpoint');plus.setAttribute('aria-label','Aumenta setpoint');
   controls.append(minus,value,plus,apply);const choices=node('div','gb-spec-actions');choices.append(no,yes);confirm.append(question,choices);
   let setpoint=22,draft=setpoint;
   const update=()=>{value.value=draft+' °C';minus.disabled=draft<=16;plus.disabled=draft>=30;apply.disabled=draft===setpoint};
   function show(active,next){for(const part of [edit,controls,confirm])part.hidden=part!==active;if(next)next.focus();}
   edit.onclick=()=>{draft=setpoint;update();show(controls,plus.disabled?minus:plus)};
   minus.onclick=()=>{draft--;update();if(minus.disabled)plus.focus()};
   plus.onclick=()=>{draft++;update();if(plus.disabled)minus.focus()};
   apply.onclick=()=>{question.textContent='Impostare a '+draft+' °C?';show(confirm,no)};
   no.onclick=()=>show(controls,apply);
   yes.onclick=()=>{setpoint=draft;applied.textContent='Impostata · '+setpoint+' °C';show(edit,edit)};
   climate.append(applied,edit,controls,confirm);show(edit);
  }
  if(spec.note)board.append(node('p','cms-spec-footnote',spec.note));
  content.append(board);
 }
 function nativeSpaziStyles(){
  if(document.getElementById('spazi-native-style'))return;
  const style=node('style');style.id='spazi-native-style';style.textContent=`
  .spazi-native-research,.spazi-native-flow{display:grid;gap:28px;min-width:0;color:var(--text,#f5f0e8);font:400 14px/1.5 'DM Sans',Arial,sans-serif}
  .spazi-shift{border:1px solid #38352e;background:#141414;padding:clamp(14px,2vw,26px);min-width:0}
  .spazi-shift-title{display:flex;align-items:baseline;flex-wrap:wrap;gap:10px 18px;color:#e8c547;font-size:clamp(18px,2vw,25px);margin:0 0 12px}
  .spazi-shift-title span{font:500 11px 'DM Sans',sans-serif;letter-spacing:.12em;color:#b5aea0}
  .spazi-research-scroll{overflow-x:auto;overscroll-behavior-x:contain;padding-bottom:8px;scrollbar-color:#827334 #1a1a1a}
  .spazi-research-table{width:100%;border-collapse:separate;border-spacing:5px;table-layout:fixed;text-align:left;color:#e7e1d8}
  .spazi-research-table th,.spazi-research-table td{padding:12px;vertical-align:top;border:1px solid #38352e;background:#1a1a1a;line-height:1.5;font-size:12px;font-weight:400;overflow-wrap:anywhere}
  .spazi-research-table thead th{background:#282318;border-color:#5b4c28;font-size:12px;color:#e8c547;font-weight:700}
  .spazi-research-table th:first-child{position:sticky;left:0;z-index:1;width:128px;background:#222;color:#e8c547;font-weight:700}
  .spazi-research-table tr[data-lane=pain] td{background:#281b1b;border-color:#4e3030;color:#f1c1ba}
  .spazi-research-table tr[data-lane=response] td{background:#1a2924;border-color:#364b40;color:#d1e7d7}
  .spazi-research-table tr[data-lane=pain] th{background:#35211f;color:#f0a397}
  .spazi-research-table tr[data-lane=response] th{background:#1e3229;color:#a4d2b0}
  .spazi-native-group{min-width:0;display:grid;gap:14px}
  .spazi-integration-note{padding:13px 17px;border:1px solid #514735;border-left:3px solid #e8c547;background:#171717;display:grid;gap:8px;font:400 13px/1.5 'DM Sans',sans-serif;color:#d1c9bd}
  .spazi-integration-note p{margin:0}.spazi-integration-sources{display:flex;flex-wrap:wrap;gap:8px 16px}.spazi-integration-sources a{color:#e8c547;text-decoration:underline;text-underline-offset:3px;font-size:12px}.spazi-integration-sources a:focus-visible{outline:2px solid #e8c547;outline-offset:3px}
  .spazi-standalone-example{border-top:1px solid #38352e;padding-top:24px;margin-top:4px}
  .spazi-group-label{font-size:12px;letter-spacing:.15em;text-transform:uppercase;color:#e8c547;margin:0;font-weight:700}
  .spazi-flow-row{display:grid;grid-template-columns:repeat(var(--columns),minmax(0,1fr));gap:25px;align-items:start;min-width:0;list-style:none;padding:0;margin:0;counter-reset:none}
  .spazi-node{position:relative;border:1px solid #3c3830;background:#151515;padding:14px;min-width:0;display:grid;gap:9px;border-top:2px solid #e8c547}
  .spazi-parallel-row .spazi-node:not(:last-child)::after{display:none!important}
  .spazi-node:not(:last-child)::after{content:'→';position:absolute;right:-22px;top:34px;color:#e8c547;font-weight:700;font-size:20px}
  .spazi-node-meta{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;color:#e8c547;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.075em}
  .spazi-actor{font-size:10px;letter-spacing:.05em;border:1px solid #4c4a40;color:#d8cfbd;padding:4px 7px;background:#24231f}
  .spazi-node h3{font-size:16px;line-height:1.3;margin:0;color:#f5f0e8}
  .spazi-node p{font-size:13px;color:#bfb8ab;line-height:1.5;margin:0}
  .spazi-crop-button{padding:0;background:none;border:0;display:grid;gap:8px;width:100%;cursor:zoom-in;justify-items:center;color:#e8c547;text-align:center;font:600 10px/1.5 'DM Sans',sans-serif;letter-spacing:.06em;text-transform:uppercase}
  .spazi-crop{display:block;width:100%;max-width:245px;position:relative;overflow:hidden;isolation:isolate;border-radius:9px;border:1px solid #514d45;background:#222}
  .spazi-report-callout{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;filter:drop-shadow(0 1px 2px #0004)}
  .spazi-crop img{position:absolute;display:block;height:auto!important;max-width:none!important;max-height:none!important;object-fit:initial!important}
  .spazi-crop-button:focus-visible{outline:2px solid #e8c547;outline-offset:3px}
  .spazi-connector{color:#e8c547;text-align:center;font-size:25px;line-height:1;margin:-10px 0}
  .spazi-native-branches{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  .spazi-native-branch{border:1px solid #484137;padding:14px;background:#101010;min-width:0}
  .spazi-native-branch .spazi-flow-row{gap:22px}
  @media(max-width:1100px){.spazi-flow-row{grid-template-columns:repeat(min(var(--columns),3),minmax(0,1fr))}.spazi-flow-row:has(.spazi-node:nth-child(4)) .spazi-node:nth-child(3)::after{content:'↓';top:auto;bottom:-25px;right:50%}.spazi-native-branches{grid-template-columns:1fr}}
  @media(max-width:700px){.spazi-flow-row{grid-template-columns:1fr;gap:28px}.spazi-node:not(:last-child)::after,.spazi-flow-row:has(.spazi-node:nth-child(4)) .spazi-node:nth-child(3)::after{content:'↓';top:auto;bottom:-26px;right:calc(50% - 8px)}.spazi-research-table th:first-child{width:105px}.spazi-node{padding:15px}.spazi-crop{max-width:270px}}

  .spazi-expand-flow{justify-self:start;background:transparent;color:#e8c547;border:1px solid #806b33;padding:9px 14px;border-radius:4px;font:650 13px/1.4 'DM Sans',sans-serif;cursor:pointer}
  .spazi-expand-flow:focus-visible,.spazi-expand-flow:hover{outline:2px solid #e8c547;outline-offset:2px}
  .spazi-branch-description{font:13px/1.45 'DM Sans',sans-serif;color:#bfb8ab;margin:0 0 8px}
  .spazi-routed-flow:not(.spazi-flow-compact) .spazi-native-branches{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}
  .spazi-routed-flow:not(.spazi-flow-compact) .spazi-native-branch:has(>.spazi-group-label){display:grid;gap:18px;align-content:start}
  .spazi-flow-dialog-stage{padding:24px;overflow:auto}.spazi-flow-dialog-stage .spazi-native-flow{max-width:1700px;margin:auto}
  .spazi-flow-compact .spazi-native-branches{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
  .spazi-flow-compact .spazi-flex-branch{display:grid;gap:13px;align-content:start}
  .spazi-flow-compact .spazi-flex-branch .spazi-native-group{gap:8px}
  .spazi-flow-compact .spazi-flex-branch .spazi-flow-row{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
  .spazi-flow-compact .spazi-flex-branch .spazi-node{padding:8px;gap:5px}
  .spazi-flow-compact .spazi-flex-branch .spazi-node h3{font-size:13px;line-height:1.25}
  .spazi-flow-compact .spazi-flex-branch .spazi-node p{font-size:11px;line-height:1.4}
  .spazi-flow-compact .spazi-flex-branch .spazi-actor{font-size:9px;padding:2px 4px}
  .spazi-flow-compact .spazi-flex-branch .spazi-crop{max-width:min(100%,calc(var(--crop-ratio,0.6)*185px));border-radius:6px}
  .spazi-flow-compact .spazi-flex-branch .spazi-crop-button{gap:4px;font-size:9px}
  .spazi-flow-compact .spazi-flex-branch .spazi-node:not(:last-child)::after{right:-13px;top:26px;font-size:13px}
  .spazi-flow-compact .spazi-flex-branch .spazi-connector{margin:0;font-size:20px}
  @media(max-width:1050px){.spazi-flow-compact .spazi-native-branches,.spazi-routed-flow:not(.spazi-flow-compact) .spazi-native-branches{grid-template-columns:1fr}}
  @media(max-width:700px){.spazi-flow-compact .spazi-flex-branch .spazi-flow-row{grid-template-columns:1fr;gap:24px}.spazi-flow-compact .spazi-flex-branch .spazi-node:not(:last-child)::after{top:auto;bottom:-20px;right:50%}.spazi-flow-dialog-stage{padding:12px}}
  `;document.head.append(style)
 }
 function nativeResearch(container,shifts){
  nativeSpaziStyles();const all=node('div','spazi-native-research');
  const lanes=[['guest','Guest experience'],['staff','Receptionist tasks'],['pain','Pain points'],['response','Design opportunities']];
  for(const shift of shifts){
   const section=node('section','spazi-shift'),h=node('h3','spazi-shift-title',shift.label);h.append(node('span','',shift.period));section.append(h);
   const scroller=node('div','spazi-research-scroll');scroller.tabIndex=0;scroller.setAttribute('role','region');scroller.setAttribute('aria-label',shift.label+' journey map; scroll horizontally if needed');
   const table=node('table','spazi-research-table');table.style.minWidth=(128+shift.stages.length*154)+'px';table.setAttribute('aria-label',shift.label);
   const thead=node('thead'),tr=node('tr');const corner=node('th','','Journey stage');corner.scope='col';tr.append(corner);for(const s of shift.stages){const th=node('th','',s.name);th.scope='col';tr.append(th)}thead.append(tr);table.append(thead);
   const body=node('tbody');for(const [key,label] of lanes){const row=node('tr');row.dataset.lane=key;const th=node('th','',label);th.scope='row';row.append(th);for(const s of shift.stages)row.append(node('td','',s[key]));body.append(row)}table.append(body);scroller.append(table);section.append(scroller);all.append(section)
  }container.append(all)
 }
 function nativeFlow(container,groups,media,options={}){
  nativeSpaziStyles();const compact=Boolean(options.compact),routed=Boolean(options.routed||compact);const all=node('div','spazi-native-flow'+(compact?' spazi-flow-compact':'')+(routed?' spazi-routed-flow':''));let count=0;
  const cropView=(n)=>{
   const crop=n.crop,src=url(crop.source,media);if(!src)return null;
   const [x,y,right,bottom]=crop.box,w=right-x,h=bottom-y,frame=node('span','spazi-crop'),button=node('button','spazi-crop-button'),im=node('img');
   button.type='button';button.setAttribute('aria-label','Enlarge screenshot: '+n.title);frame.style.aspectRatio=w+'/'+h;frame.style.setProperty('--crop-ratio',String(w/h));if(Number.isFinite(crop.maxHeight))frame.style.maxWidth='min(245px, '+Math.round(Math.max(180,Math.min(650,crop.maxHeight))*w/h)+'px)';im.alt=n.title+' — original prototype screenshot';im.loading='lazy';im.src=src;
   Object.assign(im.style,{width:(100*crop.width/w)+'%',left:(-100*x/w)+'%',top:(-100*y/h)+'%'});
   frame.append(im);
   if(['matteo-sent','nfc-toast'].includes(crop.callout)){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',crop.callout==='nfc-toast'?'0 0 618 1107':'0 0 624 1280');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','spazi-report-callout');svg.setAttribute('preserveAspectRatio','none');
    for(const [color,weight] of [['#25342d',12],['#e8c547',7]]){const path=document.createElementNS(ns,'path');path.setAttribute('d',crop.callout==='nfc-toast'?'M 601 294 C 603 332 582 351 545 369 M 562 350 L 545 369 L 571 374':'M 472 785 C 460 835 350 849 194 850 M 217 833 L 194 850 L 218 866');path.setAttribute('stroke',color);path.setAttribute('stroke-width',String(weight));path.setAttribute('fill','none');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path)}
    frame.append(svg);
   }
   button.append(frame,node('span','','Enlarge screenshot ↗'));
   button.addEventListener('click',()=>{if(!im.complete||!im.naturalWidth)return;try{const c=document.createElement('canvas'),sx=im.naturalWidth/crop.width,sy=im.naturalHeight/crop.height;c.width=Math.round(w*sx);c.height=Math.round(h*sy);c.getContext('2d').drawImage(im,x*sx,y*sy,w*sx,h*sy,0,0,c.width,c.height);zoomFlowImage(c.toDataURL('image/png'),n.title,button)}catch(e){zoomFlowImage(src,n.title,button)}});
   return button
  };
  function group(g,wide=false){const sec=node('section','spazi-native-group'+(g.standalone?' spazi-standalone-example':''));sec.append(node('h3','spazi-group-label',g.label));if(g.description)sec.append(node('p','spazi-branch-description',g.description));const list=node('ol','spazi-flow-row'+(wide?' spazi-flow-wide-row':'')+(g.parallel?' spazi-parallel-row':''));list.style.setProperty('--columns',String(Math.min(wide?6:4,g.nodes.length)));
   for(const n of g.nodes){const item=node('li','spazi-node'),head=node('div','spazi-node-meta');head.append(node('span','',String(++count).padStart(2,'0')));if(n.actor)head.append(node('span','spazi-actor',n.actor));item.append(head,node('h3','',n.title),node('p','',n.description));if(n.crop){const el=cropView(n);if(el)item.append(el)}list.append(item)}
   sec.append(list);return sec
  }
  for(const [i,g] of groups.entries()){if(g.restartNumbering)count=0;if(i>0&&!g.standalone)all.append(node('div','spazi-connector','↓'));if(g.branches){const block=node('section','spazi-native-group');block.append(node('h3','spazi-group-label',g.label));const pair=node('div','spazi-native-branches');for(const branch of g.branches){const border=node('div','spazi-native-branch');if(branch.subgroups){border.classList.add('spazi-flex-branch');border.append(node('h3','spazi-group-label',branch.label));if(branch.description)border.append(node('p','spazi-branch-description',branch.description));for(const [k,sub] of branch.subgroups.entries()){if(k)border.append(node('div','spazi-connector','↓'));border.append(group(sub))}}else border.append(group(branch));pair.append(border)}block.append(pair);all.append(block)}else all.append(group(g))}
  if(compact){const launch=node('button','spazi-expand-flow','Open full flow ↗');launch.type='button';launch.addEventListener('click',()=>{const dialog=node('dialog','cms-image-zoom spazi-flow-dialog');dialog.setAttribute('aria-label',options.title||'Full check-in flow');const header=node('div','cms-image-zoom-header'),title=node('strong','',options.title||'Full check-in flow'),actions=node('div','cms-image-zoom-actions'),close=node('button','','Close ×');close.type='button';close.addEventListener('click',()=>dialog.close());actions.append(close);header.append(title,actions);const stage=node('div','cms-image-zoom-stage spazi-flow-dialog-stage');nativeFlow(stage,groups,media,{routed:true});dialog.append(header,stage);document.body.append(dialog);dialog.addEventListener('close',()=>{dialog.remove();launch.focus()},{once:true});dialog.showModal();close.focus()});container.append(launch)}
  container.append(all)
 }
 function slide(project,s,media,i,nav={}){
  let el=node('div','slide'+(i===0?' slide-hero':''));
  el.append(node('div','slide-rule'));
  if(i===0&&!(project.connectHub&&s.chapter)){let back=node('a','back-link','← Back to Digital Products');back.href='/digital-products/';el.append(back);let tags=node('div','case-tags');project.tags.forEach((t,j)=>tags.append(node('span','case-tag'+(['parlor-case-study','spazi0-case-study'].includes(project.id)&&j>=2?' muted':''),t)));el.append(tags)}
  if(s.chapter&&nav.back){const back=node('button','cms-chapter-back',nav.backLabel||(project.id==='spazi0-case-study'?'← Spazi:0 overview':'← All case studies'));back.type='button';back.addEventListener('click',nav.back);el.append(back);}
  const eyebrowOnly=['parlor-case-study','gb-system-case-study','spazi0-case-study'].includes(project.id);
  if(eyebrowOnly){
   if(typeof s.label==='string'&&s.label.trim())el.append(node(i===0?'h1':'h2',(i===0?'case-title':'slide-heading')+' cms-study-heading cms-eyebrow-heading',s.label));
  }else{
   el.append(node('span','slide-label',s.label||('Slide '+(i+1))));
   if(typeof s.title==='string'&&s.title.trim())el.append(node(i===0?'h1':'h2',(i===0?'case-title':'slide-heading')+(s.layout?' cms-study-heading':''),s.title));
  }
  let content=node('div','cms-blocks'+(s.layout?' cms-study-content cms-study-'+s.layout:''));
  if(project.id==='spazi0-case-study'&&s.nativeResearch){blocks(content,s.blocks,media);nativeResearch(content,s.nativeResearch)}else if(project.id==='spazi0-case-study'&&s.nativeFlow){blocks(content,s.blocks,media);
  if(['compliance','host-channels'].includes(s.id)&&s.integrationNote){nativeSpaziStyles();const info=node('aside','spazi-integration-note');info.append(node('strong','spazi-group-label',s.integrationNote.title||'Integration options'),node('p','',s.integrationNote.text));const links=node('div','spazi-integration-sources');for(const source of s.integrationNote.sources||[]){if(!/^https:\/\/(?:alloggiatiweb\.poliziadistato\.it|(?:docs\.)?channex\.io|www\.mews\.com|support\.dayuse\.com)\//i.test(source.url))continue;const a=node('a','',source.label+' ↗');a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)}info.append(links);content.append(info)}
  nativeFlow(content,s.nativeFlow,media,{compact:s.compactFlow,title:s.label})}else if((s.layout==='design-system'||project.id==='spazi0-case-study')&&s.designSystem){designSystemBlocks(content,s.blocks,media,s.designSystem)}else if(s.layout==='split'&&s.blocks.some(b=>b.type==='text')&&s.blocks.some(b=>b.type!=='text')){
   const copy=node('div','cms-study-copy'),visual=node('div','cms-study-visual');blocks(copy,s.blocks.filter(b=>b.type==='text'),media);blocks(visual,s.blocks.filter(b=>b.type!=='text'),media,{checkoutCallout:project.id==='spazi0-case-study'&&s.id==='guest-departure',journeyRole:project.id==='spazi0-case-study'&&['guest-overview','host-overview'].includes(s.id)?s.chapter:null});content.append(copy,visual);
  }else if(s.layout==='flow')flowBlocks(content,s.blocks,media);else if(s.layout==='tree')treeBlocks(content,s.blocks,media);else if(s.layout==='journey')journeyBlocks(content,s.blocks,media);else blocks(content,s.blocks,media,{chatCallout:project.id==='spazi0-case-study'&&s.id==='guest-host'});
  if((project.id==='parlor-case-study'&&s.id==='parlor-hub')||(project.id==='gb-system-case-study'&&i===0)||(project.id==='spazi0-case-study'&&s.id==='opening')){
   for(const p of content.querySelectorAll('p.body-text')){
    const value=p.textContent;
    if(!/^(ROLE:|RESEARCH FOUNDATION:)\s/i.test(value))continue;
    const parts=value.split(/(ROLE:|STATUS:|RESEARCH FOUNDATION:)/gi);
    p.replaceChildren(...parts.map(part=>{
     if(!/^(ROLE:|STATUS:|RESEARCH FOUNDATION:)$/i.test(part))return document.createTextNode(part);
     const label=node('span','cms-role-status-label',part);label.style.color='var(--accent,#e8c547)';return label;
    }));
   }
  }
  if(project.id==='parlor-case-study'&&s.id==='reader-overview'){
   for(const p of content.querySelectorAll('p.body-text')){
    const match=p.textContent.match(/^(The challenge|Design priorities)(\r?\n)([\s\S]*)$/i);
    if(!match)continue;
    const label=node('span','cms-section-accent',match[1]);label.style.color='var(--accent,#e8c547)';
    p.replaceChildren(label,document.createTextNode(match[2]+match[3]));
   }
  }
  if(project.id==='parlor-case-study'&&s.id==='parlor-hub'){const stack=node('p','static-tech');stack.append(node('strong','','Technology stack: '),document.createTextNode(project.tech||''));content.append(stack);}
  if(project.id===window.PortfolioNRG?.id&&s.nrg){
   const component=PortfolioNRG.component(s,project,nav);
   if(component)content.append(component);
  }
  el.append(content);
  if(project.id==='gb-system-case-study'&&s.preview&&window.PortfolioGBGate){
   const preview=node('button','cms-chapter-back gb-case-preview-link','Open interactive preview ↗');
   preview.type='button';preview.addEventListener('click',()=>window.PortfolioGBGate.openPreview(s.preview,'GB System Connect',preview));
   el.append(preview);
  }
  if(project.id==='spazi0-case-study'&&s.researchTarget&&nav.hasTarget?.(s.researchTarget)){const research=node('button','spazi-research-link','View the Hotel Castello field research ↗');research.type='button';research.addEventListener('click',()=>nav.open?.(s.researchTarget));el.append(research)}
  if(Array.isArray(s.choices)&&s.choices.length){const grid=node('div','cms-choice-grid');for(const choice of s.choices){
   const resource=project.id==='parlor-case-study'&&choice.target==='parlor-design-system',spaziDesign=project.id==='spazi0-case-study'&&choice.target==='spazi-design-system',gbDesign=project.id==='gb-system-case-study'&&choice.target==='gb-component-library',wide=resource||spaziDesign||gbDesign;
   const btn=node(resource?'a':'button','cms-choice-card'+(wide?' cms-design-choice':''));
   if(resource)btn.href='/parlor-design-system/';else btn.type='button';
   const thumbnail=mediaElement('image',choice.image,media,choice.title);
   if(spaziDesign){const teaser=node('div','spazi-design-teaser');teaser.setAttribute('aria-hidden','true');const title=node('div','spazi-teaser-title','Spazi:0 / Design system');const swatches=node('div','spazi-teaser-swatches');for(const color of ['#f8f8f4','#1c211f','#25342d','#f79965','#e7eee6']){const patch=node('span');patch.style.background=color;swatches.append(patch)}const examples=node('div','spazi-teaser-examples');examples.append(node('span','spazi-teaser-primary','Accedi'),node('span','spazi-teaser-secondary','Gestisci prenotazione'));const status=node('span','spazi-teaser-status','● Porta aperta');teaser.append(title,swatches,examples,status);btn.append(teaser)}
   else if(thumbnail)btn.append(thumbnail);else btn.append(node('div','cms-choice-placeholder',resource?'Design system':'Case study'));
   const details=wide?node('div','cms-design-choice-copy'):btn;
   if(eyebrowOnly){
    if(choice.eyebrow?.trim())details.append(node('strong','cms-choice-title cms-choice-eyebrow-title',choice.eyebrow));
    else btn.setAttribute('aria-label',choice.title||'Explore case study');
   }else details.append(node('span','cms-choice-eyebrow',choice.eyebrow),node('strong','cms-choice-title',choice.title));
   details.append(node('span','cms-choice-description',choice.description),node('span','cms-choice-link',gbDesign?'Explore design system ↗':wide?'Explore interactive design system ↗':'Explore case study ↗'));
   if(wide)btn.append(details);
   if(!resource){btn.disabled=!nav.hasTarget?.(choice.target);btn.addEventListener('click',()=>nav.open?.(choice.target));}grid.append(btn);
  }el.append(grid);}
  return el;
 }
 return {get,seed,node,url,projectLink,applyFields,coverItems,isMockup,deviceMockup,openDevicePreview,mountPreviewFrame,mediaElement,blocks,slide};
})();



