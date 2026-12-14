const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/Against the Cloud<\/h3>[\s\S]*August 2026[\s\S]*aria-controls="printBookDialog"/);
for(const n of ['cover',...Array.from({length:12},(_,i)=>i+44)]){
 const b=fs.readFileSync('cms/assets/against-the-cloud/'+n+'.webp');
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
}
function node(){
 return {style:{},dataset:{},children:[],events:{},clientWidth:1200,clientHeight:760,addEventListener(k,f){this.events[k]=f},append(x){this.children.push(x)},setAttribute(){},replaceChildren(){this.children=[]},scrollTo(){},focus(){},showModal(){this.open=true},close(){this.open=false;this.events.close()},fire(k,e={}){this.events[k]?.(e)}};
}
const names=['.print-book-stage','.print-book-spread','[data-prev]','[data-next]','[data-plus]','[data-minus]','.print-book-count','output','[data-close]','[data-fit]'];
const elements=Object.fromEntries(names.map(n=>[n,node()]));
const launch=node(),dialog=node(),body=node(),mobile=node();mobile.matches=false;
dialog.querySelector=n=>elements[n];
vm.runInNewContext(fs.readFileSync('cms/print-flipbook.js','utf8'),{
 document:{querySelector:()=>launch,createElement:()=>dialog,body},
 matchMedia:()=>mobile,Image:function(){return node()},getComputedStyle:()=>({paddingLeft:'18',paddingRight:'18',paddingTop:'18',paddingBottom:'18'}),ResizeObserver:function(){this.observe=()=>{}}
});
const spread=elements['.print-book-spread'],caption=elements['.print-book-count'],next=elements['[data-next]'],prev=elements['[data-prev]'];
launch.fire('click');assert.equal(dialog.open,true);assert.deepEqual(spread.children.map(x=>x.src.split('/').pop()),['44.webp','45.webp']);assert.equal(prev.disabled,true);
next.fire('click');assert.match(caption.textContent,/46–47/);
dialog.fire('keydown',{key:'End',preventDefault(){}});assert.match(caption.textContent,/54–55/);assert.equal(next.disabled,true);
elements['[data-plus]'].fire('click');assert.equal(elements.output.textContent,'150%');
elements['[data-fit]'].fire('click');assert.equal(elements.output.textContent,'100%');
elements['[data-close]'].fire('click');assert.equal(dialog.open,false);
mobile.matches=true;launch.fire('click');assert.equal(spread.children.length,1);next.fire('click');assert.match(caption.textContent,/Page 45/);
mobile.matches=false;mobile.fire('change');assert.deepEqual(spread.children.map(x=>x.src.split('/').pop()),['44.webp','45.webp']);
console.log('PASS: print assets, spread and mobile page navigation, zoom, keyboard ends, and close');

const css=fs.readFileSync('cms/print-flipbook.css','utf8');
assert.match(css,/\.report-card\.print-report\{display:grid;grid-template-columns:clamp\(128px,14vw,200px\) minmax\(0,1fr\)/);
assert.match(css,/\.print-report \.print-report-cover\{width:100%;max-width:200px;max-height:204px/);
assert.match(css,/max-width:640px[^\n]*width:120px/);
console.log('PASS: cover thumbnail is constrained and the grid overrides the generic card display');

assert.match(html,/<div class="print-report-copy">[\s\S]*?<p class="report-desc">[^<]+<\/p>\s*<\/div>\s*<div class="report-footer">/);
assert.match(css,/\.print-report > \.report-footer\{grid-column:1 \/ -1;width:100%/);
console.log('PASS: print card footer spans both columns and is independent of the text');
