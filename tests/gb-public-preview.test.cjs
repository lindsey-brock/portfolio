const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),api=require('../api/gb-preview');
process.env.SUPABASE_URL='https://example.test';process.env.SUPABASE_SERVICE_ROLE_KEY='test-server-key';process.env.GB_CASE_STUDY_PASSWORD='';
let requests=[];
global.fetch=async(url,options)=>{requests.push(url);assert.equal(options.headers.Authorization,'Bearer test-server-key');return new Response(JSON.stringify({html:'<!doctype html><html>Test offline demo</html>'}));};
async function call(query,method='GET'){
 let result;const req={method,url:'/api/gb-preview'+query,headers:{}},res={headers:{},setHeader(k,v){this.headers[k]=v},end(s){result=JSON.parse(s)}};await api(req,res);return {status:res.statusCode,result,headers:res.headers};
}
(async()=>{
 for(const view of ['website','connect','installer']){const r=await call('?view='+view);assert.equal(r.status,200);assert.match(r.result.html,/Test offline demo/);assert.match(r.headers['Cache-Control'],/no-store/);assert.equal(requests.at(-1),'https://example.test/storage/v1/object/authenticated/portfolio-private/previews/'+view+'.json');}
 for(const q of ['','?view=../case-study','?view=website&asset=media/secret.webp','?view=website&view=connect','?view=constructor'])assert.equal((await call(q)).status,404);
 assert.equal((await call('?view=website','POST')).status,405);assert.equal(requests.length,3);
 const c= {window:{},document:{createElement:()=>({}),head:{append(){}},addEventListener(){}},fetch:async(url,opts)=>{assert.equal(url,'/api/gb-preview?view=website');assert.equal(opts.credentials,'same-origin');return {ok:true,json:async()=>({html:'<!doctype html><html><style>select{color:white}</style><select id=page></select>demo</html>'})}}};
 vm.createContext(c);vm.runInContext(fs.readFileSync('cms/gb-gate.js','utf8'),c);assert.deepEqual(Array.from(c.window.PortfolioGBGate.card.tags),['Product Design','UX Engineering','Integrated Systems']);const styled=await c.window.PortfolioGBGate.previewContent('website');assert.match(styled,/demo/);assert.match(styled,/padding:9px 14px 9px 16px/);assert.match(styled,/gb-page-list/);assert.match(styled,/aria-haspopup/);assert.match(styled,/select.dispatchEvent/);assert.match(styled,/aria-selected/);assert.match(styled,/<select id=page>/);
 console.log('PASS: public previews independent of password, Vercel same-origin credentials retained, strict paths only and no private media exposure');
})().catch(e=>{console.error(e);process.exit(1)});
