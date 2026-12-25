// Case study content and figures are fetched from the private storage bucket.
const crypto=require('node:crypto');
const bucket='portfolio-private';
const cookieName='gb_study_session';
const lifetime=60*60;
const hash=s=>crypto.createHash('sha256').update(s).digest();
const eq=(a,b)=>typeof a==='string'&&typeof b==='string'&&crypto.timingSafeEqual(hash(a),hash(b));
const signature=(value,key)=>crypto.createHmac('sha256',key).update('gb-study-v1:'+value).digest('base64url');
const cookie=(req)=>(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
function authorized(req,pw){const parts=(cookie(req)||'').split('.');return parts.length===3&&/^\d+$/.test(parts[0])&&Number(parts[0])>Date.now()/1000&&Number(parts[0])<=Date.now()/1000+lifetime&&/^[a-f0-9]{32}$/.test(parts[1])&&eq(parts[2],signature(parts[0]+'.'+parts[1],pw));}
function json(res,status,body){res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(body));}
const assetPath=s=>typeof s==='string'&&/^media\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg|gif|avif)$/.test(s);
const contentType=path=>({webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',avif:'image/avif'})[path.split('.').at(-1)];
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
 res.setHeader('X-Content-Type-Options','nosniff');
 const openPreview=process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='preview/parlor-case-study';
 const pw=process.env.GB_CASE_STUDY_PASSWORD||'',url=process.env.SUPABASE_URL?.replace(/\/$/,''),key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 try{
  const query=new URL(req.url,'https://localhost').searchParams;
  const asset=query.get('asset');
  const publicConnect=process.env.VERCEL_ENV==='production'&&query.get('scope')==='connect';
  const openStudy=openPreview||publicConnect;
  // Public simulation requests belong exclusively to /api/gb-preview.
  if(query.has('preview'))return json(res,404,{error:'Not found.'});
  if(((!openStudy||req.method==='POST')&&pw.length<20)||!url||!key)return json(res,503,{error:'Private case study access is not configured yet.'});
  if(req.method==='POST'){
   const origin=req.headers.origin;
   if(!origin||new URL(origin).host!==req.headers.host)return json(res,403,{error:'Invalid request.'});
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   if(typeof body.password!=='string'||body.password.length>512||!eq(body.password,pw))return json(res,401,{error:'Incorrect password.'});
   const value=Math.floor(Date.now()/1000+lifetime)+'.'+crypto.randomBytes(16).toString('hex');
   res.setHeader('Set-Cookie',cookieName+'='+value+'.'+signature(value,pw)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+lifetime);
   return json(res,200,{ok:true});
  }
  if(req.method!=='GET')return json(res,405,{error:'Method not allowed.'});
  if(!openStudy&&!authorized(req,pw))return json(res,401,{error:'Password required.'});
  if(asset!==null&&!assetPath(asset))return json(res,404,{error:'Not found.'});
  if(!asset||openStudy){
   const study=await loadCaseStudy(url,key,publicConnect);
   if(study.error)return json(res,study.status,{error:study.error});
   if(!asset)return json(res,200,study);
   if(!Object.hasOwn(study.media,'private:'+asset))return json(res,404,{error:'Media unavailable.'});
  }
  if(asset?.startsWith('media/gb-connect-')){
   const source=await loadConnectSupplement(url,key);
   const encoded=source?.media?.[asset];
   if(typeof encoded!=='string')return json(res,404,{error:'Media unavailable.'});
   res.statusCode=200;
   res.setHeader('Content-Type',contentType(asset));
   return res.end(Buffer.from(encoded,'base64'));
  }
  const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/'+asset,{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
  if(!result.ok)return json(res,result.status===404?404:503,{error:'Media unavailable.'});
  res.statusCode=200;
  res.setHeader('Content-Type',contentType(asset));
  return res.end(Buffer.from(await result.arrayBuffer()));
 }catch{return json(res,503,{error:'Private case study temporarily unavailable.'});}
};

async function loadCaseStudy(url,key,publicConnect){
 const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/case-study.json',{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
 if(!result.ok)return {status:result.status===404?404:503,error:'Private case study content is not available yet.'};
 let project=await result.json();
 if(project.id!=='gb-system-case-study'||!Array.isArray(project.slides)||!Array.isArray(project.tags))return {status:503,error:'Private case study content is invalid.'};
 project.tags=project.tags.filter(tag=>String(tag).trim().toLowerCase()!=='creative direction');
 const connect=findConnectChoice(project);
 if(connect){
  const [supplement,architecture]=await Promise.all([loadConnectSupplement(url,key),loadConnectArchitecture(url,key)]);
  addConnectHub(project,connect,supplement,architecture?.closingSlide);
  refreshConnectScreens(project);
  addComponentLibrary(project);
 }
 if(publicConnect){
  const connectHub=project.connectHub;
  const entryIds=[connectHub?.hub,connectHub?.client,connectHub?.installer];
  const entrySlides=entryIds.map(id=>project.slides.find(slide=>id&&slide.id===id));
  if(entrySlides.some(slide=>!slide?.chapter))return {status:404,error:'GB System Connect is unavailable.'};
  const chapters=new Set(entrySlides.map(slide=>slide.chapter));
  const slides=project.slides.filter(slide=>chapters.has(slide.chapter));
  const slideIds=new Set(slides.map(slide=>slide.id));
  for(const slide of slides)if(slide.choices)slide.choices=slide.choices.filter(choice=>slideIds.has(choice.target));
  project={id:project.id,title:'GB System Connect',tags:project.tags,connectHub,slides};
 }
 const media={};
 function scan(value){
  if(typeof value==='string'&&value.startsWith('private:')&&assetPath(value.slice(8))){
   const query=new URLSearchParams({asset:value.slice(8)});
   if(publicConnect)query.set('scope','connect');
   media[value]='/api/gb-study?'+query;
  }else if(value&&typeof value==='object')Object.values(value).forEach(scan);
 }
 scan(project);
 return {projects:[project],media};
}


async function readConnectContent(url,key,filename){
 try{
  const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/'+filename,{
   headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'
  });
  return result.ok?await result.json():null;
 }catch{return null;}
}

