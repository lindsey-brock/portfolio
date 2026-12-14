const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El{constructor(tag,cls='',text=''){this.tagName=tag;this.className=cls;this.textContent=text;this.children=[];this.attrs={};this.classList={add:(...c)=>{this.className+=' '+c.join(' ')}}}append(...x){this.children.push(...x)}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){(this.events??={})[k]=v}}
const ctx={window:{},document:{createElement:t=>new El(t),head:new El('head'),addEventListener(){}},console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('cms/gb-gate.js','utf8'),ctx);vm.runInContext(fs.readFileSync('cms/shared.js','utf8'),ctx);
ctx.PortfolioGBGate=ctx.window.PortfolioGBGate;ctx.C=ctx.window.PortfolioCMS;ctx.media={};
const home=fs.readFileSync('cms/home.js','utf8');vm.runInContext(home.slice(home.indexOf(' function renderGBPreviews'),home.indexOf(' function renderCard')),ctx);
const p=ctx.window.PortfolioGBGate.card,visual=new El('div');
ctx.renderGBPreviews(p,visual);
assert.match(p.description,/smart building management platform/);
assert.match(p.gbPreviews[1].label,/smart building management app/);
assert.equal(visual.children.length,2);
const [website,app]=visual.children;assert.equal(website.children[0].children.length,2);
assert.equal(website.children[2].tagName,'button');assert.equal(app.children[2].tagName,'button');assert.ok(website.children[2].events.click);assert.ok(app.children[0].events.click);
const imgs=[website.children[0].children[0].children[0],website.children[0].children[1].children[0],app.children[0].children[0].children[0]];
for(const img of imgs){assert.equal(img.tagName,'img');assert.ok(img.src.startsWith('/cms/assets/gb/'));assert.ok(fs.existsSync('.'+img.src));}
for(const f of ['favicon.svg','favicon.ico'])assert.ok(fs.existsSync(f));
assert.match(fs.readFileSync('index.html','utf8'),/href="\/favicon.svg\?v=4"/);
assert.equal(p.slides.length,0);
console.log('PASS: desktop/mobile and app preview frames use existing static assets, favicon exists, and case-study data remains gated');
