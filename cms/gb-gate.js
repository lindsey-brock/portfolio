window.PortfolioGBGate=(()=>{
 const id='gb-system-case-study',link='/project/?id='+id;
 const connectLink=link+'&chapter=connect';
 const card={id,title:'GB SYSTEM',description:'Corporate website and smart building management platform for building automation, industrial monitoring and energy efficiency. Design and engineering from concept through interactive prototyping.',tech:'HTML · CSS · JavaScript · TypeScript · React · Node.js · Vite · Supabase · PostgreSQL · Docker · Modbus / MQTT (simulation) · KNX (planned integration)',tags:['Product Design','UX Engineering','Integrated Systems'],categories:['integrated-systems','web-design','brand-design-system'],status:'visible',layout:'wide',cover:{type:'none',url:''},gbPreviews:[{label:'Corporate website · desktop & mobile',preview:'website',value:'/cms/assets/gb/website-desktop.webp',mobile:'/cms/assets/gb/website-mobile.webp'},{label:'GB System Connect · smart building management app',preview:'connect',value:'/cms/assets/gb/connect-demo.webp'}],cardFields:[],slides:[]};
 const style=document.createElement('style');style.textContent='.gb-gate{box-sizing:border-box;width:min(92vw,480px);max-width:480px;border:1px solid #e8c547;background:#151515;color:#f5f0e8;padding:32px;position:fixed;inset:0;margin:auto;font:15px/1.6 "DM Sans",sans-serif;border-radius:6px}.gb-gate::backdrop{background:#000c}.gb-gate h2{font-size:30px;line-height:1.15;margin:0 0 14px}.gb-gate p{margin:0 0 18px;color:#c9c0b2}.gb-gate label{display:block;margin-bottom:6px;font-size:13px;color:#e8c547}.gb-gate input{background:#0c0c0c;color:#f5f0e8;border:1px solid #777;width:100%;padding:12px;font:inherit;margin-bottom:15px}.gb-gate input:focus-visible,.gb-gate button:focus-visible{outline:2px solid #e8c547;outline-offset:3px}.gb-actions{display:flex;justify-content:flex-end;gap:12px}.gb-gate button{padding:10px 16px;border:1px solid #e8c547;background:transparent;color:#e8c547;font:inherit;cursor:pointer}.gb-gate button[type=submit]{background:#e8c547;color:#111}.gb-gate .gb-error{color:#f5a5a5;font-size:13px;min-height:1.2em;margin:0 0 14px}';style.textContent+=` .gb-preview-dialog{position:fixed;inset:0;margin:auto;width:min(96vw,1500px);height:92dvh;max-width:none;max-height:none;padding:0;background:#101010;color:#f5f0e8;border:1px solid #e8c547;border-radius:7px;overflow:hidden}.gb-preview-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.gb-preview-dialog::backdrop{background:#000d}.gb-preview-header{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;gap:12px;border-bottom:1px solid #444;font:500 14px/1.4 'DM Sans',sans-serif}.gb-preview-header button{background:transparent;color:#e8c547;border:1px solid #e8c547;padding:8px 14px;cursor:pointer;font:inherit}.gb-preview-header button:focus-visible{outline:2px solid #e8c547;outline-offset:3px}.gb-preview-dialog iframe{width:100%;height:100%;min-height:0;border:0;background:#090611}
.gb-preview-stage,.gb-preview-panel{min-height:0;min-width:0;height:100%}.gb-preview-panel{display:grid;grid-template-rows:minmax(0,1fr)}.gb-preview-panel[hidden],.gb-preview-panel iframe[hidden]{display:none}
.gb-preview-views{display:flex;flex-wrap:wrap;gap:8px}.gb-preview-header .gb-preview-views button{border-color:#665a33}.gb-preview-header .gb-preview-views button[aria-pressed=true]{background:#e8c547;border-color:#e8c547;color:#101010}.gb-preview-header>button{flex:none}
@media(max-width:680px){.gb-preview-header{display:grid;grid-template-columns:1fr auto;gap:8px;padding:8px 12px}.gb-preview-views{grid-column:1/-1;grid-row:2}.gb-preview-header>button{grid-column:2;grid-row:1}}

.gb-preview-dialog iframe,.gb-preview-loading{grid-area:1/1;min-width:0}
.gb-preview-loading{display:grid;align-content:safe center;padding:5%;overflow:auto;min-height:0}
.gb-preview-loading .gb-wire{display:grid;grid-template-columns:1fr 1fr;gap:7%;align-items:center}
.gb-wire>div{display:grid;gap:clamp(10px,1.5vw,24px)}
.gb-wire .cms-skeleton-bar{height:clamp(10px,1vw,16px)}
.gb-wire .gb-big{height:clamp(32px,4vw,64px)}
.gb-wire .gb-short{width:46%}
.gb-wire .gb-form{border:1px solid #303030;border-radius:12px;padding:8%}
.gb-form .cms-skeleton-bar{height:clamp(28px,3vw,46px)}
.gb-wire .cms-skeleton-card{aspect-ratio:auto;min-height:0}.gb-wire .gb-monitor{height:clamp(160px,35dvh,440px);border:8px solid #303030;border-radius:9px}
.gb-wire .gb-phone{position:absolute;bottom:0;right:0;width:28%;height:80%;background:#232323;border:5px solid #393939;border-radius:14px}
.gb-wire .gb-devices{position:relative;padding:0 12% 6% 0}
@media(max-width:700px){.gb-preview-loading .gb-wire{grid-template-columns:1fr;gap:24px}.gb-wire .gb-monitor{height:26dvh}}
.gb-preview-note{align-self:center;text-align:center;padding:24px;color:#c9c0b2}@media(max-width:700px){.gb-preview-dialog{width:100vw;height:100dvh;border-radius:0}}`;document.head.append(style);
 async function load(connect){const r=await fetch('/api/gb-study'+(connect?'?scope=connect':''),{cache:'no-store',credentials:'same-origin'});if(!r.ok){const e=Error((await r.json().catch(()=>({}))).error||'Private case study unavailable.');e.status=r.status;throw e;}const data=await r.json();for(const name of Object.keys(data.media||{}))data.media[name]=new URL(data.media[name],location.origin).href;return data;}
 function prompt(){return new Promise(resolve=>{
  const dialog=document.createElement('dialog');dialog.className='gb-gate';dialog.setAttribute('aria-labelledby','gb-gate-title');
  dialog.innerHTML='<form><h2 id="gb-gate-title">GB System</h2><p>Enter the access password to explore the project.</p><label for="gb-password">Password</label><input id="gb-password" type="password" autocomplete="current-password" required maxlength="512"><p class="gb-error" role="alert"></p><div class="gb-actions"><button type="button" data-close>Cancel</button><button type="submit">Unlock</button></div></form>';
  const form=dialog.querySelector('form'),input=dialog.querySelector('input'),submit=dialog.querySelector('[type=submit]'),error=dialog.querySelector('.gb-error');
  const previous=document.activeElement;let accepted=false;
  dialog.addEventListener('close',()=>{dialog.remove();previous?.focus();resolve(accepted);});dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  form.addEventListener('submit',async e=>{e.preventDefault();submit.disabled=true;error.textContent='';try{
   const r=await fetch('/api/gb-study',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:input.value})});
   const response=await r.json();if(!r.ok)throw Error(response.error||'Unable to unlock.');accepted=true;input.value='';dialog.close();
  }catch(e){error.textContent=e.message;input.focus();}finally{submit.disabled=false;}});
  document.body.append(dialog);dialog.showModal();input.focus();
 });}
 // An accessible custom listbox matches the portfolio, not the operating system.
 // Keep the original select and its existing navigation listener as the source of truth.
 function enhancement(){
  const select=document.getElementById('page');if(!select||!select.options.length)return;
  const label=select.closest('label');if(!label)return;
  const root=document.createElement('div');root.className='gb-page-field';
  const caption=document.createElement('span');caption.id='gb-page-label';caption.textContent='Page';
  const picker=document.createElement('div');picker.className='gb-page-picker';
  const trigger=document.createElement('button');trigger.type='button';trigger.className='gb-page-trigger';trigger.id='gb-page-trigger';
  trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls','gb-page-list');trigger.setAttribute('aria-labelledby','gb-page-label gb-page-value');
  const text=document.createElement('span');text.id='gb-page-value';trigger.append(text);
  const arrow=document.createElement('span');arrow.className='gb-page-chevron';arrow.setAttribute('aria-hidden','true');trigger.append(arrow);
  const list=document.createElement('ul');list.id='gb-page-list';list.className='gb-page-list';list.hidden=true;list.setAttribute('role','listbox');list.setAttribute('aria-labelledby','gb-page-label');
  const items=[...select.options].map((option,i)=>{
   const item=document.createElement('li');item.className='gb-page-option';item.setAttribute('role','option');item.tabIndex=-1;item.id='gb-page-option-'+i;item.textContent=option.text;
   item.addEventListener('click',()=>choose(i));list.append(item);return item;
  });
  const sync=()=>{text.textContent=select.selectedOptions[0]?.text||'';items.forEach((item,i)=>item.setAttribute('aria-selected',String(i===select.selectedIndex)));};
  const focusAt=(i)=>{items.forEach((item,j)=>item.tabIndex=i===j?0:-1);items[i]?.focus();items[i]?.scrollIntoView({block:'nearest'});};
  const close=(restore=false)=>{list.hidden=true;trigger.setAttribute('aria-expanded','false');items.forEach(item=>item.tabIndex=-1);if(restore)trigger.focus();};
  function show(index=select.selectedIndex){list.hidden=false;trigger.setAttribute('aria-expanded','true');focusAt(Math.max(0,index));}
  function choose(i){select.selectedIndex=i;select.dispatchEvent(new Event('change',{bubbles:true}));sync();close(true);}
  trigger.addEventListener('click',()=>list.hidden?show():close(true));
  trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();show(e.key==='Home'?0:e.key==='End'?items.length-1:select.selectedIndex);}else if(e.key==='Escape'){close(true);}});
  list.addEventListener('keydown',e=>{
   const i=items.indexOf(document.activeElement);
   if(e.key==='Escape'){e.preventDefault();close(true);}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(i>=0)choose(i);}
   else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowDown'?Math.min(items.length-1,i+1):Math.max(0,i-1);focusAt(next);}
   else if(e.key==='Tab'){close(true);}
   else if(e.key.length===1&&!e.ctrlKey&&!e.altKey&&!e.metaKey){const next=items.findIndex((item,j)=>j!==i&&item.textContent.toLowerCase().startsWith(e.key.toLowerCase()));if(next>=0){e.preventDefault();focusAt(next);}}
  });
  document.addEventListener('pointerdown',e=>{if(!picker.contains(e.target))close();});
  select.addEventListener('change',sync);
  // Internal website links update the original select programmatically.
  document.getElementById('frame')?.addEventListener('load',()=>{sync();close();});
  window.addEventListener('message',()=>queueMicrotask(sync));
  window.addEventListener('blur',()=>close());
  picker.append(trigger,list);root.append(caption,picker);
  label.after(root);root.append(select);select.hidden=true;label.hidden=true;sync();
 }
 function styleWebsitePreview(html){
  const toolbarStyle='<style id="gb-portfolio-preview-toolbar">header label[hidden],#page[hidden],.gb-page-list[hidden]{display:none!important}.gb-page-field{display:flex;align-items:center;gap:8px;min-width:0;color:#f5f0e8}.gb-page-picker{position:relative;min-width:0;width:236px;max-width:calc(100vw - 90px)}.gb-page-picker .gb-page-trigger{width:100%;min-height:38px;display:flex;align-items:center;justify-content:space-between;gap:14px;background:#101010;border:1px solid rgba(245,240,232,.25);border-radius:0;padding:9px 14px 9px 16px;color:#f5f0e8;text-align:left;font:inherit;cursor:pointer}.gb-page-trigger:hover,.gb-page-trigger[aria-expanded=true]{border-color:#e8c547}.gb-page-trigger:focus-visible,.gb-page-option:focus-visible{outline:1px solid #e8c547;outline-offset:2px}#gb-page-value{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gb-page-chevron{flex:none;width:9px;height:9px;border-right:1.5px solid #e8c547;border-bottom:1.5px solid #e8c547;transform:rotate(45deg);margin-right:2px;margin-top:-4px}.gb-page-trigger[aria-expanded=true] .gb-page-chevron{transform:rotate(225deg);margin-top:4px}.gb-page-list{position:absolute;top:calc(100% + 5px);left:0;min-width:100%;width:max-content;max-width:min(310px,calc(100vw - 32px));max-height:min(340px,55dvh);overflow:auto;list-style:none;margin:0;padding:5px;background:#141414;box-shadow:0 12px 28px #000a;border:1px solid #e8c547;border-radius:0;z-index:50}.gb-page-option{padding:10px 14px;cursor:pointer;color:#f5f0e8;font:inherit;outline:none}.gb-page-option[aria-selected=true]{color:#e8c547;background:rgba(232,197,71,.10)}.gb-page-option:hover,.gb-page-option:focus{background:#e8c547;color:#101010}.gb-page-option:focus-visible{outline-offset:-2px}</style>';
  const script='<script>('+enhancement.toString()+')();<'+ '/script>';
  return html.replace(/<\/style>/i,m=>m+toolbarStyle).replace(/<\/html>\s*$/i,m=>script+m);
 }
 // The offline Connect prototype handles submit in JavaScript. Dispatch it
 // locally because the sandbox blocks native submissions before that event.
 function connectPreview(){
  document.addEventListener('click',event=>{
   const button=event.target.closest?.('button,input');
   if(event.defaultPrevented||button?.type!=='submit'||!button.form||button.disabled)return;
   const form=button.form;
   if(!form.querySelector('input[type="password"]'))return;
   event.preventDefault();
   if(form.reportValidity())form.dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:button}));
  });
 }
 function prepareConnect(html){
  const script='<script>('+connectPreview.toString()+')();<'+ '/script>';
  return html.replace(/<!doctype html>/i,m=>m+script);
 }
 async function previewContent(kind){
  if(!['website','connect','installer'].includes(kind))throw Error('Unknown preview.');
  // The Vercel preview deployment authentication cookie must travel on same-origin requests.
  // This does not require or test the separate GB case-study password.
  const r=await fetch('/api/gb-preview?view='+kind,{cache:'no-store',credentials:'same-origin'});
  const result=await r.json();
  if(!r.ok||typeof result.html!=='string')throw Error(result.error||'Interactive preview unavailable.');
  if(kind==='website')return styleWebsitePreview(result.html);
  return kind==='connect'?prepareConnect(result.html):result.html;
 }
 async function openPreview(kind,label,trigger){
  if(trigger.disabled)return;trigger.disabled=true;
  const dialog=document.createElement('dialog');dialog.className='gb-preview-dialog';dialog.setAttribute('aria-label',label);
  const top=document.createElement('div');top.className='gb-preview-header';
  const title=document.createElement('strong');title.textContent=label;
  const close=document.createElement('button');close.type='button';close.textContent='Close ×';
  const views=document.createElement('div');views.className='gb-preview-views';views.setAttribute('role','group');views.setAttribute('aria-label','Prototype view');
  const viewLabels={connect:'Client view',installer:'Installer view'};
  const controls={};
  if(kind!=='website'){
   for(const [view,name] of Object.entries(viewLabels)){
    const button=document.createElement('button');button.type='button';button.textContent=name;
    button.addEventListener('click',()=>select(view));controls[view]=button;views.append(button);
   }
  }
  top.append(title);if(views.childElementCount)top.append(views);top.append(close);
  const stage=document.createElement('div');stage.className='gb-preview-stage';
  dialog.append(top,stage);
  const panels=new Map();
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{dialog.remove();trigger.disabled=false;trigger.focus();},{once:true});
  document.body.append(dialog);dialog.showModal();close.focus();
  select(kind);

  function select(view){
   for(const [name,button] of Object.entries(controls))button.setAttribute('aria-pressed',String(name===view));
   for(const [name,panel] of panels)panel.hidden=name!==view;
   if(panels.has(view))return;
   const panel=document.createElement('div');panel.className='gb-preview-panel';panels.set(view,panel);stage.append(panel);
   loadView(view,panel);
  }
  async function loadView(view,panel){
   const note=document.createElement('div');note.className='gb-preview-loading';note.setAttribute('role','status');
   const name=viewLabels[view]||label;
   note.setAttribute('aria-label','Loading '+name);note.setAttribute('aria-busy','true');
  const bar='<div class="cms-skeleton-bar"></div>';
  const intro='<div><div class="cms-skeleton-bar gb-short"></div><div class="cms-skeleton-bar gb-big"></div>'+bar+bar+'</div>';
  const form='<div class="gb-form"><div class="cms-skeleton-bar gb-short"></div>'+bar.repeat(4)+'</div>';
  const devices='<div class="gb-devices"><div class="cms-skeleton-card gb-monitor"></div><div class="cms-skeleton-card gb-phone"></div></div>';
   note.innerHTML='<div class="gb-wire" aria-hidden="true">'+(view==='website'?devices+intro:intro+form)+'</div>';
   panel.append(note);
   try{
    const html=await previewContent(view);if(!dialog.open)return;
    const frame=document.createElement('iframe');frame.title=name;frame.referrerPolicy='no-referrer';
    // The installer needs native validation and submit events for its simulated forms.
    // The CSP below still blocks form navigation and network requests.
    frame.setAttribute('sandbox',view==='installer'?'allow-scripts allow-modals allow-forms':'allow-scripts allow-modals');
   const policy='<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; script-src &apos;unsafe-inline&apos; blob:; style-src &apos;unsafe-inline&apos;; img-src data: blob:; font-src data:; frame-src about: blob: data:; connect-src &apos;none&apos;; form-action &apos;none&apos;; object-src &apos;none&apos;; base-uri &apos;none&apos;">';
    frame.srcdoc=html.replace(/<!doctype html>/i,m=>m+policy);
    frame.hidden=true;
    frame.addEventListener('load',()=>{
     if(!dialog.open)return;
     frame.hidden=false;note.remove();
    },{once:true});
    panel.append(frame);
   }catch(err){
    if(!dialog.open)return;
    note.className='gb-preview-note';note.removeAttribute('aria-label');note.removeAttribute('aria-busy');note.textContent=err.message;
    const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';
    retry.addEventListener('click',()=>{note.remove();loadView(view,panel);},{once:true});note.append(' ',retry);
   }
  }
 }
 document.addEventListener('click',async e=>{const anchor=e.target.closest?.('a');if(!anchor||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(anchor.href,location.href);if(u.origin!==location.origin||u.pathname!=='/project/'||u.searchParams.get('id')!==id||location.pathname==='/project/')return;e.preventDefault();try{await load();location.assign(link);}catch(err){if(err.status!==401&&err.status!==503&&err.status!==404)return; if(await prompt())location.assign(link);}});
 return {id,connectLink,card,load,prompt,previewContent,openPreview};
})();