async function loadConnectSupplement(url,key){
 const data=await readConnectContent(url,key,'gb-connect-preview.json');
 return Array.isArray(data?.installerSlides)&&data.media&&typeof data.media==='object'?data:null;
}

async function loadConnectArchitecture(url,key){
 const data=await readConnectContent(url,key,'gb-connect-architecture-native.json');
 const slide=data?.closingSlide;
 return slide?.label&&slide.blocks?.some(block=>block.type==='gb-architecture')?data:null;
}

function findConnectChoice(project){
 const slidesById=new Map(project.slides.map(slide=>[slide.id,slide]));
 if(slidesById.has('gb-connect-hub'))return null;
 const choice=project.slides.filter(slide=>!slide.chapter).flatMap(slide=>slide.choices||[]).find(choice=>{
  const destination=slidesById.get(choice.target);
  return destination?.chapter&&(/GB System Connect/i.test([choice.title,choice.eyebrow].join(' '))||/connect/i.test(choice.target));
 });
 return choice?{choice,clientSlide:slidesById.get(choice.target)}:null;
}

const refreshedScreen=name=>'private:media/gb-refresh-'+name+'.webp';
const connectScreens={
 'app-panoramica':'overview',
 'app-illuminazione':'lighting',
 'app-clima':'climate',
 'app-automazioni':'scenes',
 'app-video':'video',
 'app-allarme':'alarm',
 'app-accessi':'access',
 'app-supervisione':'supervision',
 'app-tablet':'tablet',
 'app-impostazioni':'settings',
 'app-energy-loads':'energy-detail',
 'app-climate-floor':'climate-floor',
 'app-climate-before':'climate-before',
 'app-climate-after':'climate-after',
 'app-automation-editor':'scene-editor',
 'app-command-history':'command-history'
};

