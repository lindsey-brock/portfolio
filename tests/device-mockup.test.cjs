const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.events={};this.style={};this.dataset={};this.attrs={};this.parent=null;this.className='';this.classes=new Set();this.classList={add:name=>this.classes.add(name),remove:name=>this.classes.delete(name)};}
 append(...children){for(const child of children){child.parent=this;this.children.push(child)}}
 get firstElementChild(){return this.children[0]}
 get isConnected(){return !!this.parent?.isConnected||this.root===true}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.events[k]=fn}
 showModal(){this.open=true}
 close(){this.open=false;this.events.close()}
 remove(){this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null}
 focus(){this.focused=true}
}
const head=new El('head'),body=new El('body');head.root=body.root=true;let observer;const queue=[];
const context={URL,URLSearchParams,location:new URL('https://portfolio.example.test/digital-products/'),document:{createElement:t=>new El(t),head,body},window:{},ResizeObserver:class{constructor(fn){observer=this;this.fn=fn;this.targets=[]}observe(el){this.targets.push(el)}unobserve(el){this.targets=this.targets.filter(e=>e!==el)}},requestAnimationFrame:f=>queue.push(f)};
vm.runInNewContext(fs.readFileSync('cms/shared.js','utf8'),context);const C=context.window.PortfolioCMS;
assert.equal(C.isMockup('desktop-mockup'),true);assert.equal(C.isMockup('mobile-mockup'),true);assert.equal(C.isMockup('embed'),false);
assert.equal(C.deviceMockup('desktop-mockup','javascript:void(0)',{}),null);
const desktop=C.deviceMockup('desktop-mockup','https://example.test/site',{},'Project');
const mobile=C.deviceMockup('mobile-mockup','https://example.test/mobile',{},'Mobile demo','https://example.test/alternate');
body.append(desktop,mobile);queue.splice(0).forEach(f=>f());
assert.equal(observer.targets.length,2);const [ds,ms]=observer.targets;
observer.fn([{target:ds,contentRect:{width:420}},{target:ms,contentRect:{width:195}}]);
assert.equal(ds.firstElementChild.style.width,'1680px');assert.equal(ds.firstElementChild.style.height,'1050px');assert.equal(ds.firstElementChild.style.transform,'scale(0.25)');
assert.equal(ms.firstElementChild.style.width,'390px');assert.equal(ms.firstElementChild.style.height,'844px');assert.equal(ms.firstElementChild.style.transform,'scale(0.5)');
const click={preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}};const opener=desktop.children.at(-1);opener.events.click(click);assert.ok(click.prevented&&click.stopped);let dialog=body.children.at(-1),[header,stage]=dialog.children;assert.equal(dialog.open,true);assert.equal(stage.dataset.view,'desktop');assert.equal(stage.firstElementChild.src,'https://example.test/site');assert.equal(body.style.overflow,'hidden');
assert.ok(stage.firstElementChild.classes.has('cms-frame-pending'));
assert.equal(stage.children[1].attrs['aria-label'],'Loading Project');
stage.firstElementChild.events.load();
assert.equal(stage.children.length,1);
assert.ok(!stage.firstElementChild.classes.has('cms-frame-pending'));
header.children[1].children[0].events.click();assert.equal(stage.dataset.view,'mobile');assert.equal(header.children[1].children[0].attrs['aria-pressed'],'true');assert.equal(stage.firstElementChild.src,'https://example.test/site');
header.children[3].events.click();assert.ok(!body.children.includes(dialog));assert.equal(opener.focused,true);
mobile.children.at(-1).events.click(click);dialog=body.children.at(-1);[header,stage]=dialog.children;assert.equal(stage.dataset.view,'mobile');assert.equal(stage.firstElementChild.src,'https://example.test/alternate');header.children[3].events.click();
const spazi=C.deviceMockup('mobile-mockup','/spazi0-preview/?journey=guest',{},'Guest journey');
body.append(spazi);
const spaziFrame=observer.targets.at(-1).firstElementChild;
assert.equal(spaziFrame.src,'/spazi0-preview/?journey=guest&mockup=1');
spazi.children.at(-1).events.click(click);
dialog=body.children.at(-1);
[header,stage]=dialog.children;
assert.ok(dialog.className.includes('cms-mobile-only'));
assert.equal(header.children.length,2);
assert.equal(stage.dataset.view,'mobile');
assert.equal(stage.firstElementChild.src,'/spazi0-preview/?journey=guest');
header.children[1].events.click();
assert.equal(spazi.children.at(-1).focused,true);
console.log('PASS: mockup scaling, desktop/mobile switching, alternate URLs, Spazi:0 mobile-only preview, and focus restoration');
