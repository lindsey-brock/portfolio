const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const template=require('../cms/parlor-case-study.json'), seed=require('../cms/seed.json');
const p={...seed[0],...template};
let track={children:[],querySelectorAll:()=>[],replaceChildren(...els){this.children=els}},navCalls=[],refresh=0;
const footer={querySelector:()=>({textContent:''})};
const context={URLSearchParams,location:{search:'',pathname:'/parlor-case-study/'},document:{getElementById:()=>track,querySelector:()=>footer,createElement:()=>({}),head:{append(){}},title:''},window:{goTo:i=>navCalls.push(i),cmsRefreshSlides:()=>refresh++},console,PortfolioCMS:{get:async()=>({projects:[p],media:{}}),seed:async()=>seed,node:()=>({}),projectLink:()=>'/parlor-case-study/',slide:(p,s,media,i,nav)=>({id:s.id,nav,chapter:s.chapter})}};
(async()=>{await vm.runInNewContext(fs.readFileSync('cms/case.js','utf8'),context);assert.deepEqual(track.children.map(s=>s.id),['parlor-hub']);let hub=track.children[0];assert.ok(hub.nav.hasTarget('reader-overview'));hub.nav.open('reader-overview');assert.equal(track.children.length,8);assert.equal(track.children[1].id,'reader-overview');assert.ok(track.children.slice(1).every(s=>s.chapter==='reader'));assert.equal(navCalls.at(-1),1);
track.children[1].nav.back();assert.deepEqual(track.children.map(s=>s.id),['parlor-hub']);track.children[0].nav.open('admin-overview');assert.equal(track.children.length,10);assert.ok(track.children.slice(1).every(s=>s.chapter==='admin'));assert.equal(navCalls.at(-1),1);assert.equal(refresh,4);
for(const s of template.slides){for(const block of s.blocks)if(block.value.startsWith('/cms/assets/'))assert.ok(fs.existsSync('.'+block.value),block.value);for(const choice of s.choices||[])assert.ok(fs.existsSync('.'+choice.image));}
console.log('PASS: chooser chapter navigation, independent slide decks, existing hub return, and all template media assets');})().catch(e=>{console.error(e);process.exitCode=1});
