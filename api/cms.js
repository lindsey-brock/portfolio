const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const bucket = 'portfolio-media';
const env = () => ({url:process.env.SUPABASE_URL?.trim().replace(/\/$/,''), anon:process.env.SUPABASE_ANON_KEY?.trim(), key:process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(), email:process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase()});
const fail=(status,message)=>Object.assign(new Error(message),{status});
const json=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data));};
async function getSeed(){
 const projects=JSON.parse(await fs.readFile(path.join(process.cwd(),'cms/seed.json'),'utf8'));
 projects.splice(3,0,structuredClone(require('./_twitch.js')));
 return projects;
}
function normalizeSpaziRoles(project){
 const names=[["Video call with Lindsey","Video call with the host"],["Lindsey verifies","The host verifies"],["awaiting Lindsey","awaiting host"],["Lindsey evaluates","The host evaluates"],["call Lindsey","call the host"],["Lindsey coordinates","The host coordinates"],["notifies Lindsey","notifies the host"],["Lindsey reviews","The host reviews"],["In attesa di Lindsey","In attesa dell’host"],["Lindsey","Host"]];
 const assets={"/cms/assets/spazi0/booking-appointment.webp":"/cms/assets/spazi0/booking-appointment-host.webp","/cms/assets/spazi0/checkin-screen.webp":"/cms/assets/spazi0/checkin-screen-host.webp","/cms/assets/spazi0/guest-screen.webp":"/cms/assets/spazi0/guest-screen-host.webp","/cms/assets/spazi0/host-screen.webp":"/cms/assets/spazi0/host-screen-host.webp","/cms/assets/spazi0/nonurgent-flow.webp":"/cms/assets/spazi0/nonurgent-flow-host.webp","/cms/assets/spazi0/urgent-flow.webp":"/cms/assets/spazi0/urgent-flow-host.webp","/cms/assets/spazi0/video-checkin-blurred.webp":"/cms/assets/spazi0/video-checkin-blurred-host.webp","/cms/assets/spazi0/video-checkin.webp":"/cms/assets/spazi0/video-checkin-blurred-host.webp"};
 const walk=v=>typeof v==='string'?names.reduce((s,[from,to])=>s.split(from).join(to),assets[v]||v):Array.isArray(v)?v.map(walk):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)])):v;
 const sourceSlides=walk(project.slides);
 if(!sourceSlides.some(s=>s.id==='guest-nfc-access')){const i=sourceSlides.findIndex(s=>s.id==='guest-departure');if(i>=0)sourceSlides.splice(i,0,{"id":"guest-nfc-access","label":"06 · NFC touch apartment access","title":"","fields":[],"blocks":[{"type":"text","value":"During an authorized stay, the proposed NFC touch interaction guides the guest from a proximity prompt to the apartment door’s access state. The interface uses explicit closed, opening and open feedback alongside the visual pulse. These screenshots illustrate the simulated access journey; no physical lock is connected to the prototype."}],"layout":"stack","chapter":"guest","nativeFlow":[{"label":"Proximity → touch → opening → confirmation","nodes":[{"title":"Proximity toast","description":"When near the apartment door, the guest sees a prompt to tap their phone against the handle.","actor":"Guest","crop":{"source":"/cms/assets/spazi0/nfc-access-flow.webp","box":[0,0,618,1107],"width":2472,"height":1107,"maxHeight":410,"callout":"nfc-toast"}},{"title":"Access ready","description":"The access panel shows the door as closed and invites the guest to simulate the NFC touch.","actor":"Guest","crop":{"source":"/cms/assets/spazi0/nfc-access-flow.webp","box":[618,0,1236,1107],"width":2472,"height":1107,"maxHeight":410}},{"title":"Opening in progress","description":"The interface acknowledges the simulated touch and shows the opening state.","actor":"System","crop":{"source":"/cms/assets/spazi0/nfc-access-flow.webp","box":[1236,0,1854,1107],"width":2472,"height":1107,"maxHeight":410}},{"title":"Door opened","description":"The green indicator and explicit open state confirm that the guest can enter.","actor":"System","crop":{"source":"/cms/assets/spazi0/nfc-access-flow.webp","box":[1854,0,2472,1107],"width":2472,"height":1107,"maxHeight":410}}]}]});}

 if(!sourceSlides.some(s=>s.id==='host-channels')){const i=sourceSlides.findIndex(s=>s.id==='host-stay');if(i>=0)sourceSlides.splice(i+1,0,{"id":"host-channels","label":"03 · Channel management","title":"","fields":[],"layout":"stack","chapter":"host","blocks":[{"type":"text","value":"Spazi:0 proposes an in-house property management system connected to Channex’s REST API. Mapped booking channels would share availability, rates and booking restrictions, while reservation updates return to the host workspace. A single interface brings channel communication, reputation and listing operations together. The screens are simulated; production connectivity requires Channex onboarding, certification and OTA authorization."}],"integrationNote":{"title":"Integration scope & limits","text":"Dayuse is not listed in Channex’s published integrations. Its existing Mews connectivity demonstrates a separate partner route for daytime bookings and inventory, but a direct Spazi:0 connection and messaging access would require confirmation from Dayuse. Mews would require a separate PMS subscription, so it is not part of the proposed Spazi:0 stack. Until a direct connection is confirmed, manage Dayuse in its Partner Portal. Channex cannot currently publish OTA listing descriptions, images or amenities: Booking.com and Airbnb content management is a 2027 roadmap target, not a confirmed release.","sources":[{"label":"Channex integration scope","url":"https://channex.io/start-integration"},{"label":"Channel directory","url":"https://channex.io/integrations"},{"label":"Messages API","url":"https://docs.channex.io/api-v.1-documentation/messages-collection"},{"label":"Reviews API","url":"https://docs.channex.io/api-v.1-documentation/reviews-collection"},{"label":"Dayuse / Mews connection","url":"https://www.mews.com/en/products/marketplace/dayuse"},{"label":"Dayuse partner portal","url":"https://support.dayuse.com/hc/en-us/articles/31477974661010-How-to-become-a-Dayuse-partner"},{"label":"Mews subscription plans","url":"https://www.mews.com/en/pricing"}]},"nativeFlow":[{"label":"One host workspace · three workstreams","parallel":true,"nodes":[{"title":"Unified inbox","description":"Read and reply to Booking.com and Airbnb guest messages through Channex’s optional messaging integration; combine these with direct Spazi:0 conversations.","actor":"Host","crop":{"source":"/cms/assets/spazi0/channel-inbox-airbnb.webp","box":[0,0,626,974],"width":626,"height":974,"maxHeight":450}},{"title":"Guest reviews & responses","description":"Retrieve and respond to reviews through Channex’s reviews API for Booking.com, Airbnb and Expedia, subject to each channel’s permissions. Direct-site reviews remain in Spazi:0.","actor":"Host","crop":{"source":"/cms/assets/spazi0/channel-reviews.webp","box":[0,0,626,1219],"width":626,"height":1219,"maxHeight":450}},{"title":"Website listings & channel distribution","description":"Manage descriptions, photos and amenities exclusively for the direct Spazi:0 site. Map existing OTA listings and synchronize their availability, rates and restrictions through Channex; edit OTA listing content separately in each extranet.","actor":"Host","crop":{"source":"/cms/assets/spazi0/channel-listings.webp","box":[0,0,626,1227],"width":626,"height":1227,"maxHeight":450}}]}]});}
 const hostLabels={"host-blueprint":"04","assistance":"05","checkout":"06","compliance":"07"};
 const ordinary=sourceSlides.find(s=>s.id==='ordinary'),urgent=sourceSlides.find(s=>s.id==='urgent');
 const examples=[...(ordinary?.nativeFlow||[]),...(urgent?.nativeFlow||[])];
 const slides=sourceSlides.filter(s=>!['ordinary','urgent'].includes(s.id)).map(s=>{
  if(hostLabels[s.id])s={...s,label:s.label.replace(/^\d+/,hostLabels[s.id])};
  if(s.id==='guest-departure')s={...s,label:s.label.replace(/^\d+/,'07')};
  if(s.id==='host-channels')return {...s,nativeFlow:s.nativeFlow?.map(g=>({...g,nodes:g.nodes?.map(n=>n.title==='Unified inbox'?{...n,description:"Read and reply to Booking.com and Airbnb guest messages through Channex’s optional messaging integration; combine these with direct Spazi:0 conversations.",crop:{"source":"/cms/assets/spazi0/channel-inbox-airbnb.webp","box":[0,0,626,974],"width":626,"height":974,"maxHeight":450}}:n)}))};
  if(s.id==='assistance'&&s.nativeFlow){const additions=examples.filter(g=>!s.nativeFlow.some(existing=>existing.label===g.label)).map(g=>({...g,restartNumbering:true,standalone:true}));return {...s,nativeFlow:[...s.nativeFlow,...additions]};}
  if(s.id==='spazi-design-system'&&s.designSystem)return {...s,designSystem:{...s.designSystem,...{"logos":[{"label":"Primary logo · symbol + wordmark","image":"/spazi0-preview/logo.png","background":"#f8f8f4","variant":"wordmark","description":"The doorway symbol and custom Spazi:0 lettering form the primary brand signature."},{"label":"App icon · doorway symbol","image":"/cms/assets/spazi0/app-icon.png","background":"#e8e9e3","variant":"icon","description":"A simplified square mark for the mobile home screen."}],"fontName":"Interface typography · hierarchy","fontFaces":[{"name":"System UI","family":"system","role":"Primary interface face","description":"Native sans-serif stack · system-ui, sans-serif","text":"Aa Bb 0123","weights":"400 regular · 700 bold · 770 controls · 800 emphasis"},{"name":"UI Monospace","family":"mono","role":"Booking & unit references","description":"Native monospace stack · ui-monospace, monospace","text":"SZ-024 / 02","weights":"700 booking reference · 800 unit tag"}],"type":[{"label":"H1 · Screen title","text":"Il tuo soggiorno","size":35,"weight":700,"face":"system","lineHeight":1.04,"tracking":-0.055,"detail":"29–38 px responsive · 1.04 line height · −0.055 em tracking"},{"label":"H2 · Dashboard card heading","text":"Gestione soggiorni","size":19,"weight":700,"face":"system","lineHeight":1.35,"tracking":-0.02,"detail":"19 px · −0.02 em tracking"},{"label":"H2 · Section heading","text":"Climatizzazione","size":16,"weight":700,"face":"system","detail":"16 px · bold"},{"label":"Body · Standard text","text":"Il tuo soggiorno è in corso.","size":16,"weight":400,"face":"system","lineHeight":1.45,"detail":"16 px · 1.45 line height"},{"label":"Body · Supporting text","text":"Temperatura impostata","size":14,"weight":400,"face":"system","detail":"14 px · regular"},{"label":"Label · Primary action","text":"Conferma partenza","size":14,"weight":770,"face":"system","detail":"14 px · 770 weight"},{"label":"Status · Badge","text":"In gestione","size":12,"weight":800,"face":"system","detail":"12 px · 800 weight"},{"label":"Metadata · Booking reference","text":"Prenotazione SZ-024","size":12,"weight":700,"face":"mono","detail":"12 px · monospace / 700"}]}}};
  if(s.id==='opening')return {...s,choices:s.choices?.map(c=>c.target==='host-overview'?{...c,image:'/cms/assets/spazi0/host-dashboard.webp'}:c)};
  if(s.id==='host-stay')return {...s,blocks:s.blocks.map(b=>b.type==='image'&&b.value==='/cms/assets/spazi0/host-screen-host.webp'?{...b,value:'/cms/assets/spazi0/host-dashboard.webp',caption:'Host dashboard · ongoing stays, apartment controls and messages'}:b)};
  if(s.id==='compliance')return {...s,blocks:s.blocks.map((b,i)=>i===0&&b.type==='text'?{...b,value:"Spazi:0’s planned integration uses the Polizia di Stato’s official Alloggiati Web SOAP/XML service. A server-side connector would authenticate using a WSKEY and temporary token, with host review before submission. This is a simulated workflow, not a live government integration."}:b),integrationNote:{"text":"For eligible Gestione Appartamenti accounts, the service also supports apartment-specific and combined multi-apartment reporting. The portal’s manual file upload remains a fallback.","sources":[{"label":"Official Web Services manual","url":"https://alloggiatiweb.poliziadistato.it/PortaleAlloggiati/Download/Manuali/MANUALEWS.pdf"},{"label":"SOAP service operations","url":"https://alloggiatiweb.poliziadistato.it/service/"},{"label":"Portal user manual","url":"https://alloggiatiweb.poliziadistato.it/PortaleAlloggiati/Download/Manuali/manuale.pdf"}]},nativeFlow:s.nativeFlow?.map((g,i)=>i===0?{...g,nodes:g.nodes.filter(n=>n.title!=='Periodic deadlines').map((n,j)=>j===0?{...n,description:"Review the guest details, validate the records (Test), and transmit the accepted guest information (Send).",crop:{"source":"/cms/assets/spazi0/alloggiati-review.webp","box":[0,0,626,1860],"width":626,"height":1860,"maxHeight":445}}:j===1?{...n,description:"Inspect the result for each record, correct rejected entries, and retrieve the official PDF receipt (Ricevuta) by submission date when available.",crop:{"source":"/cms/assets/spazi0/alloggiati-outcome.webp","box":[0,0,624,1280],"width":624,"height":1280,"maxHeight":445,"callout":"matteo-sent"}}:n)}:g)};
  return s;
 });
 return {...project,slides};
}
async function applySpaziCaseStudy(data){
 const current=data.projects.find(p=>p.id==='spazi0-case-study');
 if(current){
 const previous=["Service Design","UX Engineering","Integrated Systems","Prototyping","User Journey Mapping"],revised=["Service Design","Prototyping","UX Engineering","Integrated Systems","User Journey Mapping"];
 const tags=JSON.stringify(current.tags)===JSON.stringify(previous)?revised:current.tags;
 if(current.spaziCaseStudyVersion===2){const template=JSON.parse(await fs.readFile(path.join(process.cwd(),'cms/spazi0-case-study.json'),'utf8'));const prearrival=template.slides.find(s=>s.id==='prearrival');const appointment=template.slides.find(s=>s.id==='appointment');const numbers={"appointment":"03","guest-host":"04","guest-assistance":"05","guest-departure":"07"};const slides=current.slides.filter(s=>s.id!=='login-preview'&&s.id!=='flexible').map(s=>s.id==='opening'?{...s,layout:'stack',blocks:s.blocks.filter(b=>!(b.type==='embed'&&b.value==='/spazi0-preview/'))}:s.id==='prearrival'&&!s.compactFlow?{...s,blocks:prearrival.blocks,nativeFlow:prearrival.nativeFlow,compactFlow:true}:s.id==='appointment'&&s.nativeFlow?.some(g=>g.nodes?.some(n=>n.crop?.source==='/cms/assets/spazi0/video-checkin.webp'))?{...s,label:appointment.label,blocks:appointment.blocks,nativeFlow:appointment.nativeFlow}:numbers[s.id]?{...s,label:s.label.replace(/^\d+/,numbers[s.id])}:s);return {...data,projects:data.projects.map(p=>p===current?normalizeSpaziRoles({...p,tags,slides}):p)};}
 const template=JSON.parse(await fs.readFile(path.join(process.cwd(),'cms/spazi0-case-study.json'),'utf8'));
 const byId=new Map(current.slides.map(s=>[s.id,s]));
 const rebuilt=new Set(['opening','guest-host','login-preview','prearrival','appointment']);
 const slides=template.slides.map(s=>{const old=byId.get(s.id);if(!old||rebuilt.has(s.id))return s;return {...s,blocks:old.blocks,...(old.nativeFlow?{nativeFlow:old.nativeFlow}:{}),...(old.nativeResearch?{nativeResearch:old.nativeResearch}:{})}});
 const ids=new Set(template.slides.map(s=>s.id));for(const old of current.slides)if(old.id!=='login-preview'&&old.id!=='flexible'&&!ids.has(old.id))slides.push({...old,chapter:old.chapter||'research'});
 return {...data,projects:data.projects.map(p=>p===current?normalizeSpaziRoles({...p,tags,slides,spaziCaseStudyVersion:2}):p)};
 }
 if(data.projects.some(p=>p.spaziCaseStudyInitialized))return data;
 const project=JSON.parse(await fs.readFile(path.join(process.cwd(),'cms/spazi0-case-study.json'),'utf8'));
 const projects=data.projects.map((p,i)=>i===0?{...p,spaziCaseStudyInitialized:true}:p);
 const index=projects.findIndex(p=>p.id==='parlor-case-study');
 projects.splice(index<0?0:index+1,0,project);
 return {...data,projects};
}
async function applyParlorCaseStudy(data){
 const current=data.projects.find(p=>p.id==='parlor-case-study');
 if(!current)return data;
 const template=JSON.parse(await fs.readFile(path.join(process.cwd(),'cms/parlor-case-study.json'),'utf8'));
 const {version,...replacement}=template;
 if(current.parlorCaseStudyVersion===version)return data;
 if([23,24,25].includes(current.parlorCaseStudyVersion)){
  const slides=addParlorDecisionContext(current.slides,template.slides);
  const tags=current.parlorCaseStudyVersion===23?template.tags:current.tags;
  return {...data,projects:data.projects.map(p=>p===current?{...p,slides,tags,parlorCaseStudyVersion:version}:p)};
 }
 if([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22].includes(current.parlorCaseStudyVersion)){
  const evidence=current.parlorCaseStudyVersion===1?upgradeParlorEvidence(current.slides,template.slides):current.slides;
  const members=current.parlorCaseStudyVersion<3?upgradeParlorMembers(evidence,template.slides):evidence;
  const designed=current.parlorCaseStudyVersion<4?upgradeParlorDesignSystem(members,template.slides):members;
  const journeys=current.parlorCaseStudyVersion<5?upgradeReaderJourneys(designed,template.slides):designed;
  const cta=current.parlorCaseStudyVersion<6?upgradeArticleCTA(journeys,template.slides):journeys;
  const architecture=current.parlorCaseStudyVersion<7?removeRedundantAdminArchitecture(cta,template.slides):cta;
  const states=current.parlorCaseStudyVersion<8?updateMembershipStates(architecture,template.slides):architecture;
  const article=current.parlorCaseStudyVersion<9?upgradeArticleReturn(states,template.slides):states;
  const diagram=current.parlorCaseStudyVersion<10?cleanMembershipDiagram(article):article;
  const checkout=current.parlorCaseStudyVersion<11?upgradeCheckoutEvidence(diagram,template.slides):diagram;
  const portal=current.parlorCaseStudyVersion<12?upgradePortalTree(checkout,template.slides):checkout;
  const dashboard=current.parlorCaseStudyVersion<14?addPortalDashboard(portal,template.slides):portal;
  const withPortal=current.parlorCaseStudyVersion<15?addPortalScreenshots(dashboard,template.slides):dashboard;
  const journey=current.parlorCaseStudyVersion<16?upgradeEventJourney(withPortal,template.slides):withPortal;
  const registration=current.parlorCaseStudyVersion<17?addRegistrationEvidence(journey,template.slides):journey;
  const cms=current.parlorCaseStudyVersion<18?organizeCmsWorkflow(registration,template.slides):registration;
  const membersFlow=current.parlorCaseStudyVersion<19?organizeSubscriberWorkflow(cms,template.slides):cms;
  const operations=current.parlorCaseStudyVersion<20?removeDuplicateEventOperations(membersFlow):membersFlow;
  const reader=current.parlorCaseStudyVersion<21?finishReaderJourney(operations):operations;
  const email=current.parlorCaseStudyVersion<22?upgradeEmailManagementTree(reader,template.slides):reader;
  const slides=addParlorDecisionContext(updateEmailTreeLabels(email),template.slides);
  return {...data,projects:data.projects.map(p=>p===current?{...p,slides,tags:template.tags,parlorCaseStudyVersion:version}:p)};
 }
 const previous={description:current.description,tech:current.tech,tags:current.tags,categories:current.categories,slides:current.slides};
 return {...data,projects:data.projects.map(p=>p===current?{...p,...replacement,parlorCaseStudyVersion:version,parlorCaseStudyBackup:previous}:p)};
}
// Add the new case-study content to saved projects without replacing editorial edits.
function addParlorDecisionContext(slides,defaults){
 const newBlocks={
  'parlor-hub':['wix-migration','wix-tradeoff'],
  'reader-signup':['signup-funnel','signup-feedback']
 };
 const outreach=defaults.find(slide=>slide.id==='admin-outreach');
 const alreadyHasOutreach=slides.some(slide=>slide.id===outreach.id);
 return slides.flatMap(slide=>{
  if(slide.id===outreach.id){
   const evidence=outreach.blocks.filter(block=>block.type==='image'&&!slide.blocks.some(saved=>saved.value===block.value));
   const context=outreach.blocks.find(block=>block.id==='outreach-context');
   const copy=slide.blocks.map(block=>block.value==="I added a CRM to manage outreach to organizations and partners. The contact directory and campaign dashboard bring together outreach history, scheduled follow-ups, visits and conversions so the team can see which relationships need attention and what each campaign led to."
    ?outreach.blocks.find(item=>item.id==='outreach-workflow'):block);
   if(!copy.some(block=>block.id===context.id))copy.unshift(context);
   return {...slide,layout:'tree',blocks:[...copy,...evidence]};
  }
  const ids=newBlocks[slide.id];
  if(ids){
   const source=defaults.find(item=>item.id===slide.id);
   const additions=source.blocks.filter(block=>ids.includes(block.id)&&!slide.blocks.some(saved=>saved.id===block.id));
   const blocks=slide.blocks.map(block=>block.id==='signup-feedback'&&block.value==="We’ve received complaints about the gate. “Subscribe to Keep Reading” can sound like a request to pay, even though readers can continue with a free account. We’re considering “Create a free account to keep reading,” with an explicit sign-in option and a plain-language explanation of newsletter enrollment. The screenshots show the current flow."
    ?source.blocks.find(item=>item.id===block.id):block);
   const migrated={...slide,blocks:[...blocks,...additions]};
   if(slide.id==='parlor-hub'&&slide.choices){
    const adminChoice=source.choices.find(choice=>choice.target==='admin-overview');
    migrated.choices=slide.choices.map(choice=>choice.target===adminChoice.target&&choice.description==='Custom CMS · Members · Events · Email automation'
     ?{...choice,description:adminChoice.description}:choice);
   }
   return migrated;
  }
  if(slide.id!=='admin-architecture')return slide;
  const architecture=slide.label==='08 · Technical architecture'?{...slide,label:'09 · Technical architecture'}:slide;
  return alreadyHasOutreach?architecture:[outreach,architecture];
 });
}
// Update only the stock evidence slots in a saved v1 study; preserve CMS edits and uploads.
function upgradeParlorEvidence(slides,defaults){
 const lookup=id=>defaults.find(s=>s.id===id);
 if(!slides.some(s=>s.id==='parlor-hub'))return slides;
 const replaceSlots={
  'admin-overview':{'Administration overview':'admin-dashboard-redacted.webp'},
  'admin-editor':{'Article editor':'admin-article-editor.webp','Media and publication settings':'admin-media-picker.webp'}
 };
 const addAssets={'admin-publishing':['admin-article-list.webp']};
 const stockEditor='The repository uses TipTap for rich-text editing and Cloudinary for media; screenshot slots below are reserved for the authentic working interface.';
 const result=[];
 for(const s of slides){
  const d=lookup(s.id);if(!d){result.push(s);continue;}
  let blocks=s.blocks.map(b=>{
   const name=replaceSlots[s.id]?.[b.caption];
   if(name&&b.type==='image'&&!b.value){
    const next=d.blocks.find(x=>x.value.endsWith('/'+name));return next||b;
   }
   if(s.id==='admin-editor'&&b.type==='text'&&b.value===stockEditor)return {...b,value:d.blocks[1].value};
   return b;
  });
  for(const name of addAssets[s.id]||[]){
   const next=d.blocks.find(x=>x.type==='image'&&x.value.endsWith('/'+name));
   if(next&&!blocks.some(b=>b.value===next.value))blocks.push(next);
  }
  const label=s.label&&/^0[4-7] · /.test(s.label)&&s.label.slice(2)===d.label.slice(2)?d.label:s.label;
  const choices=s.id==='parlor-hub'&&Array.isArray(s.choices)?s.choices.map(c=>c.target==='admin-overview'&&c.image==='/cms/assets/parlor/publishing.png'?{...c,image:d.choices[1].image}:c):s.choices;
  result.push({...s,label,blocks,...(choices?{choices}:{})});
  if(s.id==='admin-editor'&&!slides.some(x=>x.id==='admin-controls'))result.push(lookup('admin-controls'));
 }
 return result;
}
// Populate only the stock membership screenshot slot and insert the detail slide.
function upgradeParlorMembers(slides,defaults){
 if(!slides.some(s=>s.id==='parlor-hub'))return slides;
 const lookup=id=>defaults.find(s=>s.id===id);
 const result=[];
 for(const s of slides){
  if(s.id==='admin-members'){
   const image=lookup('admin-member-detail').blocks.find(b=>b.value.endsWith('/admin-subscribers-redacted.webp'));
   const blocks=s.blocks.map(b=>b.type==='image'&&!b.value&&b.caption==='Members / subscribers dashboard'?image:b);
   result.push({...s,blocks});
   if(!slides.some(x=>x.id==='admin-member-detail'))result.push(lookup('admin-member-detail'));
  }else if(['admin-comms','admin-architecture'].includes(s.id)){
   const d=lookup(s.id);
   result.push({...s,label:s.label?.slice(2)===d.label.slice(2)?d.label:s.label});
  }else result.push(s);
 }
 return result;
}
function upgradeParlorDesignSystem(slides,defaults){
 const choice=defaults.find(s=>s.id==='parlor-hub').choices.find(c=>c.target==='parlor-design-system');
 return slides.map(s=>s.id==='parlor-hub'&&Array.isArray(s.choices)&&!s.choices.some(c=>c.target===choice.target)?{...s,choices:[...s.choices,choice]}:s);
}
// Preserve customized text and media while upgrading the stock journey evidence.
function upgradeReaderJourneys(slides,defaults){
 const prior={"reader-signup":{"title":"MAKE THE FIRST STEP CLEAR","blocks":[{"type":"text","value":"The sign-up interface supports email/password and Google authentication. The explanatory notice sets expectations about free membership and newsletter enrollment, with an explicit choice to unsubscribe without losing membership.","caption":""},{"type":"text","value":"Design decision: preserve the return destination when an authentication step is triggered by another task, such as event registration.","caption":""},{"type":"image","value":"/cms/assets/parlor/signup.webp","caption":"Actual account registration screen"}]},"reader-plans":{"title":"A CLEAR MEMBERSHIP OFFER","blocks":[{"type":"text","value":"The Reader’s Circle plan communicates full digital access and benefits before payment. The design separates free account creation from paid membership, so users understand what they are choosing.","caption":""},{"type":"text","value":"System considerations: subscription plan selection, checkout, payment webhooks, access entitlements and account-level recovery.","caption":""},{"type":"image","value":"/cms/assets/parlor/plans.webp","caption":"Actual membership plan page"},{"type":"image","value":"","caption":"Checkout and post-payment confirmation"}]}};
 return slides.map(s=>{
  const old=prior[s.id],next=defaults.find(x=>x.id===s.id);if(!old||!next)return s;
  const entrance=next.blocks[2],destination=next.blocks[3],end=next.blocks[4];
  let blocks=s.blocks.map(b=>{
   const index=old.blocks.findIndex(x=>x.type===b.type&&x.value===b.value&&x.caption===b.caption);
   if(index===0||index===1)return next.blocks[index];
   if(index===2)return destination;
   if(index===3&&!b.value)return end;
   return b;
  });
  if(!blocks.some(b=>b.caption===entrance.caption||(entrance.value&&b.value===entrance.value))){const i=blocks.findIndex(b=>b.type!=='text');blocks.splice(i<0?blocks.length:i,0,entrance)}
  if(!blocks.some(b=>b.caption===end.caption)&&!blocks.some(b=>b.caption===old.blocks[3]?.caption)&&s.id==='reader-signup')blocks.push(end);
  return {...s,title:s.title===old.title?next.title:s.title,layout:s.layout==='split'?next.layout:s.layout,blocks};
 });
}
// Fill only the stock CTA placeholder; never overwrite a custom image.
function upgradeArticleCTA(slides,defaults){
 const evidence=defaults.find(s=>s.id==='reader-plans').blocks.find(b=>b.caption==='In-article CTA · become a paid subscriber');
 return slides.map(s=>s.id==='reader-plans'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&!b.value&&b.caption===evidence.caption?evidence:b)}:s);
}
// Keep the architecture diagram in the technical chapter rather than the dashboard overview.
function removeRedundantAdminArchitecture(slides,defaults){
 const diagram='/cms/assets/parlor/architecture.png';
 const closing=slides.find(s=>s.id==='admin-architecture');
 if(!closing)return slides;
 const evidence=defaults.find(s=>s.id==='admin-architecture').blocks.find(b=>b.type==='image'&&b.value===diagram);
 const overview=slides.find(s=>s.id==='admin-overview');
 if(!overview?.blocks.some(b=>b.type==='image'&&b.value===diagram))return slides;
 return slides.map(s=>{
  if(s.id==='admin-overview')return {...s,blocks:s.blocks.filter(b=>!(b.type==='image'&&b.value===diagram))};
  if(s.id==='admin-architecture'&&!s.blocks.some(b=>b.type==='image'&&b.value===diagram))return {...s,blocks:[...s.blocks,evidence]};
  return s;
 });
}
function updateMembershipStates(slides,defaults){
 const previous="Interaction states: existing accounts, email confirmation, duplicate identities, failed payment and cancellation. These are design considerations, not claimed measured outcomes.";
 const replacement=defaults.find(s=>s.id==='reader-membership').blocks.find(b=>b.type==='text'&&b.value.startsWith('The membership journey accounts for'));
 return slides.map(s=>s.id==='reader-membership'?{...s,blocks:s.blocks.map(b=>b.type==='text'&&b.value===previous?{...b,value:replacement.value}:b)}:s);
}
// Fill only the stock return-to-article image placeholder.
function upgradeArticleReturn(slides,defaults){
 const evidence=defaults.find(s=>s.id==='reader-signup').blocks.find(b=>b.caption==='Continue reading');
 return slides.map(s=>s.id==='reader-signup'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&!b.value&&b.caption===evidence.caption?evidence:b)}:s);
}
// Refresh the stock journey graphic and remove its redundant caption.
function cleanMembershipDiagram(slides){
 const oldCaption='Conceptual membership journey · account, subscription and entitlement states';
 return slides.map(s=>s.id==='reader-membership'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&b.value==='/cms/assets/parlor/membership.png'?{...b,value:'/cms/assets/parlor/membership-journey.png',caption:b.caption===oldCaption?'':b.caption}:b)}:s);
}
// Replace the empty checkout placeholder with the redacted payment screenshot.
function upgradeCheckoutEvidence(slides,defaults){
 const evidence=defaults.find(s=>s.id==='reader-plans').blocks.find(b=>b.value==='/cms/assets/parlor/stripe-checkout-redacted.webp');
 return slides.map(s=>s.id==='reader-plans'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&!b.value&&['Checkout & confirmation','Checkout and post-payment confirmation'].includes(b.caption)?evidence:b)}:s);
}
// Keep saved screenshots and custom text; organize the member portal by its actual navigation groups.
function upgradePortalTree(slides,defaults){
 const tree=defaults.find(s=>s.id==='reader-community');
 return slides.map(s=>{
  if(s.id!=='reader-community'||s.layout==='tree')return s;
  const images=s.blocks.filter(b=>b.type!=='text');
  const root=images.find(b=>b.caption==='Member dashboard')||images[0];
  const forum=images.find(b=>b.caption==='Forum / thread view'||b.caption==='Forums');
  const used=new Set([root,forum]);
  const defaults=tree.blocks.filter(b=>b.type!=='text');
  const nodes=defaults.map((b,i)=>{
   const existing=i===0?root:b.caption==='Forums'?forum:images.find(x=>x.caption?.toLowerCase()===b.caption.toLowerCase());
   if(existing){used.add(existing);return {...b,...existing,caption:b.caption,treeBranch:b.treeBranch,placeholder:b.placeholder||''}}
   return b;
  });
  for(const b of images)if(!used.has(b))nodes.push({...b,treeBranch:b.treeBranch||'Other pages'});
  return {...s,layout:'tree',blocks:[...s.blocks.filter(b=>b.type==='text'),...nodes]};
 });
}
// Fill an empty dashboard root or upgrade the stock cropped preview; preserve custom screenshots.
function addPortalDashboard(slides,defaults){
 const image=defaults.find(s=>s.id==='reader-community').blocks.find(b=>b.caption==='Member dashboard');
 return slides.map(s=>s.id==='reader-community'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&b.caption==='Member dashboard'&&(!b.value||b.value==='/cms/assets/parlor/portal-dashboard-overview.webp')?{...b,value:image.value,placeholder:''}:b)}:s);
}
// Populate the existing labeled portal nodes, retaining any uploaded custom images.
function addPortalScreenshots(slides,defaults){
 const images=new Map(defaults.find(s=>s.id==='reader-community').blocks.filter(b=>b.type==='image'&&b.treeBranch&&b.value).map(b=>[b.caption,b.value]));
 return slides.map(s=>s.id==='reader-community'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&!b.value&&images.has(b.caption)?{...b,value:images.get(b.caption),placeholder:''}:b)}:s);
}
// Arrange existing event evidence inside the six lifecycle stages. Keep customized copy and pictures.
function upgradeEventJourney(slides,defaults){
 const next=defaults.find(s=>s.id==='reader-events');
 return slides.map(s=>{
  if(s.id!=='reader-events'||s.layout==='journey')return s;
  const media=s.blocks.filter(b=>b.type!=='text');
  const detail=media.find(b=>b.caption==='Actual public event detail'||b.value==='/cms/assets/parlor/event.webp');
  const registration=media.find(b=>b.caption?.startsWith('Actual registration entry point')||b.value==='/cms/assets/parlor/registration.webp');
  const used=new Set([detail,registration]);
  const nodes=next.blocks.filter(b=>b.type!=='text').map(b=>{
   const original=b.journeyStage==='Discover event'?detail:b.journeyStage==='Identify attendee'?registration:null;
   return original&&original.value?{...b,value:original.value}:b;
  });
  for(const b of media)if(!used.has(b)&&b.value!=='/cms/assets/parlor/events.png')nodes.push({...b,journeyStage:b.journeyStage||'Additional evidence'});
  return {...s,layout:'journey',blocks:[...s.blocks.filter(b=>b.type==='text'),...nodes]};
 });
}
// Fill the stock registration outcome node without replacing custom image or note.
function addRegistrationEvidence(slides,defaults){
 const image=defaults.find(s=>s.id==='reader-events').blocks.find(b=>b.journeyStage==='Complete registration');
 return slides.map(s=>s.id==='reader-events'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&b.journeyStage==='Complete registration'&&!b.value&&b.caption==='Registration outcome'?{...b,value:image.value,caption:image.caption}:b)}:s);
}
// Move the article index into the editor workflow; retain edited copy and customized image URLs.
function organizeCmsWorkflow(slides,defaults){
 const publishing=slides.find(s=>s.id==='admin-publishing'), editor=slides.find(s=>s.id==='admin-editor');
 if(!editor)return slides;
 const next=defaults.find(s=>s.id==='admin-editor');
 const isIndex=b=>b.type==='image'&&(b.value==='/cms/assets/parlor/admin-article-list.webp'||b.caption?.startsWith('Article index ·'));
 const index=editor.blocks.find(isIndex)||publishing?.blocks.find(isIndex)||next.blocks.find(isIndex);
 const names=next.blocks.filter(b=>b.type==='image');
 const images=editor.blocks.filter(b=>b.type!=='text'&&!isIndex(b)).map(b=>{
  const stock=names.find(x=>x.value===b.value);
  return stock?{...b,caption:stock.caption}:b;
 });
 const indexNode={...index,caption:names[0].caption};
 return slides.map(s=>s.id==='admin-publishing'?{...s,blocks:s.blocks.filter(b=>!isIndex(b))}:s.id==='admin-editor'?{...s,layout:'flow',blocks:[...s.blocks.filter(b=>b.type==='text'),indexNode,...images]}:s);
}
// Move the directory beside its detail drawer and retain custom uploaded screenshots.
function organizeSubscriberWorkflow(slides,defaults){
 const members=slides.find(s=>s.id==='admin-members'),detail=slides.find(s=>s.id==='admin-member-detail');
 if(!detail)return slides;
 const next=defaults.find(s=>s.id==='admin-member-detail');
 const isDirectory=b=>b.type==='image'&&(b.value==='/cms/assets/parlor/admin-subscribers-redacted.webp'||b.caption==='Members / subscribers dashboard'||b.caption?.startsWith('Subscriber directory ·'));
 const storedDirectory=members?.blocks.find(isDirectory)||detail.blocks.find(isDirectory);
 const directory=next.blocks.find(isDirectory);
 const overlay=next.blocks.find(b=>b.value==='/cms/assets/parlor/admin-subscriber-drawer-overlay.webp');
 const isStockDrawer=b=>b.type==='image'&&b.value==='/cms/assets/parlor/admin-subscriber-detail-redacted.webp';
 const media=detail.blocks.filter(b=>b.type!=='text'&&!isDirectory(b)).map(b=>isStockDrawer(b)?{...b,value:overlay.value,caption:overlay.caption}:b);
 if(!media.length)media.push(overlay);
 return slides.map(s=>s.id==='admin-members'?{...s,blocks:s.blocks.filter(b=>!isDirectory(b))}:s.id==='admin-member-detail'?{...s,layout:'flow',blocks:[...s.blocks.filter(b=>b.type==='text'),{...directory,...storedDirectory,value:storedDirectory?.value||directory.value,caption:directory.caption},...media]}:s);
}
// Remove only the redundant admin event slide and update the two following numbered headings.
function removeDuplicateEventOperations(slides){
 return slides.filter(s=>s.id!=='admin-event-ops').map(s=>{
  if(s.id==='admin-comms'&&s.label?.startsWith('08 · '))return {...s,label:s.label.replace(/^08 · /,'07 · ')};
  if(s.id==='admin-architecture'&&s.label?.startsWith('09 · '))return {...s,label:s.label.replace(/^09 · /,'08 · ')};
  return s;
 });
}
// Remove the duplicate reader architecture slide and the explicitly redundant closing disclaimer.
function finishReaderJourney(slides){
 const disclaimer=' This is an ongoing platform, not a claim of completed or measured outcomes for every feature.';
 return slides.filter(s=>s.id!=='reader-wrap').map(s=>s.id==='admin-architecture'?{...s,blocks:s.blocks.map(b=>b.type==='text'?{...b,value:b.value.replace(disclaimer,'')}:b)}:s);
}
// Replace the email evidence placeholder with the navigable integration tree.
function upgradeEmailManagementTree(slides,defaults){
 const next=defaults.find(s=>s.id==='admin-comms');
 return slides.map(s=>{
  if(s.id!=='admin-comms'||s.layout==='tree')return s;
  const evidence=next.blocks.filter(b=>b.type!=='text');
  const existing=s.blocks.filter(b=>b.type!=='text');
  const root=existing.find(b=>b.caption==='Campaign and email automation interface')||existing[0];
  const nodes=evidence.map((b,i)=>i===0&&root?.value?{...b,value:root.value}:b);
  for(const b of existing)if(b!==root&&b.value&&!nodes.some(n=>n.value===b.value||n.caption===b.caption))nodes.push({...b,treeBranch:b.treeBranch||'Additional evidence'});
  return {...s,layout:'tree',blocks:[...s.blocks.filter(b=>b.type==='text'),...nodes]};
 });
}
function updateEmailTreeLabels(slides){
 const labels={'Email Management · campaigns overview':'Email Management · campaigns & delivery tracking','Automation triggers and delivery states':'Automation management'};
 return slides.map(s=>s.id==='admin-comms'?{...s,blocks:s.blocks.map(b=>b.type==='image'&&Object.hasOwn(labels,b.caption)?{...b,caption:labels[b.caption]}:b)}:s);
}
function publicProject(p){const {parlorCaseStudyBackup,...publicFields}=p;return publicFields;}
async function request(e,route,{method='GET',body,token=e.key,headers={}}={}){
 const r=await fetch(e.url+route,{method,headers:{apikey:token===e.key?e.key:e.anon,Authorization:'Bearer '+token,'Content-Type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
 let result;try{result=await r.json()}catch{result=null}
 if(!r.ok)throw fail(r.status===401?401:502,'Storage or authentication request failed ('+r.status+').');
 return result;
}
function cookie(req){return (req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('portfolio_session='))?.split('=')[1]}
function setCookie(res,value,age){res.setHeader('Set-Cookie','portfolio_session='+value+'; Path=/; Max-Age='+age+'; HttpOnly; Secure; SameSite=Strict')}
async function requireAdmin(req,e){
 let token=cookie(req);if(!token)throw fail(401,'Sign in first.');
 const u=await request(e,'/auth/v1/user',{token});if(u.email?.toLowerCase()!==e.email)throw fail(403,'Not authorized.');
}
async function state(e){
 const rows=await request(e,'/rest/v1/portfolio_cms?id=eq.1&select=projects,revision');
 return applySpaziCaseStudy(await applyParlorCaseStudy(rows[0]||{projects:await getSeed(),revision:0}));
}
function sameOrigin(req){const origin=req.headers.origin; if(origin&&new URL(origin).host!==req.headers.host)throw fail(403,'Invalid origin.')}
function mediaUrl(v){return typeof v==='string' && (v==='/spazi0-preview/'||v==='/spazi0-preview/logo.png'||v===''||/^https:\/\//i.test(v)||/^storage:[a-z0-9/_.-]+$/i.test(v)||/^\/cms\/assets\/[a-z0-9_-]+\/[a-z0-9_-]+\.(png|webp|jpg|jpeg)$/i.test(v))}
function validate(projects){
 if(!Array.isArray(projects)||projects.length>100)throw fail(400,'Invalid projects.');
 const ids=new Set();
 for(const p of projects){
  if(!p||typeof p.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)||p.id.length>100||ids.has(p.id)||!['visible','hidden'].includes(p.status)||typeof p.title!=='string'||!p.title.trim()||!['wide','split'].includes(p.layout))throw fail(400,'Invalid project.');
  ids.add(p.id);if(!Array.isArray(p.tags)||!Array.isArray(p.categories)||!Array.isArray(p.slides)||!Array.isArray(p.cardFields)||!mediaUrl(p.cover?.url)||!['none','image','video','embed'].includes(p.cover?.type))throw fail(400,'Invalid project content.');
  if(p.slides.length>100||p.cardFields.some(f=>!mediaUrl(f.value))||(p.modalFields||[]).some(f=>!mediaUrl(f.value)))throw fail(400,'Invalid media.');
  if(p.coverItems!==undefined&&(!Array.isArray(p.coverItems)||p.coverItems.length>24||!['grid','stack'].includes(p.coverArrangement)||p.coverItems.some(m=>!m||!['image','video','embed','desktop-mockup','mobile-mockup'].includes(m.type)||!mediaUrl(m.value)||typeof m.label!=='string'||m.label.length>500||!['contain','cover'].includes(m.fit)||!['auto','wide','square','portrait'].includes(m.ratio)||(m.previewUrl!==undefined&&!mediaUrl(m.previewUrl)))))throw fail(400,'Invalid cover media.');
  for(const s of p.slides){
   if(s?.chapter!==undefined&&(typeof s.chapter!=='string'||s.chapter.length>80))throw fail(400,'Invalid case study chapter.');
   if(s?.layout!==undefined&&!['stack','split','grid','flow','tree','journey'].includes(s.layout))throw fail(400,'Invalid slide layout.');
   if(s?.choices!==undefined&&(!Array.isArray(s.choices)||s.choices.length>12||s.choices.some(c=>!c||!mediaUrl(c.image)||typeof c.target!=='string'||typeof c.title!=='string'||typeof c.eyebrow!=='string'||typeof c.description!=='string'||c.title.length>200||c.description.length>1000||c.eyebrow.length>200)))throw fail(400,'Invalid case study choices.');
   if(!s||!Array.isArray(s.fields)||!Array.isArray(s.blocks)||s.blocks.length>50||s.fields.some(f=>typeof f.value!=='string'||(f.kind==='media'&&!mediaUrl(f.value)))||s.blocks.some(b=>!['text','image','video','embed'].includes(b.type)||typeof b.value!=='string'||(b.type!=='text'&&!mediaUrl(b.value))))throw fail(400,'Invalid slide.');
  }
 }
 if(JSON.stringify(projects).length>3000000)throw fail(413,'Project data too large.');
}
async function signedAssets(e,projects){
 const keys=new Set(); const scan=v=>{if(typeof v==='string'&&v.startsWith('storage:'))keys.add(v.slice(8));else if(v&&typeof v==='object')Object.values(v).forEach(scan)};scan(projects);
 const media={};if(keys.size){
  const result=await request(e,'/storage/v1/object/sign/'+bucket,{method:'POST',body:{paths:[...keys],expiresIn:900}});
  for(const item of result||[])if(item.signedURL||item.signedUrl)media['storage:'+item.path]=e.url+'/storage/v1'+(item.signedURL||item.signedUrl);
 }
 return media;
}
module.exports=async(req,res)=>{
 const e=env(), action=new URL(req.url,'http://localhost').searchParams.get('action')||'public';
 try{
  if(req.method!=='GET')sameOrigin(req);
  const missing=Object.entries({SUPABASE_URL:e.url,SUPABASE_ANON_KEY:e.anon,SUPABASE_SERVICE_ROLE_KEY:e.key,CMS_ADMIN_EMAIL:e.email}).filter(([,value])=>!value).map(([name])=>name);
  const configured=missing.length===0;
  if(action==='public'&&req.method==='GET'){
   const data=configured?await state(e):await applySpaziCaseStudy(await applyParlorCaseStudy({projects:await getSeed(),revision:0}));
   const projects=data.projects.filter(p=>p.status==='visible').map(publicProject);
   if(!data.projects.some(p=>p.id==='nrg-energia-case-study')){
    const nrg=await fs.readFile(path.join(process.cwd(),'cms/nrg-energia-case-study.json'),'utf8');
    projects.push(JSON.parse(nrg));
   }
   return json(res,200,{projects,media:configured?await signedAssets(e,projects):{},configured});
  }
  if(!configured)throw fail(503,'CMS setup required. Missing Vercel environment variables: '+missing.join(', ')+'.');
  if(action==='login'&&req.method==='POST'){
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   if(typeof body.email!=='string'||body.email.toLowerCase()!==e.email||typeof body.password!=='string')throw fail(401,'Invalid credentials.');
   let auth;try{auth=await request(e,'/auth/v1/token?grant_type=password',{method:'POST',token:e.anon,body:{email:body.email,password:body.password}})}catch{throw fail(401,'Invalid credentials.')}
   setCookie(res,auth.access_token,Math.min(auth.expires_in||3600,3600));return json(res,200,{ok:true});
  }
  if(action==='logout'&&req.method==='POST'){setCookie(res,'',0);return json(res,200,{ok:true});}
  await requireAdmin(req,e);
  if(action==='admin'&&req.method==='GET'){const data=await state(e);return json(res,200,{...data,media:await signedAssets(e,data.projects)});}
  if(action==='admin'&&req.method==='PUT'){
   const body=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   validate(body.projects);if(!Number.isInteger(body.revision)||body.revision<0)throw fail(400,'Invalid revision.');
   if(body.revision===0){
    try{await request(e,'/rest/v1/portfolio_cms',{method:'POST',body:{id:1,projects:body.projects,revision:1},headers:{Prefer:'return=minimal'}})}catch{throw fail(409,'Content changed. Reload before editing.')}
   }else{
    const rows=await request(e,'/rest/v1/portfolio_cms?id=eq.1&revision=eq.'+body.revision,{method:'PATCH',body:{projects:body.projects,revision:body.revision+1},headers:{Prefer:'return=representation'}});
    if(!rows.length)throw fail(409,'Content changed. Reload before editing.');
   }
   return json(res,200,{revision:body.revision+1});
  }
  if(action==='upload'&&req.method==='POST'){
   const b=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
   if(!['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime'].includes(b.type)||!Number.isFinite(b.size)||b.size<=0||b.size>50*1024*1024)throw fail(400,'Choose a supported image or video under 50 MB.');
   const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/avif':'avif','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov'})[b.type];
   const key=crypto.randomUUID()+'.'+ext;
   const r=await request(e,'/storage/v1/object/upload/sign/'+bucket+'/'+key,{method:'POST',body:{}});
   return json(res,200,{url:e.url+'/storage/v1'+r.url,value:'storage:'+key});
  }
  return json(res,404,{error:'Not found.'});
 }catch(error){return json(res,error.status||500,{error:error.status?error.message:'CMS request failed.'});}
};

