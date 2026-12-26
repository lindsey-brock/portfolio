const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const products=fs.readFileSync('digital-products/index.html','utf8');
const study=fs.readFileSync('parlor-case-study/index.html','utf8');
const home=fs.readFileSync('cms/home.js','utf8');
const caseRenderer=fs.readFileSync('cms/case.js','utf8');
// Keep the generated fallback readable with JavaScript disabled and out of the first paint while the CMS loads.
assert.match(products,/data-cms-slot="parlor-case-study" hidden><\/div>/);
assert.match(products,/html:not\(\[data-cms-work-ready="true"\]\) .work-card/);
assert.match(products,/cms-skeleton-grid/);
assert.doesNotMatch(products,/An independent intersectional print and digital magazine|parlorOverlay|parlorClose|id="flipbookModal"/);
assert.match(study,/data-static-case-study/);
assert.match(study,/html\[data-parlor-case-load="pending"\] #track/);
assert.match(study,/parlor-load-status" role="status" aria-label="Loading The Parlor case study" aria-busy="true">\s*<div class="cms-skeleton"/);
assert.match(study,/data-parlor-case-load="fallback"\] .parlor-fallback-note/);
assert.match(study,/<h1[^>]*>The Parlor Magazine/);
assert.match(study,/Next\.js · React · Node\.js · Supabase/);
assert.match(study,/Technical architecture/);
assert.match(study,/rel="canonical" href="https:\/\/www.lindseybrockmorales.com\/parlor-case-study\/"/);
assert.doesNotMatch(study,/>Loading The Parlor case study/);
assert.doesNotMatch(study,/Wix Velo|The Parlor needed to exist|SLIDE 01 — HERO/);
assert.match(caseRenderer,/refreshError/);
assert.match(home,/cmsOnly\?null:base,cmsOnly\?null:idx/);
assert.match(home,/cmsOnly&&idx>=0\)cards\[idx\].remove\(\)/);
assert.match(home,/if\(status\)status.hidden=true/);
const bootstrap=study.match(/<script>\s*([^<]*window\.parlorCaseLoad[^<]*)<\/script>/)[1];
const dataset={};
const timers=new Map();
let timerId=0;
const bootstrapContext={
 document:{documentElement:{dataset}},window:{},
 setTimeout(callback,delay){timers.set(++timerId,{callback,delay});return timerId},
 clearTimeout(id){timers.delete(id)}
};
vm.runInNewContext(bootstrap,bootstrapContext);
assert.equal(dataset.parlorCaseLoad,'pending');
assert.equal(timers.get(1).delay,30000);
bootstrapContext.window.parlorCaseLoad.beginRequest();
assert.equal(timers.has(1),false);
assert.equal(timers.get(2).delay,25000);
timers.get(2).callback();
assert.equal(bootstrapContext.window.parlorCaseLoad.expired,true);
bootstrapContext.window.parlorCaseLoad.finish();
assert.equal(dataset.parlorCaseLoad,undefined);
assert.equal(timers.size,0);

// Give the renderer an eligible legacy slide and confirm Parlor bypasses it.
(async()=>{
 const id='parlor-case-study';
 const published={id:'overview',legacyIndex:0,fields:[],blocks:[]};
 const staticStudy={};
 const currentSlide={};
 let renderedDeck, errorNotice, seedCalls=0, requests=0, finished=0;
 const load={expired:false,beginRequest(){requests++},finish(){finished++}};
 const choiceGrid={before(node){errorNotice=node}};
 staticStudy.querySelector=selector=>selector==='.cms-choice-grid'?choiceGrid:null;
 const track={
  querySelectorAll:()=>[staticStudy],
  querySelector:selector=>selector==='[data-static-case-study]'?staticStudy:null,
  replaceChildren(...slides){renderedDeck=slides}
 };
 const footer={querySelector:()=>({})};
 const document={
  getElementById:()=>track,
  querySelector:()=>footer,
  createElement:()=>({}),
  head:{append(){}}
 };
 const PortfolioCMS={
  async get(){assert.equal(requests,1);return {projects:[{id,slides:[published]}],media:{}}},
  async seed(){seedCalls++;return [{id,slides:[published]}]},
  applyFields(){assert.fail('Parlor must not update a legacy slide in place')},
  slide(project,slide){assert.equal(project.id,id);assert.equal(slide,published);return currentSlide},
  node(tag,cls,text){return {text,children:[],setAttribute(){},addEventListener(){},append(...nodes){this.children.push(...nodes)}}}
 };
 // Renderer catches runtime errors, so record them and fail the test explicitly.
 const errors=[];
 const context={document,PortfolioCMS,URLSearchParams,location:new URL('https://portfolio.example.test/parlor-case-study/'),window:{parlorCaseLoad:load,cmsRefreshSlides(){}},console:{error:e=>errors.push(e)}};
 await vm.runInNewContext(caseRenderer,context);
 assert.deepEqual(errors,[]);
 assert.deepEqual(renderedDeck,[currentSlide]);
 assert.equal(seedCalls,0);
 assert.equal(finished,1);

 renderedDeck=undefined;
 PortfolioCMS.get=async()=>{throw new Error('Public API unavailable')};
 await vm.runInNewContext(caseRenderer,context);
 assert.deepEqual(errors,[]);
 assert.equal(renderedDeck,undefined);
 assert.match(errorNotice.children[0].text,/You can still read the published case study/);
 assert.equal(finished,2);

 // A response arriving after fallback must not replace the visible static study.
 let respond;
 PortfolioCMS.get=()=>new Promise(resolve=>{respond=resolve});
 const pending=vm.runInNewContext(caseRenderer,context);
 load.expired=true;
 respond({projects:[{id,slides:[published]}],media:{}});
 await pending;
 assert.equal(renderedDeck,undefined);
 assert.equal(finished,2);
 console.log('PASS: CMS-only Parlor card and deck, published HTML fallback, and no obsolete initial-content flash');
})().catch(error=>{console.error(error);process.exitCode=1;});
