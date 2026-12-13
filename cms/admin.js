(()=>{
 const C=PortfolioCMS,$=id=>document.getElementById(id),n=C.node;
 let projects=[],revision=0,selected=null,dirty=false,media={},uploads=0,saving=false,signingOut=false,editVersion=0,saveBlocked=false,saveError='';
 const notice=(msg,error=false)=>{const el=$('notice');el.textContent=msg;el.className='active'+(error?' error':'')};
 async function api(action,method='GET',body){const r=await fetch('/api/cms?action='+action,{method,credentials:'same-origin',headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});const j=await r.json().catch(()=>({error:'Unexpected server response'}));if(!r.ok){const err=Error(j.error||'Request failed');err.status=r.status;throw err;}return j;}
 function updateSaveStatus(){
  const status=$('saveStatus');
  const state=saveBlocked||saveError?'error':saving||uploads?'saving':dirty?'pending':'saved';
  const message=saveBlocked?saveError:uploads?'Uploading media…':saving?'Saving…':saveError|| (dirty?'Unsaved changes · autosave enabled':'All changes saved');
  if(status.textContent!==message)status.textContent=message;
  status.dataset.state=state;
  $('save').disabled=!!(saving||uploads||signingOut||saveBlocked);
  $('save').textContent=saving?'Saving…':'Save changes';
  $('logout').disabled=!!(saving||uploads||signingOut);
 }
 function change(){dirty=true;editVersion++;if(!saveBlocked)saveError='';updateSaveStatus();}
 function updateVisibility(){
  const p=projects.find(p=>p.id===selected),toggle=$('visibilityToggle');
  toggle.hidden=!p;
  if(p){const visible=p.status==='visible';toggle.setAttribute('aria-checked',String(visible));$('visibilityLabel').textContent=visible?'Visible':'Hidden';}
 }
 async function saveChanges(manual=false){
  if($('app').hidden||saving||uploads||signingOut||saveBlocked||(!dirty&&!manual))return;
  const savedVersion=editVersion;
  saving=true;saveError='';updateSaveStatus();
  try{
   const r=await api('admin','PUT',{projects,revision});
   revision=r.revision;dirty=editVersion!==savedVersion;
   if(manual&&!dirty)notice('Saved. Your portfolio is updated.');
  }catch(err){
   dirty=true;saveBlocked=[401,403,409].includes(err.status);
   saveError=(err.status===409?'Changes conflict. Reload to resolve.':err.status===401||err.status===403?'Session expired. Sign in again.':('Not saved: '+err.message));
   if(manual||saveBlocked)notice(saveError,true);
  }finally{saving=false;updateSaveStatus();}
 }
 function button(text,fn,cls){const b=n('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
 function field(label,value,fn,type='text'){const l=n('label','',label),i=n(type==='textarea'?'textarea':'input');if(type!=='textarea')i.type=type;i.value=value??'';i.addEventListener('input',()=>{fn(i.value);change()});l.append(i);return l;}
 function select(label,value,options,fn){let l=n('label','',label),el=n('select');for(const [v,t] of options){const o=n('option','',t);o.value=v;el.append(o)}el.value=value;el.onchange=()=>{fn(el.value);change()};l.append(el);return l;}
 function section(label){let f=n('fieldset');f.append(n('legend','',label));return f;}
 function move(array,i,delta){let j=i+delta;if(j<0||j>=array.length)return;[array[i],array[j]]=[array[j],array[i]];change();render()}
 function mediaField(label,obj,key,type,onRemove,removeLabel='Remove media'){const box=n('div','block');box.append(field(label,obj[key],v=>obj[key]=v));let preview=n('div');const el=C.mediaElement(type==='embed'?'embed':type==='video'?'video':'image',obj[key],media);if(el){el.className='media-preview';preview.append(el);box.append(preview)}if(onRemove){const actions=n('div','controls');actions.append(button(removeLabel,()=>{if(uploads){notice('Wait for uploads to finish.');return}onRemove();change();render()},'danger'));if(!obj[key])actions.append(n('small','',type==='embed'?'No media selected. Enter a new URL to restore it.':'No media selected. Enter a new URL or upload a replacement.'));box.append(actions)}if(type==='embed')return box;
 const upload=n('input');upload.type='file';upload.accept=type==='video'?'video/mp4,video/webm,video/quicktime':'image/jpeg,image/png,image/webp,image/gif,image/avif';upload.setAttribute('aria-label','Upload '+label);upload.onchange=async()=>{const file=upload.files[0];if(!file)return;upload.disabled=true;uploads++;updateSaveStatus();notice('Uploading '+file.name+'…');try{const signed=await api('upload','POST',{type:file.type,size:file.size});const form=new FormData();form.append('cacheControl','3600');form.append('',file);const res=await fetch(signed.url,{method:'PUT',body:form});if(!res.ok)throw Error('Upload failed ('+res.status+')');obj[key]=signed.value;media[signed.value]=URL.createObjectURL(file);change();render();notice('Upload complete. Autosave will save your changes.')}catch(e){notice(e.message,true)}finally{uploads--;updateSaveStatus();upload.disabled=false}};box.append(upload,n('small','','Upload directly to private storage (up to 50 MB), or paste an HTTPS media URL.'));return box;}
 const blankSlide=()=>({id:crypto.randomUUID(),label:'New slide',title:'',fields:[],blocks:[]});
 const blankProject=()=>({id:'project-'+crypto.randomUUID().slice(0,8),legacy:false,title:'Untitled project',description:'',tech:'',tags:[],categories:['platform'],status:'hidden',layout:'split',cover:{type:'none',url:''},cardFields:[],slides:[blankSlide()]});
 function renderList(){let list=$('list');list.replaceChildren();projects.forEach((p,i)=>{let row=n('div','project-row'+(p.id===selected?' selected':''));let b=button(p.title,()=>{selected=p.id;render()});b.append(n('small','',p.status==='visible'?'Visible':'Hidden'));row.append(b,button('↑',()=>move(projects,i,-1)),button('↓',()=>move(projects,i,1)));list.append(row)})}
 function render(){renderList();updateVisibility();const editor=$('editor');editor.replaceChildren();let p=projects.find(p=>p.id===selected);if(!p){$('heading').textContent='Select a project';return}$('heading').textContent=p.title;
 const general=section('Project card');general.append(field('Title',p.title,v=>{p.title=v;$('heading').textContent=v;renderList()}),field('Description',p.description,v=>p.description=v,'textarea'),field('Technology / tools',p.tech,v=>p.tech=v,'textarea'),field('Tags (comma-separated)',p.tags.join(', '),v=>p.tags=v.split(',').map(x=>x.trim()).filter(Boolean)),field('Filter categories (comma-separated: data-viz, editorial, civic, science, platform)',p.categories.join(', '),v=>p.categories=v.split(',').map(x=>x.trim()).filter(Boolean)));
 general.append(select('Card layout',p.layout,[['split','Split image / text'],['wide','Full-width media']],v=>p.layout=v));
 if(!p.legacy)general.append(field('Project URL slug',p.id,v=>{p.id=v;selected=v;renderList()}));
 general.append(select('Cover media override',p.cover.type,[['none','Original / none'],['image','Image'],['video','Video'],['embed','Embedded preview']],v=>{p.cover.type=v;render()}));
 if(p.cover.type!=='none')general.append(mediaField('Cover URL',p.cover,'url',p.cover.type,()=>{p.cover.type='none';p.cover.url=''},'Remove override'));else for(const f of p.cardFields)general.append(mediaField(f.label||'Existing cover media',f,'value',f.tag==='iframe'?'embed':f.tag==='video'||f.tag==='source'?'video':'image',()=>{f.value=''}));
 for(const f of p.modalFields||[])general.append(mediaField(f.label,f,'value','embed',()=>{f.value=''}));
 if(p.status==='visible') {const link=n('a','', 'Open current published project');link.href=C.projectLink(p);link.target='_blank';link.rel='noopener';general.append(link)}
 editor.append(general);
 const slides=section('Case study slides');slides.append(n('small','','Existing slide layouts are preserved. Edit individual content fields or add new text and media blocks. Changes take effect after saving.'));
 p.slides.forEach((s,i)=>{let d=n('details','slide-editor');let title=n('summary','',String(i+1).padStart(2,'0')+' — '+(s.label||'Slide'));d.append(title);let fields=n('div','fields');let controls=n('div','controls');controls.append(button('Move up',()=>move(p.slides,i,-1)),button('Move down',()=>move(p.slides,i,1)),button('Delete slide',()=>{if(confirm('Remove this slide?')){p.slides.splice(i,1);change();render()}},'danger'));fields.append(controls);
 fields.append(field('Editor label',s.label,v=>{s.label=v;title.textContent=String(i+1).padStart(2,'0')+' — '+v}));if(!Number.isInteger(s.legacyIndex))fields.append(field('Slide heading',s.title,v=>s.title=v));
 for(const f of s.fields){if(f.kind==='media')fields.append(mediaField(f.label||'Media URL',f,'value',f.tag==='iframe'?'embed':f.tag==='video'||f.tag==='source'?'video':'image'));else fields.append(field(f.label||'Text',f.value,v=>f.value=v,f.value.length>70?'textarea':'text'))}
 s.blocks.forEach((b,j)=>{let block=n('div','block'),c=n('div','controls');c.append(button('↑',()=>move(s.blocks,j,-1)),button('↓',()=>move(s.blocks,j,1)),button('Remove block',()=>{s.blocks.splice(j,1);change();render()},'danger'));block.append(n('small','',b.type.toUpperCase()),c);if(b.type==='text')block.append(field('Text',b.value,v=>b.value=v,'textarea'));else block.append(mediaField('Media URL',b,'value',b.type),field('Caption',b.caption,v=>b.caption=v));fields.append(block)});
 const add=n('div','controls');for(const type of ['text','image','video','embed'])add.append(button('+ '+type,()=>{s.blocks.push({type,value:'',caption:''});change();render();document.querySelectorAll('.slide-editor')[i].open=true}));fields.append(add);d.append(fields);slides.append(d)});
 slides.append(button('Add slide',()=>{p.slides.push(blankSlide());change();render();document.querySelectorAll('.slide-editor')[p.slides.length-1].open=true},'primary'));editor.append(slides);
 if(!p.legacy)editor.append(button('Delete project',()=>{if(confirm('Delete this project from the CMS?')){projects.splice(projects.indexOf(p),1);selected=projects[0]?.id;change();render()}},'danger'));
 }
 async function load(){const r=await api('admin');projects=r.projects;revision=r.revision;media=r.media||{};selected=projects[0]?.id;dirty=false;editVersion=0;saveBlocked=false;saveError='';updateSaveStatus();$('login').hidden=true;$('app').hidden=false;$('logout').hidden=false;render()}
 $('loginForm').onsubmit=async e=>{e.preventDefault();const btn=e.target.querySelector('button');btn.disabled=true;try{const body=Object.fromEntries(new FormData(e.target));await api('login','POST',body);e.target.reset();await load();notice('Signed in.')}catch(err){notice(err.message,true)}finally{btn.disabled=false}};
 $('save').onclick=()=>saveChanges(true);
 $('visibilityToggle').onclick=()=>{const p=projects.find(p=>p.id===selected);if(!p)return;p.status=p.status==='visible'?'hidden':'visible';change();updateVisibility();renderList();};
 setInterval(()=>{if(dirty&&!saveBlocked)saveChanges();},5000);
 $('add').onclick=()=>{const p=blankProject();projects.push(p);selected=p.id;change();render()};
 $('logout').onclick=async()=>{if(saving||uploads||signingOut)return;if(dirty&&!confirm('Discard unsaved changes?'))return;signingOut=true;updateSaveStatus();try{await api('logout','POST');projects=[];dirty=false;saveBlocked=false;saveError='';$('login').hidden=false;$('app').hidden=true;$('logout').hidden=true;notice('Signed out.')}catch(err){notice(err.message,true)}finally{signingOut=false;updateSaveStatus()}};
 window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
 load().catch(err=>{if(!err.message.includes('Sign in first'))notice(err.message,true)});
})();
