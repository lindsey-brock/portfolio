(()=>{
 const C=PortfolioCMS,$=id=>document.getElementById(id),n=C.node;
 const mediaDrafts=new WeakMap();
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
 function mediaField(label,obj,key,type,onRemove,removeLabel='Remove media',onEdit=()=>{},presentation=null){const box=n('div','block');box.append(field(label,obj[key],v=>{obj[key]=v;onEdit()}));let preview=n('div','media-preview-wrap');const updatePreview=()=>{preview.replaceChildren();const mockup=C.isMockup(type),el=mockup?C.deviceMockup(type,obj[key],media,presentation?.label,()=>presentation?.previewUrl):C.mediaElement(type==='embed'?'embed':type==='video'?'video':'image',obj[key],media);if(el){if(!mockup)el.className='media-preview';if(presentation&&!mockup){el.style.objectFit=presentation.fit;el.style.aspectRatio=({'wide':'16 / 9','square':'1 / 1','portrait':'3 / 4','auto':'auto'})[presentation.ratio];el.style.height=presentation.ratio==='auto'?'':'auto';}preview.append(el)}};updatePreview();box.append(preview);if(presentation)box.firstChild.lastChild.addEventListener('change',updatePreview);if(onRemove){const actions=n('div','controls');actions.append(button(removeLabel,()=>{if(uploads){notice('Wait for uploads to finish.');return}onRemove();change();render()},'danger'));if(!obj[key])actions.append(n('small','',type==='embed'?'No media selected. Enter a new URL to restore it.':'No media selected. Enter a new URL or upload a replacement.'));box.append(actions)}if(type==='embed'||C.isMockup(type))return box;
 const upload=n('input');upload.type='file';upload.accept=type==='video'?'video/mp4,video/webm,video/quicktime':'image/jpeg,image/png,image/webp,image/gif,image/avif';upload.setAttribute('aria-label','Upload '+label);upload.onchange=async()=>{const file=upload.files[0];if(!file)return;upload.disabled=true;uploads++;updateSaveStatus();notice('Uploading '+file.name+'…');try{const signed=await api('upload','POST',{type:file.type,size:file.size});const form=new FormData();form.append('cacheControl','3600');form.append('',file);const res=await fetch(signed.url,{method:'PUT',body:form});if(!res.ok)throw Error('Upload failed ('+res.status+')');obj[key]=signed.value;onEdit();media[signed.value]=URL.createObjectURL(file);change();render();notice('Upload complete. Autosave will save your changes.')}catch(e){notice(e.message,true)}finally{uploads--;updateSaveStatus();upload.disabled=false}};box.append(upload,n('small','','Upload directly to private storage (up to 50 MB), or paste an HTTPS media URL.'));return box;}
 function coverEditor(p){
  const box=n('div','cover-editor');box.append(n('h3','','Cover media'),n('small','','Add and arrange images, videos or embedded websites shown on your project card. Labels are optional and appear underneath the media.'));
  const items=p.coverItems||mediaDrafts.get(p)||C.coverItems(p);mediaDrafts.set(p,items);
  const persist=()=>{p.coverItems=items;p.coverArrangement=p.coverArrangement||'grid';p.cover={type:'none',url:''};p.cardFields=[];p.modalFields=[];};
  const edit=(fn,rerender=false)=>{if(uploads&&rerender){notice('Wait for uploads to finish.');return}fn();persist();change();if(rerender)render()};
  if(items.length>1)box.append(select('Media arrangement',p.coverArrangement||'grid',[['grid','Side by side / grid'],['stack','Stack vertically']],v=>{p.coverArrangement=v;persist()}));
  items.forEach((item,i)=>{
   const block=n('div','block cover-item'),head=n('div','cover-item-head'),title=n('div','cover-item-title',item.label||'Media '+(i+1)),controls=n('div','controls');
   const up=button('↑',()=>edit(()=>{[items[i-1],items[i]]=[items[i],items[i-1]]},true)),down=button('↓',()=>edit(()=>{[items[i+1],items[i]]=[items[i],items[i+1]]},true));up.disabled=i===0;down.disabled=i===items.length-1;up.setAttribute('aria-label','Move media up');down.setAttribute('aria-label','Move media down');
   controls.append(up,down,button('Remove media',()=>edit(()=>items.splice(i,1),true),'danger'));head.append(title,controls);block.append(head);
   block.append(field('Media label (optional)',item.label,v=>{item.label=v;title.textContent=v||'Media '+(i+1);persist()}));
   const row=n('div',C.isMockup(item.type)?'':'grid2');row.append(select('Media type',item.type,[['image','Image'],['video','Video'],['embed','Embedded website (iframe)'],['desktop-mockup','Embedded desktop mockup'],['mobile-mockup','Embedded mobile mockup']],v=>{if(uploads){render();return}item.type=v;persist();render()}));if(!C.isMockup(item.type))row.append(select('Image / video fit',item.fit,[['contain','Fit entire media'],['cover','Fill / crop']],v=>{item.fit=v;persist();render()}));block.append(row);
   if(!C.isMockup(item.type))block.append(select('Aspect ratio',item.ratio,[['auto','Automatic'],['wide','Landscape (16:9)'],['square','Square (1:1)'],['portrait','Portrait (3:4)']],v=>{item.ratio=v;persist();render()}));
   if(C.isMockup(item.type))block.append(n('small','','Enter an HTTPS website or prototype URL. Clicking the mockup opens an interactive modal with Mobile / Desktop switching. The device determines the frame aspect ratio.'));
   block.append(mediaField('Media URL',item,'value',item.type,undefined,undefined,persist,item));
   if(item.previewUrl!==undefined){const expanded=n('div','block');expanded.append(field(C.isMockup(item.type)?'Alternate expanded preview URL (optional)':'Expanded preview URL (optional iframe)',item.previewUrl,v=>{item.previewUrl=v;persist()}),button('Remove expanded preview',()=>edit(()=>delete item.previewUrl,true),'danger'));block.append(expanded)}else block.append(button(C.isMockup(item.type)?'Use alternate expanded URL':'Add expanded preview',()=>edit(()=>{item.previewUrl=''},true)));
   box.append(block);
  });
  if(!items.length)box.append(n('p','','No cover media. The card will display its text only.'));
  const add=button('+ Add media',()=>edit(()=>items.push({type:'image',value:'',label:'',fit:'contain',ratio:'auto'}),true),'primary');add.disabled=items.length>=24;box.append(add);return box;
 }
 const blankSlide=()=>({id:crypto.randomUUID(),label:'New slide',title:'',fields:[],blocks:[]});
 const blankProject=()=>({id:'project-'+crypto.randomUUID().slice(0,8),legacy:false,title:'Untitled project',description:'',tech:'',tags:[],categories:['platform-architecture'],status:'hidden',layout:'split',cover:{type:'none',url:''},cardFields:[],coverItems:[],coverArrangement:'grid',slides:[blankSlide()]});
 function renderList(){let list=$('list');list.replaceChildren();projects.forEach((p,i)=>{let row=n('div','project-row'+(p.id===selected?' selected':''));let b=button(p.title,()=>{selected=p.id;render()});b.append(n('small','',p.status==='visible'?'Visible':'Hidden'));row.append(b,button('↑',()=>move(projects,i,-1)),button('↓',()=>move(projects,i,1)));list.append(row)})}
 function render(){renderList();updateVisibility();const editor=$('editor');editor.replaceChildren();let p=projects.find(p=>p.id===selected);if(!p){$('heading').textContent='Select a project';return}$('heading').textContent=p.title;
 const general=section('Project card');general.append(field('Title',p.title,v=>{p.title=v;$('heading').textContent=v;renderList()}),field('Description',p.description,v=>p.description=v,'textarea'),field('Technology / tools',p.tech,v=>p.tech=v,'textarea'),field('Tags (comma-separated)',p.tags.join(', '),v=>p.tags=v.split(',').map(x=>x.trim()).filter(Boolean)),field('Filter categories (comma-separated: platform-architecture, integrated-systems, web-design, brand-design-system)',p.categories.join(', '),v=>p.categories=v.split(',').map(x=>x.trim()).filter(Boolean)));
 general.append(select('Card layout',p.layout,[['split','Split image / text'],['wide','Full-width media']],v=>p.layout=v));
 if(!p.legacy)general.append(field('Project URL slug',p.id,v=>{p.id=v;selected=v;renderList()}));
 general.append(coverEditor(p));
 if(p.status==='visible') {const link=n('a','', 'Open current published project');link.href=C.projectLink(p);link.target='_blank';link.rel='noopener';general.append(link)}
 editor.append(general);
 const slides=section('Case study slides');slides.append(n('small','','Edit existing slides or create a chooser slide linking to independent chapters. Changes take effect after saving.'));
 if(p.parlorCaseStudyBackup)slides.append(button('Restore previous Parlor case study',()=>{if(!confirm('Restore the previous Parlor description, tags, technology and slides? Current cover media will stay unchanged.'))return;Object.assign(p,p.parlorCaseStudyBackup);delete p.parlorCaseStudyBackup;change();render()},'danger'));
 const reopen=i=>{render();const target=document.querySelectorAll('.slide-editor')[i];if(target)target.open=true};
 p.slides.forEach((s,i)=>{let d=n('details','slide-editor');let title=n('summary','',String(i+1).padStart(2,'0')+' — '+(s.label||'Slide'));d.append(title);let fields=n('div','fields');let controls=n('div','controls');controls.append(button('Move up',()=>move(p.slides,i,-1)),button('Move down',()=>move(p.slides,i,1)),button('Delete slide',()=>{if(confirm('Remove this slide?')){p.slides.splice(i,1);change();render()}},'danger'));fields.append(controls);
 fields.append(field(p.id==='parlor-case-study'&&!Number.isInteger(s.legacyIndex)?'Slide eyebrow / displayed heading':'Editor label',s.label,v=>{s.label=v;title.textContent=String(i+1).padStart(2,'0')+' — '+v}));if(!Number.isInteger(s.legacyIndex)){
  if(p.id!=='parlor-case-study')fields.append(field('Slide heading',s.title,v=>s.title=v));
  fields.append(field('Case study chapter (optional; same name groups slides)',s.chapter||'',v=>s.chapter=v));
  fields.append(select('Slide layout',s.layout||'stack',[['stack','Stacked content'],['split','Text left / visuals right'],['grid','Media gallery'],['flow','Numbered flowchart · zoomable screens'],['tree','Navigation tree · root and branches'],['journey','Lifecycle flowchart · grouped screenshots']],v=>{s.layout=v;change();reopen(i)}));
  fields.append(select('Slide type',Array.isArray(s.choices)?'chooser':'content',[['content','Content slide'],['chooser','Case study chooser']],v=>{if(v==='chooser')s.choices=s.choices||[];else delete s.choices;change();reopen(i)}));
  if(Array.isArray(s.choices)){
   fields.append(n('small','','Choice cards link to a target slide. Slides with the same chapter name become an independent case study.'));
   s.choices.forEach((choice,j)=>{const card=n('div','block');card.append(n('small','','CASE STUDY CARD '+(j+1)),field(p.id==='parlor-case-study'?'Eyebrow / displayed title':'Eyebrow',choice.eyebrow,v=>choice.eyebrow=v),...(p.id==='parlor-case-study'?[]:[field('Title',choice.title,v=>choice.title=v)]),field('Description',choice.description,v=>choice.description=v,'textarea'));
    card.append(select('Target slide',choice.target,[['','Choose target slide'],...(p.id==='parlor-case-study'?[['parlor-design-system','Design system explorer (standalone page)']]:[]),...p.slides.filter(other=>other.id!==s.id).map(other=>[other.id,(other.chapter?other.chapter+' · ':'')+(other.label||other.title||other.id)])],v=>choice.target=v));
    card.append(mediaField('Card image',choice,'image','image'));
    card.append(button('Remove case study card',()=>{s.choices.splice(j,1);change();reopen(i)},'danger'));fields.append(card);
   });const add=button('+ Add case study card',()=>{s.choices.push({title:'New case study',eyebrow:'',description:'',image:'',target:''});change();reopen(i)},'primary');add.disabled=s.choices.length>=12;fields.append(add);
  }
 }
 for(const f of s.fields){if(f.kind==='media')fields.append(mediaField(f.label||'Media URL',f,'value',f.tag==='iframe'?'embed':f.tag==='video'||f.tag==='source'?'video':'image'));else fields.append(field(f.label||'Text',f.value,v=>f.value=v,f.value.length>70?'textarea':'text'))}
 s.blocks.forEach((b,j)=>{let block=n('div','block'),c=n('div','controls');c.append(button('↑',()=>move(s.blocks,j,-1)),button('↓',()=>move(s.blocks,j,1)),button('Remove block',()=>{s.blocks.splice(j,1);change();render()},'danger'));block.append(n('small','',b.type.toUpperCase()),c);if(b.type==='text')block.append(field('Text',b.value,v=>b.value=v,'textarea'));else block.append(mediaField('Media URL',b,'value',b.type),field('Caption',b.caption,v=>b.caption=v),field(s.layout==='journey'?'Stage note (optional; shown with screenshots)':'Placeholder note (optional; shown when media URL is empty)',b.placeholder||'',v=>b.placeholder=v));if(s.layout==='tree'&&b.type!=='text')block.append(field('Tree branch (first media block is the root)',b.treeBranch||'',v=>b.treeBranch=v));if(s.layout==='journey'&&b.type!=='text')block.append(field('Lifecycle stage (same name groups screenshots)',b.journeyStage||'',v=>b.journeyStage=v));fields.append(block)});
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
