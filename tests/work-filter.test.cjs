const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('digital-products/index.html','utf8');
const selectHtml=html.match(/<select class="filter-select" id="workFilter">[\s\S]*?<\/select>/)[0];
const parsed=[...selectHtml.matchAll(/<option value="([^"]+)">([^<]+)<\/option>/g)];
assert.deepEqual(parsed.map(x=>x[1]),['all','platform-architecture','integrated-systems','web-design','brand-design-system']);
const context={window:{},document:{getElementById:()=>null}};
const js=fs.readFileSync('cms/work-filter.js','utf8');vm.runInNewContext(js,context);
const cats=p=>Array.from(context.window.PortfolioWorkFilter.categories(p));
assert.deepEqual(cats({id:'parlor-case-study',categories:['platform','editorial']}),['platform-architecture','web-design','brand-design-system']);
assert.deepEqual(cats({id:'gb-system-case-study',categories:['platform']}),['integrated-systems','web-design','brand-design-system']);
assert.deepEqual(cats({id:'foreign-regime-changes',categories:['data-viz']}),['web-design']);
assert.deepEqual(cats({id:'parlor-case-study',categories:['integrated-systems']}),['integrated-systems']);
assert.deepEqual(cats({id:'new',categories:['platform'],tags:['Integrated Systems','Design System']}),['platform-architecture','integrated-systems','brand-design-system']);
const home=fs.readFileSync('cms/home.js','utf8');
assert.match(home,/PortfolioWorkFilter\.categories\(p\)\.join/);
assert.match(home,/sep\.hidden=!match/);
assert.match(fs.readFileSync('cms/portfolio.css','utf8'),/\.work-filter-options\{[^}]*background:#151515/);
const doc={activeElement:null,documentElement:{dataset:{}},querySelectorAll:()=>cards,addEventListener(){}};
function el(){return {events:{},attrs:{},dataset:{},children:[],classList:{add(){}},hidden:false,
 addEventListener(k,f){this.events[k]=f},setAttribute(k,v){this.attrs[k]=v},append(...x){this.children.push(...x)},
 querySelector(){return this.children[0]||(this.children[0]=el())},focus(){doc.activeElement=this},after(x){this.afterElement=x},
 dispatchEvent(e){this.events[e.type]?.(e)},contains(x){return this===x||this.children.some(c=>c.contains(x))},
 fire(k,e={}){this.events[k]?.(e)}};}
const select=el();select.options=parsed.map(x=>({value:x[1],textContent:x[2]}));select.value='all';
Object.defineProperty(select,'selectedOptions',{get(){return select.options.filter(o=>o.value===select.value);}});
const label=el();doc.getElementById=id=>id==='workFilter'?select:label;doc.createElement=el;
const cards=['platform-architecture web-design','integrated-systems web-design'].map(c=>{let card=el(),sep=el();card.dataset.category=c;sep.dataset.separator='true';card.previousElementSibling=sep;return card;});
vm.runInNewContext(js,{window:{},document:doc,Event:function(type){this.type=type;}});
const [trigger,menu]=select.afterElement.children;
assert.equal(select.hidden,true);trigger.fire('click');assert.equal(menu.hidden,false);assert.equal(trigger.attrs['aria-expanded'],'true');
menu.children[2].fire('click');assert.equal(select.value,'integrated-systems');assert.equal(cards[0].hidden,true);assert.equal(cards[1].hidden,false);assert.equal(cards[0].previousElementSibling.hidden,true);assert.equal(menu.hidden,true);assert.equal(menu.children[2].attrs['aria-selected'],'true');
trigger.fire('keydown',{key:'ArrowDown',preventDefault(){}});assert.equal(doc.activeElement,menu.children[2]);menu.fire('keydown',{key:'Home',preventDefault(){}});menu.fire('keydown',{key:'Enter',preventDefault(){}});assert.equal(select.value,'all');assert.ok(cards.every(c=>!c.hidden));assert.equal(doc.activeElement,trigger);
console.log('PASS: custom portfolio topic dropdown, keyboard selection, legacy categories, visible card and separator filtering');
