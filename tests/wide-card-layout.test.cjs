const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class El{
 constructor(tag='div',cls='',text=''){this.tagName=tag.toUpperCase();this.className=cls;this.text=text;this.children=[];this.parent=null;this.attrs={};this.classList={add:c=>{this.className+=' '+c},contains:c=>this.className.split(' ').includes(c)}}
 get firstElementChild(){return this.children[0]}
 get lastElementChild(){return this.children.at(-1)}
 get textContent(){return this.text+this.children.map(c=>c.textContent).join('')}
 detach(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null}
 append(...els){for(const e of els){e.detach();e.parent=this;this.children.push(e)}}
 replaceChildren(...els){for(const e of this.children)e.parent=null;this.children=[];this.text='';this.append(...els)}
 insertBefore(el,ref){el.detach();el.parent=this;this.children.splice(this.children.indexOf(ref),0,el)}
 querySelector(selector){const cls=selector.slice(1);for(const e of this.children){if(e.classList.contains(cls))return e;const nested=e.querySelector(selector);if(nested)return nested}return null}
 getAttribute(k){return this.attrs[k]??null}
 setAttribute(k,v){this.attrs[k]=v}
}
const source=fs.readFileSync('cms/home.js','utf8'),start=source.indexOf(' function layoutWideCard('),end=source.indexOf(' function renderCard(',start);
assert.ok(start>=0&&end>start);
const neap={id:'neapstate-case-study'};
const ctx={neap,C:{node:(...a)=>new El(...a),projectLink:p=>'/project/?id='+p.id}};vm.createContext(ctx);vm.runInContext(source.slice(start,end),ctx);
for(const {legacy,tag,project,href} of [
 {legacy:true,tag:'a',project:{id:'test',slides:[]},href:'/test/'},
 {legacy:false,tag:'a',project:{id:'test',slides:[]},href:'/test/'},
 {legacy:false,tag:'article',project:{id:'nrg-energia-case-study',slides:[{}]},href:'/project/?id=nrg-energia-case-study'},
 {legacy:false,tag:'article',project:{id:neap.id,slides:[]},href:'/neapstate-case-study/'},
 {legacy:false,tag:'article',project:{id:'gb-system-case-study',slides:[]},href:'/project/?id=gb-system-case-study&chapter=connect'}
]){
 const card=new El(tag,'project work-card wide'),sep=new El('div'),num=new El('span','','01'),line=new El('div'),visual=new El('div','project-visual'),info=new El('div','project-info'),title=new El('h3','project-title','Test project'),tags=new El('div','project-tags','Design'),desc=new El('p','project-desc','Description'),footer=new El('div','project-footer'),tech=new El('div','project-tech','Tools'),cta=new El('div','project-cta','Read More');footer.append(tech,cta);
 if(project.id==='gb-system-case-study')cta.setAttribute('href',href);
 card.href='/test/';sep.append(num,line);card.append(visual,info);
 if(legacy){const head=new El('div'),body=new El('div','project-desc-col');head.append(tags,title);body.append(desc,footer);info.append(head,body)}else info.append(tags,title,desc,footer);
 ctx.layoutWideCard(card,sep,{title:'Test project',...project});
 assert.deepEqual(sep.children,[num,sep.children[1],line]);assert.equal(sep.children[1].className,'cms-project-heading');assert.deepEqual(sep.children[1].children,[title,tags]);assert.equal(title.firstElementChild.href,href);assert.equal(title.textContent,'Test project');assert.equal(info.children[0].className,'cms-wide-details');assert.deepEqual(info.children[0].children,[desc,tech]);assert.equal(info.children[1].className,'cms-wide-action');assert.deepEqual(info.children[1].children,[cta]);assert.deepEqual(card.children,[visual,info]);assert.equal(card.attrs['aria-label'],'Test project');assert.ok(card.classList.contains('cms-wide-layout'));
}
console.log('PASS: wide project number/title/tags row, left details, right action, preserved case-study link and media');
