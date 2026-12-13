const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf("const video=document.getElementById('heroVideo')"),end=html.indexOf('// REGIME MODAL',start);
assert.ok(html.includes('id="introSkip"'));assert.ok(start>=0&&end>start);
function run({played=false,width=1440}={}){
 const nodes={},timers=new Map(),session={heroPlayed:played?'true':null};let next=0;
 const node=()=>({style:{},hidden:false,events:{},classList:{classes:new Set(),add(c){this.classes.add(c)}},addEventListener(k,fn){this.events[k]=fn},removeEventListener(k){delete this.events[k]},pause(){this.paused=true},prepend(el){nodes[el.id]=el},focus(){this.focused=true}});
 const get=id=>nodes[id]||(nodes[id]=node());
 const doc={getElementById:id=>id==='introStill'?nodes[id]||null:get(id),querySelector:get,createElement:node,body:node(),documentElement:node()};
 const context={document:doc,window:{innerWidth:width},sessionStorage:{getItem:k=>session[k],setItem:(k,v)=>session[k]=v},setTimeout:(fn,ms)=>{timers.set(++next,{fn,ms});return next},clearTimeout:id=>timers.delete(id)};
 vm.runInNewContext(html.slice(start,end),context);return {get,doc,timers,session,nodes};
}
for(const action of ['introSkip','clickLayer']){
 const r=run();assert.equal(r.get('introSkip').hidden,false);assert.equal(r.doc.body.style.overflow,'hidden');r.get(action).events.click();assert.equal(r.get('introSkip').hidden,true);assert.equal(r.get('heroVideo').paused,true);assert.ok(r.nodes.introStill);assert.equal(r.get('clickLayer').style.display,'none');assert.equal(r.doc.body.style.overflow,'');assert.equal(r.session.heroPlayed,'true');assert.ok(r.get('heroContent').classList.classes.has('reveal'));assert.ok(r.get('nav').classList.classes.has('visible'));assert.ok(r.get('.hero-title').focused);assert.ok(![...r.timers.values()].some(t=>t.ms===15000));r.get('heroVideo').events.ended({});assert.ok(![...r.timers.values()].some(t=>t.ms===1700));
}
const returning=run({played:true});assert.equal(returning.get('introSkip').hidden,true);assert.ok(returning.get('nav').classList.classes.has('visible'));assert.ok(returning.nodes.introStill);
const normal=run();normal.get('heroVideo').events.ended({});assert.equal(normal.get('introSkip').hidden,true);assert.equal(normal.session.heroPlayed,'true');
const mobile=run({width:390});assert.equal(mobile.get('introSkip').hidden,true);assert.equal(mobile.session.heroPlayed,'true');
console.log('PASS: intro skip button, click anywhere, returning session, natural completion, and mobile behavior');
