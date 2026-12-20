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
 const pw=process.env.GB_CASE_STUDY_PASSWORD||'',url=process.env.SUPABASE_URL?.replace(/\/$/,''),key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 try{
  const query=new URL(req.url,'https://localhost').searchParams;
  const asset=query.get('asset');
  // Public simulation requests belong exclusively to /api/gb-preview.
  if(query.has('preview'))return json(res,404,{error:'Not found.'});
  if(pw.length<20||!url||!key)return json(res,503,{error:'Private case study access is not configured yet.'});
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
  if(!authorized(req,pw))return json(res,401,{error:'Password required.'});
  if(asset!==null&&!assetPath(asset))return json(res,404,{error:'Not found.'});
  if(asset?.startsWith('media/gb-connect-')){
   const source=await loadConnectSupplement(url,key);
   const encoded=source?.media?.[asset];
   if(typeof encoded!=='string')return json(res,404,{error:'Media unavailable.'});
   res.statusCode=200;
   res.setHeader('Content-Type',contentType(asset));
   return res.end(Buffer.from(encoded,'base64'));
  }
  const path=asset||'case-study.json';
  const result=await fetch(url+'/storage/v1/object/authenticated/'+bucket+'/'+path,{headers:{Authorization:'Bearer '+key,apikey:key},cache:'no-store'});
  if(!result.ok)return json(res,result.status===404?404:503,{error:asset?'Media unavailable.':'Private case study content is not available yet.'});
  if(asset){res.statusCode=200;res.setHeader('Content-Type',contentType(asset));return res.end(Buffer.from(await result.arrayBuffer()));}
  const project=await result.json();
  if(project.id!=='gb-system-case-study'||!Array.isArray(project.slides)||!Array.isArray(project.tags))return json(res,503,{error:'Private case study content is invalid.'});
  project.tags=project.tags.filter(tag=>String(tag).trim().toLowerCase()!=='creative direction');
  const connect=findConnectChoice(project);
  if(connect){
   const [supplement,architecture]=await Promise.all([loadConnectSupplement(url,key),loadConnectArchitecture(url,key)]);
   addConnectHub(project,connect,supplement,architecture?.closingSlide);
   addComponentLibrary(project);
  }
  const media={};function scan(v){if(typeof v==='string'&&v.startsWith('private:')&&assetPath(v.slice(8)))media[v]='/api/gb-study?asset='+encodeURIComponent(v.slice(8));else if(v&&typeof v==='object')Object.values(v).forEach(scan)}scan(project);
  return json(res,200,{projects:[project],media});
 }catch{return json(res,503,{error:'Private case study temporarily unavailable.'});}
};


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

function addConnectHub(project,{choice:connectChoice,clientSlide},supplement,closingSlide){
 const hub='gb-connect-hub',installer='gb-installer-overview',installerChapter='gb-connect-installer';
 const client=clientSlide.id;
 const installerImage='/cms/assets/gb/installer-demo.webp';
 const label=value=>({type:'text',value});
 const installerSlides=supplement?.installerSlides[0]?.id===installer?supplement.installerSlides:[{
  id:installer,label:'Installer experience',layout:'split',preview:'installer',
  blocks:[label('Configure a sample installation, choose the controls the client will see, then verify the setup and prepare it for handoff.'),{
   type:'image',value:installerImage,caption:'Installer dashboard · simulated installation',zoom:true
  }]
 }];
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
 },...installerSlides.map(slide=>({
  ...slide,chapter:installerChapter,
  label:slide.id==='gb-installer-knx'?'Mapping ETS6 Data':slide.label
 })));
 if(closingSlide){
  project.slides.push(
   {...closingSlide,id:'gb-client-mvp-architecture',chapter:clientSlide.chapter},
   {...closingSlide,id:'gb-installer-mvp-architecture',chapter:installerChapter}
  );
 }
}

function addComponentLibrary(project){
 const id='gb-component-library',hub=project.slides.find(slide=>!slide.chapter&&slide.choices?.some(choice=>choice.target===project.connectHub.hub));
 if(!hub)return;
 hub.choices.push({
  target:id,eyebrow:'03 · Component Library',title:'Component Library',
  description:'Color, typography, device controls, telemetry and diagnostic states.'
 });
 project.slides.push({
  id,chapter:'components',label:'Component Library',layout:'design-system',preview:'connect',
  blocks:[{type:'text',value:'A shared visual language for the client and installer apps. The client sees device states and controls, while the installer uses the same visual cues to configure and verify the site.'}],
  designSystem:{
   theme:'gb',fontName:'Product type scale · Sora',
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
    {text:'21,6 °C',label:'Telemetry',size:32,weight:600},
    {text:'Climatizzazione',label:'Section title',size:20,weight:600},
    {text:'Temperatura attuale',label:'Reading label',size:14,weight:400}
   ],
   spacing:[4,8,12,16,24,32],radii:[8,12,16,999],
   buttons:[
    {state:'Primary',variant:'primary',text:'Imposta'},
    {state:'Secondary',variant:'outline',text:'Annulla'},
    {state:'Keyboard focus',variant:'focus',text:'Riconosci'},
    {state:'Disabled',variant:'disabled',text:'Continua alla consegna'}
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