function refreshConnectScreens(project){
 const screenshot=(name,caption)=>({type:'image',value:refreshedScreen(name),caption,zoom:true});
 const installerEvidence={
  'gb-installer-overview':[
   screenshot('installer-site','Site selection and ETS project upload entry · simulated prototype')
  ],
  'gb-installer-knx':[
   screenshot('installer-ets','ETS point review · group addresses, datapoint types and read/write direction')
  ],
  'gb-installer-mapping':[
   screenshot('installer-climate-point','Server room temperature · room, group address, DPT and read direction')
  ],
  'gb-installer-dashboard':[
   screenshot('installer-dashboard-climate','Climate permissions · an enabled setpoint and its client-facing control'),
   screenshot('installer-client-preview','Client preview · measured temperature and setpoint controls in context'),
   screenshot('installer-scene-detail','Installer scenario setup · temperature threshold, setpoint action and client permission')
  ],
  'gb-installer-verification':[
   screenshot('installer-diagnostics','Diagnostic run · readings and integrations followed by KNX commands'),
   screenshot('installer-command-results','Simulated command results · outcomes and reported values'),
   screenshot('installer-ready','Acceptance-ready site summary · status chip and edit action')
  ]
 };
 const clientChapter=project.slides.find(slide=>slide.id===project.connectHub.client)?.chapter;
 for(const slide of project.slides){
  for(const choice of slide.choices||[]){
   if(choice.target===project.connectHub.hub||choice.target===project.connectHub.client)choice.image=refreshedScreen('overview');
   if(choice.target===project.connectHub.installer)choice.image=refreshedScreen('installer-site');
  }
  const evidence=installerEvidence[slide.id];
  if(evidence){
   const retainedImages=slide.id==='gb-installer-knx'
    ?slide.blocks.filter(block=>block.type==='image')
    :[];
   slide.blocks=[...slide.blocks.filter(block=>block.type!=='image'),...retainedImages,...evidence];
  }
  if(slide.chapter!==clientChapter&&slide.id!=='gb-installer-dashboard')continue;
  for(const block of slide.blocks||[]){
   if(block.type==='image'){
    const previous=block.value?.match(/^private:media\/(app-[\w-]+)\.webp$/)?.[1];
    if(connectScreens[previous])block.value=refreshedScreen(connectScreens[previous]);
    if(block.value==='/cms/assets/gb/connect-demo.webp')block.value=refreshedScreen('overview');
    if(previous==='app-automazioni')block.caption=slide.id==='app-navigation'?'Scenari':'Scenari · active rules and conditions';
    if(previous==='app-automation-editor')block.caption='Scenari editor · temperature trigger and cooling action';
    if(previous==='app-energy-loads')block.caption='Energy by area, building status and controllable loads';
    if(previous==='app-climate-before')block.caption='First-floor office · setpoint at 22 °C';
    if(previous==='app-climate-after')block.caption='First-floor office · setpoint changed to 22.5 °C in the simulation';
   }else if(block.type==='text'&&typeof block.value==='string'){
    block.value=block.value
     .replace(/\bThe automation editor prototype\b/,'The Scenari editor')
     .replace(/\bpermitted automations\b/,'permitted scenarios')
     .replace(/\bset up rules with an explicit condition and outcome\b/,'set up scenarios with an explicit condition and outcome')
     .replace(/\bAutomazioni\b/g,'Scenari');
   }
  }
  if(slide.id==='app-automation')slide.label=slide.label.replace('Automation design','Scenario design');
 }
}

