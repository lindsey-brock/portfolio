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
 let r=await call('public');assert.equal(r.status,200);assert.equal(r.data.projects.length,seed.length);const published=r.data.projects.find(p=>p.id==='parlor-case-study');assert.equal(published.slides.length,15);assert.equal(published.slides[0].choices.length,2);assert.ok(published.tech.includes('Netlify'));assert.ok(!published.tech.includes('Vercel'));assert.equal(published.parlorCaseStudyBackup,undefined);
 const missing=await call('admin');assert.equal(missing.status,503);for(const name of ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY','CMS_ADMIN_EMAIL'])assert.ok(missing.data.error.includes(name));
 Object.assign(process.env,{SUPABASE_URL:'https://mock.example.test',SUPABASE_ANON_KEY:'test-anon',SUPABASE_SERVICE_ROLE_KEY:'test-service',CMS_ADMIN_EMAIL:'admin@example.test'});
 assert.equal((await call('admin')).status,401);
 r=await call('login','POST',{email:'admin@example.test',password:'test-password'});assert.equal(r.status,200);assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);
 const ck='portfolio_session=fake-test-token';
 r=await call('admin','GET',undefined,ck);assert.equal(r.data.projects.length,6);
 const p=r.data.projects;assert.ok(p[0].parlorCaseStudyBackup);assert.deepEqual(p[0].cover,seed[0].cover);assert.equal(p[0].slides[0].choices[0].target,'reader-overview');p[0].status='hidden';p[1].title='Edited';p[1].cover={type:'none',url:''};p[1].coverItems=[{type:'image',value:'storage:abc.png',label:'Demo',ratio:'portrait',fit:'contain'},{type:'desktop-mockup',value:'https://example.test/desktop',label:'Desktop',ratio:'auto',fit:'contain'},{type:'mobile-mockup',value:'https://example.test/mobile',label:'Mobile',ratio:'auto',fit:'contain',previewUrl:'https://example.test/preview'}];p[1].coverArrangement='stack';
 assert.equal((await call('admin','PUT',{projects:p,revision:0},ck,'https://evil.example.test')).status,403);
 assert.equal((await call('admin','PUT',{projects:p,revision:0})).status,401);
 r=await call('admin','PUT',{projects:p,revision:0},ck);assert.equal(r.status,200);assert.equal(r.data.revision,1);assert.equal(row.projects[0].parlorCaseStudyVersion,1);assert.equal(row.projects[0].slides.length,15);
 r=await call('public');assert.equal(r.data.projects.length,5);assert.equal(r.data.projects[0].title,'Edited');assert.ok(r.data.media['storage:abc.png']);assert.equal(r.data.projects[0].coverItems[0].label,'Demo');assert.deepEqual(r.data.projects[0].coverItems.map(m=>m.type),['image','desktop-mockup','mobile-mockup']);const invalid=structuredClone(p);invalid[1].coverItems[0].ratio='bogus';assert.equal((await call('admin','PUT',{projects:invalid,revision:1},ck)).status,400);
 assert.equal((await call('admin','PUT',{projects:p,revision:0},ck)).status,409);
 assert.equal((await call('upload','POST',{type:'application/octet-stream',size:100},ck)).status,400);
 assert.equal((await call('upload','POST',{type:'image/png',size:100},ck)).status,200);
 console.log('CMS regression tests passed (mock Supabase).');
})().catch(e=>{console.error(e);process.exitCode=1});
