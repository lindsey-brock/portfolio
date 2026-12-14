const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.className='';this.text=''}
 set textContent(v){this.text=v;this.children=[]}
 get textContent(){return this.text+this.children.map(c=>c.textContent).join('')}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.text='';this.children=children}
 querySelectorAll(selector){return this.children.flatMap(c=>c instanceof El?[...(c.tagName==='p'&&c.className==='body-text'?[c]:[]),...c.querySelectorAll(selector)]:[])}
}
const ctx={window:{},document:{createElement:tag=>new El(tag),createTextNode:text=>({textContent:text})}};
vm.runInNewContext(fs.readFileSync('cms/shared.js','utf8'),ctx);
const C=ctx.window.PortfolioCMS;
for(const [id,slideId] of [['gb-system-case-study','gb-hub'],['parlor-case-study','parlor-hub']]){
 const value='ROLE: Product Engineer. STATUS: Product design in progress.';
 const slide=C.slide({id,tags:['Product Design','Platform Architecture','Creative Direction']},{id:slideId,label:'Overview',layout:'stack',blocks:[{type:'text',value}]},{},0);
 const tags=slide.children.find(el=>el.className==='case-tags');assert.deepEqual(tags.children.map(el=>el.className),id==='parlor-case-study'?['case-tag','case-tag','case-tag muted']:['case-tag','case-tag','case-tag']);
 const paragraph=slide.querySelectorAll('p.body-text')[0];
 assert.equal(paragraph.textContent,value);
 assert.deepEqual(paragraph.children.filter(c=>c.className==='cms-role-status-label').map(c=>c.textContent),['ROLE:','STATUS:']);
 for(const c of paragraph.children.filter(c=>c.className==='cms-role-status-label'))assert.equal(c.style.color,'var(--accent,#e8c547)');
}
console.log('PASS: GB System and Parlor role/status labels use the portfolio accent; descriptions are unchanged');