function addConnectHub(project,{choice:connectChoice,clientSlide},supplement,closingSlide){
 const hub='gb-connect-hub',installer='gb-installer-overview',installerChapter='gb-connect-installer';
 const client=clientSlide.id;
 project.slides=project.slides.filter(slide=>slide.id!=='app-launch');
 const installerImage='/cms/assets/gb/installer-demo.webp';
 const label=value=>({type:'text',value});
 const installerSlides=supplement?.installerSlides[0]?.id===installer?supplement.installerSlides:[{
  id:installer,label:'Installer experience',layout:'split',preview:'installer',
  blocks:[label('Configure a sample installation, choose the controls the client will see, then verify the setup and prepare it for handoff.'),{
   type:'image',value:installerImage,caption:'Installer dashboard · simulated installation',zoom:true
  }]
 }];
 const installerHandoff={
  id:'gb-installer-discovery',label:'The ETS6 handoff',layout:'narrative',
  blocks:[
   {"type":"text","value":"For GB System’s installers, the work of building a client dashboard starts with a project they’ve already engineered in ETS6. A lighting circuit might use one KNX group address for sending a command and another for reporting whether the light is actually on. The installer has to pair those signals, assign the control to the right room, and decide whether the client should be able to use it."},
   {"type":"text","value":"We mapped that handoff using the team’s existing workflow. Ilevia Manager already imports an ETS project file and can use naming rules to match command and feedback addresses. In our workflow, preparing those names in ETS, configuring the matching rules, and reviewing the resulting components added work the team had to repeat across sites. ETS-hosted add-ins offer other ways to transfer project data, but they still depend on an open ETS project for that step."},
   {type:'gb-signal-table',caption:'Installer pain points and design opportunities',columns:['Pain point','Design opportunity','MVP status'],rows:[
    ['Command and feedback points have to be paired before a control is usable.','Show command and feedback together so the installer can verify the mapping before exposing the control.','Partly addressed. Connect gives installers a place to review mappings and run simulated checks. Installers still confirm the pairing and verify device behavior on site.'],
    ['Naming rules and import results have to be reviewed for each site.','Let installers review imported points, resolve mappings, and assemble the client dashboard in one workspace.','Addressed. Review, mapping and dashboard setup happen in Connect. Installers still review each site’s project data.'],
    ['An engineering change triggers another export and import.','Explore comparing project revisions, preserving valid mappings, and flagging the ones affected by the change.','Roadmap. Engineering changes still require a fresh ETS6 export and import.'],
    ['On-site engineering depends on a Windows machine running ETS6.','Keep dashboard setup and everyday supervision in the browser. Explore which engineering tasks can move into Connect.','Partly addressed. After the ETS6 project is exported and imported, dashboard setup and everyday supervision run in the browser. KNX engineering and commissioning still use ETS6.']
   ]},
   {"type":"text","lead":"The MVP workflow","value":"\nEngineer and commission in ETS6 → Export the project → Review imported points in Connect → Assign readings and controls to the client dashboard"},
   {"type":"text","value":"I designed Connect around the work installers could already do with the exported project. They can review the imported points, resolve mappings, and configure the client dashboard in one browser-based workspace. The client can then monitor and control the equipment that has already been commissioned, with no ETS session needed for day-to-day use."},
   {"type":"text","value":"The engineering boundary is still there. If an installer needs to add a group address or change which device objects are linked to it, they make and apply that change in ETS6, then bring a fresh project export into Connect. ETS6 is a Windows desktop application. In GB System’s on-site workflow, that means having a Windows machine available for engineering changes. Remote commissioning is possible on suitably equipped sites, while the ETS engineering dependency remains."}
  ]
 };
 const installerRoadmap={
  id:'gb-installer-roadmap',chapter:installerChapter,label:'Native engineering and multiprotocol support',layout:'narrative',
  blocks:[
   {"type":"text","bold":true,"value":"Our long-term goal is to let installers create, apply, and verify device connections inside GB System Connect."},
   {
    type:'gb-protocol-architecture',
    caption:'Proposed multiprotocol architecture',
    layers:[
     {title:'GB System Connect',detail:'Installer workspace, client app and cloud services'},
     {title:'Core platform',detail:'Supervision, scenarios, projects, energy, permissions and diagnostics'},
     {title:'Shared device and capability model',detail:'Devices, datapoints, commands, states and events mapped to each protocol'}
    ],
    protocols:[
     {title:'KNX',status:'ETS6 workflow today',detail:'Investigate independent commissioning for selected devices.'},
     {title:'BACnet',status:'Proposed integration',detail:'Start with HVAC readings over BACnet/IP.'},
     {title:'Modbus',status:'Proposed integration',detail:'Start with energy-meter readings from documented registers.'}
    ]
   },
   {"type":"text","value":"Adding support for multiple protocols lets us explore which installation tasks can happen directly in Connect. For example, an installer could link a wall switch to a lighting actuator, apply the configuration, and verify that the light responds. Where the equipment supports that workflow, the installer could complete it entirely in Connect without opening a separate proprietary engineering tool like ETS6 for KNX installations."},
   {"type":"text","lead":"Add BACnet and Modbus directly.","value":" BACnet/IP gives us a path to discover and map exposed points on compatible equipment. Modbus lets us map values and commands using documented register maps. Neither requires a protocol-wide engineering application equivalent to ETS6 for Connect to communicate with equipment. Some devices still require manufacturer tools for initial setup or programming. We’d start with HVAC readings over BACnet and energy-meter data over Modbus, then validate commands and feedback before exposing them to clients. Any BTL certification or Modbus TCP conformance testing would apply to the relevant implementation and scope."},
   {"type":"text","lead":"Build independent engineering for selected KNX devices.","value":" We’re investigating a commissioning toolchain that can run without ETS6 or its SDK and use product definitions GB System creates or has permission to use. The first milestone would be a lab pilot on a defined set of device models and firmware versions. We’d verify that devices receive the intended configuration, behave correctly after restart, and recover from an interrupted update. The scope would grow with the devices we can validate. KNX certification and branding would be assessed separately."}
  ]
 };
 const installerDeck=installerSlides.some(slide=>slide.id===installerHandoff.id)
  ?installerSlides.map(slide=>slide.id===installerHandoff.id?installerHandoff:slide)
  :[...installerSlides.slice(0,1),installerHandoff,...installerSlides.slice(1)];
 const clientSlides=Array.isArray(supplement?.clientSlides)?supplement.clientSlides:[];
 connectChoice.target=hub;
 connectChoice.description='Explore how installers configure and verify a site, and how clients operate it after handoff.';
 project.connectHub={hub,client,installer};
 clientSlide.preview='connect';
 project.slides.splice(project.slides.indexOf(clientSlide)+1,0,...clientSlides.map(slide=>({...slide,chapter:clientSlide.chapter})));
 project.slides.push({
  id:hub,chapter:hub,label:'GB System Connect',layout:'hub',preview:'connect',
  blocks:[label('Follow one installation from ETS6 configuration and verification to day-to-day building control.')],
  choices:[
   {target:client,eyebrow:'Client experience',title:'Client experience',image:connectChoice.image||'/cms/assets/gb/connect-demo.webp',
    description:'Monitor energy and building systems, operate permitted controls and manage routines.'},
   {target:installer,eyebrow:'Installer experience',title:'Installer experience',image:installerImage,
    description:'Import an ETS6 project, configure the client dashboard, and verify the site before handoff.'}
  ]
 },...installerDeck.map(slide=>({
  ...slide,chapter:installerChapter,
  label:slide.id==='gb-installer-knx'?'Mapping ETS6 Data':slide.label
 })));
 if(closingSlide){
  project.slides.push(
   {...closingSlide,id:'gb-client-mvp-architecture',chapter:clientSlide.chapter},
   {...closingSlide,id:'gb-installer-mvp-architecture',chapter:installerChapter}
  );
 }
 project.slides.push(installerRoadmap);
}

