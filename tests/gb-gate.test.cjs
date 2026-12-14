const assert=require('node:assert/strict'),api=require('../api/gb-study');
const pw='unit-test-password-only-1234567890';
process.env.GB_CASE_STUDY_PASSWORD=pw;process.env.SUPABASE_URL='https://db.example.test';process.env.SUPABASE_SERVICE_ROLE_KEY='mock-secret';
let fetches=0;global.fetch=async url=>{fetches++;assert.match(url,/storage\/v1\/object\/authenticated\/portfolio-private\//);if(url.includes('/previews/'))return new Response(JSON.stringify({html:'<!doctype html><html>SIMULATED PREVIEW</html>'}));return new Response(JSON.stringify({id:'gb-system-case-study',tags:['Product Design','UX Engineering','Creative Direction','Integrated Systems'],slides:[{blocks:[{type:'text',value:'NONPUBLIC TEST CONTENT'},{type:'image',value:'private:media/demo.webp'}]}]}),{status:200})};
async function call(method='GET',body,cookie='',query='',origin='https://portfolio.example.test'){let data;const req={method,url:'/api/gb-study'+query,body,headers:{cookie,host:'portfolio.example.test',origin}};const res={headers:{},setHeader(k,v){this.headers[k]=v},end(s){data=JSON.parse(s)}};await api(req,res);return {status:res.statusCode,headers:res.headers,data};}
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
 console.log('PASS: password gate, private content, cookie integrity, cross-origin rejection, no media leak before authorization, strict asset paths, no cache, missing configuration fails closed.');
})().catch(e=>{console.error(e);process.exit(1)})
