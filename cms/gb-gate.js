window.PortfolioGBGate=(()=>{
 const id='gb-system-case-study',link='/project/?id='+id;
 const card={id,title:'GB SYSTEM',description:'Corporate website and smart building management platform for building automation, industrial monitoring and energy efficiency. Design and engineering from concept through interactive prototyping.',tech:'HTML · CSS · JavaScript · TypeScript · React · Node.js · Vite · Supabase · PostgreSQL · Docker · Modbus / MQTT (simulation) · KNX (planned integration)',tags:['Product Design','UX Engineering','Creative Direction','Integrated Systems'],categories:['platform'],status:'visible',layout:'wide',cover:{type:'none',url:''},gbPreviews:[{label:'Corporate website · desktop & mobile',preview:'website',value:'/cms/assets/gb/website-desktop.webp',mobile:'/cms/assets/gb/website-mobile.webp'},{label:'GB System Connect · smart building management app',preview:'connect',value:'/cms/assets/gb/connect-demo.webp'}],cardFields:[],slides:[]};
 const style=document.createElement('style');style.textContent='.gb-gate{box-sizing:border-box;width:min(92vw,480px);max-width:480px;border:1px solid #e8c547;background:#151515;color:#f5f0e8;padding:32px;position:fixed;inset:0;margin:auto;font:15px/1.6 "DM Sans",sans-serif;border-radius:6px}.gb-gate::backdrop{background:#000c}.gb-gate h2{font-size:30px;line-height:1.15;margin:0 0 14px}.gb-gate p{margin:0 0 18px;color:#c9c0b2}.gb-gate label{display:block;margin-bottom:6px;font-size:13px;color:#e8c547}.gb-gate input{background:#0c0c0c;color:#f5f0e8;border:1px solid #777;width:100%;padding:12px;font:inherit;margin-bottom:15px}.gb-gate input:focus-visible,.gb-gate button:focus-visible{outline:2px solid #e8c547;outline-offset:3px}.gb-actions{display:flex;justify-content:flex-end;gap:12px}.gb-gate button{padding:10px 16px;border:1px solid #e8c547;background:transparent;color:#e8c547;font:inherit;cursor:pointer}.gb-gate button[type=submit]{background:#e8c547;color:#111}.gb-gate .gb-error{color:#f5a5a5;font-size:13px;min-height:1.2em;margin:0 0 14px}';style.textContent+=` .gb-preview-dialog{position:fixed;inset:0;margin:auto;width:min(96vw,1500px);height:92dvh;max-width:none;max-height:none;padding:0;background:#101010;color:#f5f0e8;border:1px solid #e8c547;border-radius:7px;overflow:hidden}.gb-preview-dialog[open]{display:grid;grid-template-rows:auto minmax(0,1fr)}.gb-preview-dialog::backdrop{background:#000d}.gb-preview-header{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;gap:12px;border-bottom:1px solid #444;font:500 14px/1.4 'DM Sans',sans-serif}.gb-preview-header button{background:transparent;color:#e8c547;border:1px solid #e8c547;padding:8px 14px;cursor:pointer;font:inherit}.gb-preview-header button:focus-visible{outline:2px solid #e8c547;outline-offset:3px}.gb-preview-dialog iframe{width:100%;height:100%;min-height:0;border:0;background:#090611}.gb-preview-note{align-self:center;text-align:center;padding:24px;color:#c9c0b2}@media(max-width:700px){.gb-preview-dialog{width:100vw;height:100dvh;border-radius:0}}`;document.head.append(style);
 async function load(){const r=await fetch('/api/gb-study',{cache:'no-store',credentials:'same-origin'});if(!r.ok){const e=Error((await r.json().catch(()=>({}))).error||'Private case study unavailable.');e.status=r.status;throw e;}const data=await r.json();for(const name of Object.keys(data.media||{}))data.media[name]=new URL(data.media[name],location.origin).href;return data;}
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
 // Retain the platform's native select popup and keyboard/touch semantics. Only
 // the select's closed appearance is styled to align with the preview toolbar.
 function styleWebsitePreview(html){
  const toolbarStyle='<style id="gb-portfolio-preview-toolbar">header label{display:inline-flex;align-items:center;gap:8px;min-width:0}select#page{color-scheme:dark;appearance:none;-webkit-appearance:none;-moz-appearance:none;background-color:#222;border:1px solid #626262;border-radius:6px;color:#eee;padding:9px 36px 9px 12px;max-width:min(100%,300px);cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M3.5 6l4.5 4.5L12.5 6%27 fill=%27none%27 stroke=%27%23eee%27 stroke-width=%271.5%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E");background-repeat:no-repeat;background-size:16px 16px;background-position:right 12px center}select#page option{background:#222;color:#eee}select#page:hover{border-color:#8b8b8b}select#page:focus-visible{outline:2px solid #e8c547;outline-offset:3px}@media(max-width:500px){header label{max-width:100%}select#page{max-width:calc(100vw - 88px)}}</style>';
  return html.replace(/<\/style>/i, m=>m+toolbarStyle);
 }
 async function previewContent(kind){
  if(!['website','connect'].includes(kind))throw Error('Unknown preview.');
  // The Vercel preview deployment authentication cookie must travel on same-origin requests.
  // This does not require or test the separate GB case-study password.
  const r=await fetch('/api/gb-preview?view='+kind,{cache:'no-store',credentials:'same-origin'});
  const result=await r.json();
  if(!r.ok||typeof result.html!=='string')throw Error(result.error||'Interactive preview unavailable.');
  return kind==='website'?styleWebsitePreview(result.html):result.html;
 }
 async function openPreview(kind,label,trigger){
  if(trigger.disabled)return;trigger.disabled=true;
  const dialog=document.createElement('dialog');dialog.className='gb-preview-dialog';dialog.setAttribute('aria-label',label);
  const top=document.createElement('div');top.className='gb-preview-header';const title=document.createElement('strong');title.textContent=label;
  const close=document.createElement('button');close.type='button';close.textContent='Close ×';top.append(title,close);
  const note=document.createElement('p');note.className='gb-preview-note';note.setAttribute('role','status');note.textContent='Loading interactive preview…';
  dialog.append(top,note);
  close.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();trigger.focus();});
  document.body.append(dialog);dialog.showModal();close.focus();
  try{
   const html=await previewContent(kind);if(!dialog.open)return;
   const frame=document.createElement('iframe');frame.title=label;frame.referrerPolicy='no-referrer';frame.setAttribute('sandbox','allow-scripts allow-modals');
   // Sandbox has an opaque origin; the nested demo cannot access portfolio cookies or APIs.
   const policy='<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; script-src &apos;unsafe-inline&apos; blob:; style-src &apos;unsafe-inline&apos;; img-src data: blob:; font-src data:; frame-src about: blob: data:; connect-src &apos;none&apos;; form-action &apos;none&apos;; object-src &apos;none&apos;; base-uri &apos;none&apos;">';
   frame.srcdoc=html.replace(/<!doctype html>/i,m=>m+policy);note.replaceWith(frame);
  }catch(err){note.textContent=err.message;}
  finally{trigger.disabled=false;}
 }
 document.addEventListener('click',async e=>{const anchor=e.target.closest?.('a');if(!anchor||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(anchor.href,location.href);if(u.origin!==location.origin||u.pathname!=='/project/'||u.searchParams.get('id')!==id||location.pathname==='/project/')return;e.preventDefault();try{await load();location.assign(link);}catch(err){if(err.status!==401&&err.status!==503&&err.status!==404)return; if(await prompt())location.assign(link);}});
 return {id,card,load,prompt,previewContent,openPreview};
})();