function addComponentLibrary(project){
 const id='gb-component-library',hub=project.slides.find(slide=>!slide.chapter&&slide.choices?.some(choice=>choice.target===project.connectHub.hub));
 if(!hub)return;
 hub.choices.push({
  target:id,eyebrow:'03 · Design System',title:'Design System',image:'private:media/design-system-preview.webp',
  description:'Brand assets, typography, icons, controls, telemetry and loading states.'
 });
 project.slides.push({
  id,chapter:'components',label:'Design System',layout:'design-system',preview:'connect',
  blocks:[{type:'text',value:'A shared visual language for the client and installer apps. The client sees device states and controls, while the installer uses the same visual cues to configure and verify the site.'}],
  designSystem:{
   theme:'gb',fontName:'Sora · Variable, 100–800',
   logos:[
    {label:'Primary wordmark',variant:'wordmark',image:'/cms/assets/gb/wordmark.svg',background:'#0a0414',description:'Original GB System lettering for sign-in and product navigation.'},
    {label:'Favicon',variant:'icon',image:'/cms/assets/gb/bolt-icon.svg',background:'#140c20',description:'The purple bolt on black, shown at 16 and 32 px.'},
    {label:'App icon',variant:'icon',image:'/cms/assets/gb/bolt-icon.svg',background:'#140c20',description:'The same mark in the rounded-square app tile.'}
   ],
   icons:[
    ["Panoramica","M3 3h8v10H3zM13 3h8v6h-8zM13 11h8v10h-8zM3 15h8v6H3z"],
    ["Illuminazione","M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"],
    ["Clima","M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0zM12 9v6"],
    ["Scenari","M12 8v4l3 2M21 12a9 9 0 1 1-3-6.7M21 4v5h-5"],
    ["Videosorveglianza","M3 7h11v10H3zM14 10l7-3v10l-7-3"],
    ["Allarme","M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"],
    ["Accessi","M6 11h12v10H6zM8 11V7a4 4 0 1 1 8 0v4"],
    ["Supervisione","M3 21V10l6 4V10l6 4V6l6 4v11zM7 17h2M12 17h2M17 17h2"],
    ["Consumo","M13 2L4 14h7l-1 8 9-12h-7z"],
    ["Produzione solare","M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
    ["Batteria","M3 8h15v8H3zM21 11v2"],
    ["Prelievo dalla rete","M12 2l4 6h-3v14h-2V8H8zM5 22l3-8M19 22l-3-8"],
    ["Conferma","M5 12l5 5L20 7"],
    ["Avviso","M12 3l10 18H2zM12 10v5M12 18h.01"]
   ],
   colors:{base:'#0a0414',card:'#140c20',raised:'#1b1130',primary:'#5b1fbf',hover:'#7b35e0',accent:'#9b55f5',muted:'#94a3b8'},
   swatches:[
    {name:'Background',hex:'#0a0414',use:'App canvas'},
    {name:'Card',hex:'#140c20',use:'Readings and controls'},
    {name:'Violet',hex:'#5b1fbf',use:'Primary actions and selected controls'},
    {name:'Muted text',hex:'#94a3b8',use:'Units and supporting labels'},
    {name:'Green',hex:'#22c55e',use:'Online and within limits'},
    {name:'Amber',hex:'#f5a623',use:'Warnings and solar production'},
    {name:'Red',hex:'#ef4444',use:'Active alarms'}
   ],
   type:[
    {text:'GB System Connect',label:'Sign-in heading',size:48,weight:700,detail:'35.2–57.6 px / 700 · 48 px shown'},
    {text:'21,6 °C',label:'Dashboard reading',size:32,weight:600},
    {text:'Climatizzazione',label:'Page title',size:20,weight:600},
    {text:'Imposta',label:'Standard button',size:13.6,weight:600},
    {text:'Temperatura attuale',label:'Supporting label',size:12,weight:400},
    {text:'IN LINEA',label:'Status pill',size:10.88,weight:600}
   ],
   spacing:[4,8,12,16,24,32],radii:[8,12,16,999],
   buttons:[
    {state:'Default',variant:'primary',text:'Imposta'},
    {state:'Hover',variant:'hover',text:'Imposta'},
    {state:'Pressed',variant:'pressed',text:'Imposta'},
    {state:'Keyboard focus',variant:'focus',text:'Imposta'},
    {state:'Secondary',variant:'outline',text:'Annulla'},
    {state:'Disabled',variant:'disabled',text:'Continua alla consegna'},
    {state:'Loading',variant:'loading',text:'Verifica in corso…'}
   ],
   cards:[
    {label:'Power telemetry',kind:'metric',title:'Consumo',value:'12,4 kW',description:'Potenza attiva del contatore principale'},
    {label:'Zone telemetry',kind:'metric',title:'Temperatura attuale',value:'21,6 °C',description:'Reparto assemblaggio'},
    {label:'Requested setpoint',kind:'metric',title:'Temperatura impostata',value:'22,0 °C',description:'Setpoint del reparto assemblaggio'}
   ],
   states:[
    {label:'Normal operation',tone:'ok',title:'Entro i limiti',message:'Il prelievo è entro la potenza impegnata.'},
    {label:'Attention',tone:'warn',title:'Da riconoscere',message:'Un allarme tecnico richiede attenzione.'},
    {label:'Active alarm',tone:'danger',title:'Sopra soglia',message:'Temperatura sala server oltre il limite.'},
    {label:'Command check',tone:'accent',title:'Provato in simulazione',message:'Esito di prova del comando KNX.'},
    {label:'Pending check',tone:'muted',title:'Da testare',message:'In attesa della verifica del comando.'}
   ],
   note:'Interactive examples use sample values and run locally in the page.'
  }
 });
}
