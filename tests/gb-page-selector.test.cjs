const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let doc,win;
class El{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.listeners={};this.hidden=false}
 setAttribute(k,v){this.attrs[k]=v}
 append(...els){for(const el of els){if(el.parent)el.parent.children=el.parent.children.filter(x=>x!==el);el.parent=this;this.children.push(el)}}
 closest(tag){return this.parent?.tag===tag?this.parent:null}
 after(el){const p=this.parent;p.children.splice(p.children.indexOf(this)+1,0,el);el.parent=p}
 addEventListener(n,fn){(this.listeners[n]??=[]).push(fn)}
 dispatchEvent(e){for(const fn of this.listeners[e.type]||[])fn(e)}
 focus(){doc.activeElement=this}
 scrollIntoView(){}
 contains(el){return el===this||this.children.some(x=>x.contains(el))}
 find(id){return this.id===id?this:this.children.map(c=>c.find(id)).find(Boolean)}
}
const header=new El('header'),label=new El('label'),native=new El('select'),frame=new El('iframe');native.id='page';frame.id='frame';label.append(native);header.append(label,frame);
native.options=[{text:'Home'},{text:'Domotica'},{text:'Privacy'}];native.selectedIndex=0;
Object.defineProperty(native,'selectedOptions',{get(){return [native.options[native.selectedIndex]]}});
doc=new El('document');doc.append(header);doc.getElementById=id=>doc.find(id);doc.createElement=tag=>new El(tag);win=new El('window');
const source=fs.readFileSync('cms/gb-gate.js','utf8'),fn=source.slice(source.indexOf(' function enhancement()'),source.indexOf(' function styleWebsitePreview'));
vm.runInNewContext(fn+'\nenhancement();',{document:doc,window:win,queueMicrotask:fn=>fn(),Event:class{constructor(t){this.type=t}}});
const trigger=doc.find('gb-page-trigger'),list=doc.find('gb-page-list'),value=doc.find('gb-page-value');assert.ok(native.hidden&&label.hidden&&list.hidden);
assert.equal(value.textContent,'Home');
trigger.dispatchEvent({type:'click'});assert.equal(trigger.attrs['aria-expanded'],'true');assert.equal(doc.activeElement,list.children[0]);
list.dispatchEvent({type:'keydown',key:'ArrowDown',preventDefault(){}});assert.equal(doc.activeElement,list.children[1]);
list.dispatchEvent({type:'keydown',key:'Enter',preventDefault(){}});assert.equal(native.selectedIndex,1);assert.equal(value.textContent,'Domotica');assert.equal(list.hidden,true);assert.equal(doc.activeElement,trigger);
native.selectedIndex=2;win.dispatchEvent({type:'message'});assert.equal(value.textContent,'Privacy');assert.equal(list.children[2].attrs['aria-selected'],'true');
trigger.dispatchEvent({type:'click'});list.dispatchEvent({type:'keydown',key:'Escape',preventDefault(){}});assert.equal(list.hidden,true);
trigger.dispatchEvent({type:'click'});doc.dispatchEvent({type:'pointerdown',target:frame});assert.equal(list.hidden,true);
console.log('PASS: portfolio-styled listbox, selection, keyboard navigation, internal route synchronization and dismissal');
