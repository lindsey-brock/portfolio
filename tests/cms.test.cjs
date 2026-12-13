const assert=require('node:assert/strict');
const api=require('../api/cms.js');
const seed=require('../cms/seed.json');
let row=null;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
global.fetch=async (url,o={})=>{
 const u=new URL(url),method=o.method||'GET',body=o.body&&JSON.parse(o.body);
 if(u.pathname==='/auth/v1/token')return body.password==='test-password'?json({access_token:'fake-test-token',expires_in:3600}):json({},401);
 if(u.pathname==='/auth/v1/user')return o.headers.Authorization==='Bearer fake-test-token'?json({email:'admin@example.test'}):json({},401);
 if(u.pathname==='/rest/v1/portfolio_cms'){
  if(method==='GET')return json(row?[row]:[]);
  if(method==='POST'){if(row)return json({},409);row=body;return json({});}
  if(method==='PATCH'){if(Number(u.searchParams.get('revision').split('.')[1])!==row.revision)return json([]);row={...row,...body};return json([row]);}
 }
 if(u.pathname.startsWith('/storage/v1/object/upload/sign'))return json({url:'/object/upload/sign/portfolio-media/a.png?token=test'});
 if(u.pathname.startsWith('/storage/v1/object/sign'))return json(body.paths.map(path=>({path,signedURL:'/object/sign/portfolio-media/'+path+'?token=test'})));
 throw Error('Unexpected request '+url);
};
async function call(action,method='GET',body,cookie='',origin='https://portfolio.example.test'){
 let result;const req={url:'/api/cms?action='+action,method,body,headers:{host:'portfolio.example.test',origin,cookie}};
 const res={headers:{},setHeader(k,v){this.headers[k]=v},end(s){result=JSON.parse(s)}};
 await api(req,res);return {status:res.statusCode,data:result,headers:res.headers};
}
(async()=>{
 for(const k of ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','CMS_ADMIN_EMAIL'])delete process.env[k];
 let r=await call('public');assert.equal(r.status,200);assert.equal(r.data.projects.length,seed.length);const published=r.data.projects.find(p=>p.id==='parlor-case-study');assert.equal(published.slides.length,17);assert.equal(published.slides[0].choices.length,3);assert.ok(published.tech.includes('Netlify'));assert.ok(!published.tech.includes('Vercel'));assert.equal(published.parlorCaseStudyBackup,undefined);
 const missing=await call('admin');assert.equal(missing.status,503);for(const name of ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','CMS_ADMIN_EMAIL'])assert.ok(missing.data.error.includes(name));
 Object.assign(process.env,{SUPABASE_URL:'https://mock.example.test',SUPABASE_ANON_KEY:'test-anon',SUPABASE_SERVICE_ROLE_KEY:'test-service',CMS_ADMIN_EMAIL:'admin@example.test'});
 assert.equal((await call('admin')).status,401);
 r=await call('login','POST',{email:'admin@example.test',password:'test-password'});assert.equal(r.status,200);assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);
 const ck='portfolio_session=fake-test-token';
 r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects.length,6);
 const p=r.data.projects;assert.ok(p[0].parlorCaseStudyBackup);assert.deepEqual(p[0].cover,seed[0].cover);assert.equal(p[0].slides[0].choices[0].target,'reader-overview');p[0].status='hidden';p[1].title='Edited';p[1].cover={type:'none',url:''};p[1].coverItems=[{type:'image',value:'storage:abc.png',label:'Demo',ratio:'portrait',fit:'contain'},{type:'desktop-mockup',value:'https://example.test/desktop',label:'Desktop',ratio:'auto',fit:'contain'},{type:'mobile-mockup',value:'https://example.test/mobile',label:'Mobile',ratio:'auto',fit:'contain',previewUrl:'https://example.test/preview'}];p[1].coverArrangement='stack';
 assert.equal((await call('admin','PUT',{projects:p,revision:0},ck,'https://evil.example.test')).status,403);
 assert.equal((await call('admin','PUT',{projects:p,revision:0})).status,401);
 r=await call('admin','PUT',{projects:p,revision:0},ck);assert.equal(r.status,200);assert.equal(r.data.revision,1);assert.equal(row.projects[0].parlorCaseStudyVersion,8);assert.equal(row.projects[0].slides.length,17);
 r=await call('public');assert.equal(r.data.projects.length,5);assert.equal(r.data.projects[0].title,'Edited');assert.ok(r.data.media['storage:abc.png']);assert.equal(r.data.projects[0].coverItems[0].label,'Demo');assert.deepEqual(r.data.projects[0].coverItems.map(m=>m.type),['image','desktop-mockup','mobile-mockup']);const invalid=structuredClone(p);invalid[1].coverItems[0].ratio='bogus';assert.equal((await call('admin','PUT',{projects:invalid,revision:1},ck)).status,400);
 assert.equal((await call('admin','PUT',{projects:p,revision:0},ck)).status,409);
 assert.equal((await call('upload','POST',{type:'application/octet-stream',size:100},ck)).status,400);
 assert.equal((await call('upload','POST',{type:'image/png',size:100},ck)).status,200);
 // A previously saved v1 study must receive evidence without losing user edits.
 const v1=structuredClone(row.projects[0]);v1.parlorCaseStudyVersion=1;v1.status='visible';v1.description='Custom saved project description';v1.slides=v1.slides.filter(s=>!['admin-controls','admin-member-detail'].includes(s.id));v1.slides.find(s=>s.id==='admin-members').blocks[2]={type:'image',value:'',caption:'Members / subscribers dashboard'};const editor=v1.slides.find(s=>s.id==='admin-editor');editor.blocks[2]={type:'image',value:'https://example.test/custom-editor.jpg',caption:'Article editor'};editor.blocks[3]={type:'image',value:'',caption:'Media and publication settings',placeholder:'Old slot'};v1.slides.find(s=>s.id==='admin-publishing').blocks.pop();row.projects[0]=v1;
 r=await call('admin','GET',undefined,ck);const updated=r.data.projects[0];assert.equal(updated.parlorCaseStudyVersion,8);assert.equal(updated.description,'Custom saved project description');assert.ok(updated.slides.find(s=>s.id==='admin-controls'));assert.equal(updated.slides.find(s=>s.id==='admin-editor').blocks[2].value,'https://example.test/custom-editor.jpg');assert.match(updated.slides.find(s=>s.id==='admin-editor').blocks[3].value,/admin-media-picker/);assert.ok(updated.slides.find(s=>s.id==='admin-publishing').blocks.some(b=>b.value.endsWith('/admin-article-list.webp')));
 assert.ok(updated.slides.find(s=>s.id==='admin-member-detail'));assert.match(updated.slides.find(s=>s.id==='admin-members').blocks[2].value,/admin-subscribers-redacted/);
 const v2=structuredClone(updated);v2.parlorCaseStudyVersion=2;v2.slides=v2.slides.filter(s=>s.id!=='admin-member-detail');v2.slides.find(s=>s.id==='admin-members').blocks[2]={type:'image',value:'https://example.test/my-custom-list.jpg',caption:'Members / subscribers dashboard'};row.projects[0]=v2;r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects[0].slides.find(s=>s.id==='admin-members').blocks[2].value,'https://example.test/my-custom-list.jpg');assert.ok(r.data.projects[0].slides.find(s=>s.id==='admin-member-detail'));
 const v3=structuredClone(r.data.projects[0]);v3.parlorCaseStudyVersion=3;v3.slides[0].choices=v3.slides[0].choices.filter(c=>c.target!=='parlor-design-system');v3.description='Retain saved custom summary';row.projects[0]=v3;r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects[0].description,'Retain saved custom summary');assert.equal(r.data.projects[0].slides[0].choices.filter(c=>c.target==='parlor-design-system').length,1);
 const v4=structuredClone(r.data.projects[0]);v4.parlorCaseStudyVersion=4;const v4plans=v4.slides.find(s=>s.id==='reader-plans');v4plans.layout='split';v4plans.blocks=[{type:'text',value:'Custom text',caption:''},{type:'image',value:'/cms/assets/parlor/plans.webp',caption:'Actual membership plan page'},{type:'image',value:'https://example.test/checkout.jpg',caption:'Checkout and post-payment confirmation'}];row.projects[0]=v4;r=await call('admin','GET',undefined,ck);const flow=r.data.projects[0].slides.find(s=>s.id==='reader-plans');assert.equal(flow.layout,'flow');assert.equal(flow.blocks[0].value,'Custom text');assert.equal(flow.blocks[1].caption,'In-article CTA · become a paid subscriber');assert.equal(flow.blocks[2].value,'/cms/assets/parlor/membership-offer-detail.webp');assert.equal(flow.blocks[3].value,'https://example.test/checkout.jpg');
 const v5=structuredClone(r.data.projects[0]);v5.parlorCaseStudyVersion=5;v5.slides.find(s=>s.id==='reader-plans').blocks[1]={type:'image',value:'',caption:'In-article CTA · become a paid subscriber',placeholder:'Screenshot not pictured'};row.projects[0]=v5;r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects[0].slides.find(s=>s.id==='reader-plans').blocks[1].value,'/cms/assets/parlor/article-paid-cta.webp');assert.equal(r.data.projects[0].parlorCaseStudyVersion,8);
 const v6=structuredClone(r.data.projects[0]);v6.parlorCaseStudyVersion=6;const v6overview=v6.slides.find(s=>s.id==='admin-overview');v6overview.title='Custom dashboard title';v6overview.blocks.push({type:'image',value:'/cms/assets/parlor/architecture.png',caption:'Conceptual shared platform architecture'});row.projects[0]=v6;r=await call('admin','GET',undefined,ck);const updatedOverview=r.data.projects[0].slides.find(s=>s.id==='admin-overview');assert.equal(updatedOverview.title,'Custom dashboard title');assert.ok(!updatedOverview.blocks.some(b=>b.value==='/cms/assets/parlor/architecture.png'));assert.ok(updatedOverview.blocks.some(b=>b.value.endsWith('/admin-dashboard-redacted.webp')));assert.ok(r.data.projects[0].slides.find(s=>s.id==='admin-architecture').blocks.some(b=>b.value==='/cms/assets/parlor/architecture.png'));
 const v7=structuredClone(r.data.projects[0]);v7.parlorCaseStudyVersion=7;v7.slides.find(s=>s.id==='reader-membership').blocks[1].value="Interaction states: existing accounts, email confirmation, duplicate identities, failed payment and cancellation. These are design considerations, not claimed measured outcomes.";row.projects[0]=v7;r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects[0].slides.find(s=>s.id==='reader-membership').blocks[1].value,"The membership journey accounts for existing accounts, duplicate email addresses, identity verification, payment failures and subscription cancellation. Each state requires distinct feedback, recovery pathways and access rules.");
 console.log('CMS regression tests passed (mock Supabase).');
})().catch(e=>{console.error(e);process.exitCode=1});


