const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const home=fs.readFileSync('index.html','utf8'),listing=fs.readFileSync('creative-direction/index.html','utf8'),study=fs.readFileSync('creative-direction/the-world-were-building/index.html','utf8');
assert.match(home,/<a class="overview-card" href="\/creative-direction\/">/);
assert.match(listing,/CREATIVE DIRECTION<\/h1>/);
assert.match(listing,/href="\/creative-direction\/the-world-were-building\/"/);
assert.match(study,/Creative Director &amp; Illustrator/);
assert.ok(study.includes('All illustrations by Lindsey Brock Morales, pen-and-ink etching with watercolor, digitally composited for print.'));
assert.ok(study.includes('this new world takes form in the eye of the beholder.'));
assert.ok(study.includes('https://theparlormagazine.com/issue/dfcbace2-9956-4669-8e63-a475aa371a80'));
assert.equal((study.match(/class="creative-slide" id="slide-/g)||[]).length,7);
for(const n of ['cover','digital-cover','56','57','72','73','poster-cyberdeck','poster-electronics']){
 const path='cms/assets/creative-direction/'+n+'.webp';
 assert.ok(study.includes('/'+path));
 assert.equal(fs.readFileSync(path).subarray(8,12).toString(),'WEBP');
}
assert.match(study,/data-rotate="true"/);
assert.match(study,/<button class="overview-link" type="button" data-print-book-launch aria-haspopup="dialog" aria-controls="printBookDialog">Read the print article/);
assert.match(study,/print-flipbook\.js/);assert.doesNotMatch(study,/href="\/written-works\/">Read the print article/);
function el(){return {hidden:false,disabled:false,dataset:{},attrs:{},events:{},children:[],addEventListener(k,f){this.events[k]=f},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},append(a){this.children.push(a)},querySelector(){return this.child||=el()},focus(){},showModal(){this.open=true},close(){this.open=false;this.events.close?.()}}}
const slides=Array.from({length:7},el),prev=el(),next=el(),count=el(),dots=el(),stage=el(),dialog=el(),zoom=el(),img=el(),close=el();
zoom.dataset={zoom:'/cover',alt:'Cover'};dialog.querySelector=s=>s==='img'?img:close;
const printDialog=el();const listeners={};const document={querySelectorAll:s=>s==='[data-slide]'?slides:[zoom],querySelector:s=>({'[data-prev]':prev,'[data-next]':next,'.creative-zoom':dialog})[s],getElementById:id=>({creativeSlideCount:count,creativeDots:dots,creativeSlides:stage,printBookDialog:printDialog})[id],createElement:el,addEventListener:(k,f)=>listeners[k]=f};
vm.runInNewContext(fs.readFileSync('cms/creative-case.js','utf8'),{document,window:{scrollTo(){}}});
assert.equal(count.textContent,'01 / 07');assert.equal(prev.disabled,true);next.events.click();assert.equal(count.textContent,'02 / 07');assert.equal(slides[0].hidden,true);assert.equal(slides[1].hidden,false);
dots.children[6].events.click();assert.equal(next.disabled,true);assert.equal(count.textContent,'07 / 07');
printDialog.open=true;listeners.keydown({key:'ArrowLeft',preventDefault(){}});assert.equal(count.textContent,'07 / 07');printDialog.open=false;listeners.keydown({key:'ArrowLeft',preventDefault(){}});assert.equal(count.textContent,'06 / 07');zoom.events.click();assert.equal(dialog.open,true);assert.equal(img.alt,'Cover');close.events.click();assert.equal(dialog.open,false);
console.log('PASS: Creative Direction route, seven slides, artwork credits, supplied assets, live issue, slide navigation and zoom');

assert.match(fs.readFileSync('cms/portfolio-overview.css','utf8'),/img\[src\$="\/creative-direction\/digital-cover\.webp"\]\{clip-path:inset\(1\.2% \.8% 0 \.8%/);
console.log('PASS: digital cover screenshot edges are masked in all contexts');
