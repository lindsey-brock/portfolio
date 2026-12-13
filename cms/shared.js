window.PortfolioCMS=(()=>{
 let payload;
 const node=(tag,cls,txt)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 const get=async()=>{if(!payload){const r=await fetch('/api/cms?action=public',{cache:'no-store'});if(!r.ok)throw Error('Portfolio content unavailable');payload=await r.json()}return payload};
 const seed=async()=>{const r=await fetch('/cms/seed.json');if(!r.ok)throw Error('Templates unavailable');return r.json()};
 const url=(value,media)=>{let s=media?.[value]||value||'';return /^(https:\/\/|blob:)/i.test(s)?s:''};
 const projectLink=p=>p.legacy&&p.slides.some(s=>Number.isInteger(s.legacyIndex))?'/'+p.id+'/':'/project/?id='+encodeURIComponent(p.id);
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
 function mediaElement(type,value,media,caption=''){
  let src=url(value,media);if(!src)return null;
  let el=node(type==='image'?'img':type==='video'?'video':'iframe','cms-media');
  el.src=src;if(type==='image'){el.alt=caption||'Project visual';el.loading='lazy'}else if(type==='video'){el.controls=true;el.playsInline=true;el.preload='metadata'}else{el.title=caption||'Project preview';el.loading='lazy';el.allowFullscreen=true;el.referrerPolicy='no-referrer'}
  return el;
 }
 function blocks(container,arr,media){
  for(const b of arr||[]){if(b.type==='text'){const p=node('p','body-text',b.value);p.style.whiteSpace='pre-line';container.append(p)}else{const el=mediaElement(b.type,b.value,media,b.caption);if(!el)continue;const f=node('figure','cms-figure');f.append(el);if(b.caption)f.append(node('figcaption','body-text',b.caption));container.append(f)}}
 }
 function slide(project,s,media,i){let el=node('div','slide'+(i===0?' slide-hero':''));el.append(node('div','slide-rule'));if(i===0){let back=node('a','back-link','← Back to work');back.href='/#work';el.append(back);let tags=node('div','case-tags');project.tags.forEach(t=>tags.append(node('span','case-tag',t)));el.append(tags)}el.append(node('span','slide-label',s.label||('Slide '+(i+1))));el.append(node(i===0?'h1':'h2',i===0?'case-title':'slide-heading',s.title||project.title));let content=node('div','cms-blocks');blocks(content,s.blocks,media);el.append(content);return el}
 return {get,seed,node,url,projectLink,applyFields,coverItems,mediaElement,blocks,slide};
})();
