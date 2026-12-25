const assert=require('node:assert/strict'),api=require('../api/gb-study');
const pw='unit-test-password-only-1234567890';
process.env.GB_CASE_STUDY_PASSWORD=pw;process.env.SUPABASE_URL='https://db.example.test';process.env.SUPABASE_SERVICE_ROLE_KEY='mock-secret';
let fetches=0,connectFixture;global.fetch=async url=>{fetches++;assert.match(url,/storage\/v1\/object\/authenticated\/portfolio-private\//);if(url.endsWith('/media/connect.webp')||url.endsWith('/media/demo.webp'))return new Response('demo bytes');if(url.includes('/previews/'))return new Response(JSON.stringify({html:'<!doctype html><html>SIMULATED PREVIEW</html>'}));return new Response(JSON.stringify(connectFixture||{id:'gb-system-case-study',tags:['Product Design','UX Engineering','Creative Direction','Integrated Systems'],slides:[{blocks:[{type:'text',value:'NONPUBLIC TEST CONTENT'},{type:'image',value:'private:media/demo.webp'}]}]}),{status:200})};
async function call(method='GET',body,cookie='',query='',origin='https://portfolio.example.test'){let data;const req={method,url:'/api/gb-study'+query,body,headers:{cookie,host:'portfolio.example.test',origin}};const res={headers:{},setHeader(k,v){this.headers[k]=v},end(s){data=Buffer.isBuffer(s)?s:JSON.parse(s)}};await api(req,res);return {status:res.statusCode,headers:res.headers,data};}
(async()=>{
 let r=await call();assert.equal(r.status,401);assert.equal(fetches,0);assert.match(r.headers['Cache-Control'],/no-store/);
 assert.equal((await call('GET',null,'','?asset=media/demo.webp')).status,401);assert.equal(fetches,0);
 assert.equal((await call('GET',null,'','?preview=website&asset=media/demo.webp')).status,404);assert.equal(fetches,0);
 assert.equal((await call('POST',{password:'incorrect'})).status,401);assert.equal(fetches,0);
 assert.equal((await call('POST',{password:pw},'','','https://other.example.test')).status,403);
 r=await call('POST',{password:pw});assert.equal(r.status,200);assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);const cookie=r.headers['Set-Cookie'].split(';')[0];
 assert.equal((await call('GET',null,cookie+'tampered')).status,401);assert.equal(fetches,0);
 r=await call('GET',null,cookie);assert.equal(r.status,200);assert.equal(r.data.projects[0].slides[0].blocks[0].value,'NONPUBLIC TEST CONTENT');assert.deepEqual(r.data.projects[0].tags,['Product Design','UX Engineering','Integrated Systems']);assert.equal(r.data.media['private:media/demo.webp'],'/api/gb-study?asset=media%2Fdemo.webp');
 assert.equal((await call('GET',null,cookie,'?asset=../case-study.json')).status,404);
 assert.equal((await call('GET',null,cookie,'?asset=media/subdir/x.webp')).status,404);
 for(const kind of ['website','connect'])assert.equal((await call('GET',null,'','?preview='+kind)).status,404);
 assert.equal((await call('GET',null,cookie,'?preview=../case-study')).status,404);assert.equal((await call('GET',null,cookie,'?preview=website&asset=media/demo.webp')).status,404);
 process.env.GB_CASE_STUDY_PASSWORD='';assert.equal((await call('GET',null,cookie)).status,503);assert.equal((await call('GET',null,'','?preview=website')).status,404);assert.equal((await call('GET',null,'','?preview=connect')).status,404);assert.equal((await call('GET',null,'','?asset=media/demo.webp')).status,503);assert.equal((await call('GET',null,'','?preview=website&preview=connect')).status,404);
 process.env.VERCEL_GIT_COMMIT_REF='preview/parlor-case-study';
 process.env.VERCEL_ENV='production';
 process.env.GB_CASE_STUDY_PASSWORD=pw;
 assert.equal((await call()).status,401);
 process.env.VERCEL_ENV='preview';
 process.env.VERCEL_GIT_COMMIT_REF='preview/other';
 assert.equal((await call()).status,401);
 process.env.VERCEL_GIT_COMMIT_REF='preview/parlor-case-study';
 delete process.env.GB_CASE_STUDY_PASSWORD;
 r=await call();
 assert.equal(r.status,200);
 assert.match(r.headers['Cache-Control'],/no-store/);
 assert.match(r.headers['X-Robots-Tag'],/noindex/);
 r=await call('GET',null,'','?asset=media/demo.webp');
 assert.equal(r.status,200);
 assert.equal(r.headers['Content-Type'],'image/webp');
 assert.equal(r.data.toString(),'demo bytes');
 const beforeUnknownAsset=fetches;
 assert.equal((await call('GET',null,'','?asset=media/unlisted.webp')).status,404);
 assert.equal(fetches,beforeUnknownAsset+1);
 assert.equal((await call('POST',{password:pw})).status,503);
 process.env.VERCEL_ENV='production';
 process.env.GB_CASE_STUDY_PASSWORD=pw;
 assert.equal((await call('GET',null,'','?scope=connect')).status,404);
 connectFixture={
  id:'gb-system-case-study',title:'GB System',description:'Unpublished website context',tags:[],
  connectHub:{hub:'gb-connect-hub',client:'client-start',installer:'installer-start'},
  slides:[
   {id:'gb-hub',blocks:[{type:'image',value:'private:media/demo.webp'}]},
   {id:'website-start',chapter:'website',blocks:[{type:'text',value:'Unpublished website chapter'}]},
   {id:'gb-connect-hub',chapter:'connect',choices:[{target:'client-start'},{target:'installer-start'},{target:'website-start',image:'private:media/demo.webp'}],blocks:[]},
   {id:'client-start',chapter:'client',blocks:[{type:'image',value:'private:media/connect.webp'}]},
   {id:'installer-start',chapter:'installer',blocks:[]}
  ]
 };
 r=await call('GET',null,'','?scope=connect');
 assert.equal(r.status,200);
 assert.equal(r.data.projects[0].title,'GB System Connect');
 assert.deepEqual(r.data.projects[0].slides.map(slide=>slide.id),['gb-connect-hub','client-start','installer-start']);
 assert.deepEqual(r.data.projects[0].slides[0].choices.map(choice=>choice.target),['client-start','installer-start']);
 assert.equal(r.data.projects[0].description,undefined);
 assert.deepEqual(Object.keys(r.data.media),['private:media/connect.webp']);
 assert.equal((await call('GET',null,'','?asset=media/connect.webp')).status,401);
 assert.equal((await call('GET',null,'',r.data.media['private:media/connect.webp'].split('/api/gb-study')[1])).status,200);
 const beforePrivateImage=fetches;
 assert.equal((await call('GET',null,'','?scope=connect&asset=media/demo.webp')).status,404);
 assert.equal(fetches,beforePrivateImage+1);
 assert.equal((await call('GET',null,'','?scope=website')).status,401);
 assert.equal((await call('GET',null,cookie)).data.projects[0].slides.length,5);
 console.log('PASS: password gate, private content, cookie integrity, cross-origin rejection, no media leak before authorization, strict asset paths, no cache, missing configuration fails closed.');
})().catch(e=>{console.error(e);process.exit(1)})
