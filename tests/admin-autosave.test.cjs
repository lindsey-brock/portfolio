const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class El{
 constructor(tag='div',cls='',text=''){this.tagName=tag;this.className=cls;this.ownText=text;this.children=[];this.dataset={};this.attrs={};this.events={};this.hidden=false;this.disabled=false;}
 get firstChild(){return this.children[0]}
 get lastChild(){return this.children.at(-1)}
 get textContent(){return this.ownText+this.children.map(c=>c.textContent).join('')}
 set textContent(v){this.ownText=v;this.children=[]}
 append(...c){this.children.push(...c)}
 replaceChildren(...c){this.ownText='';this.children=c}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.events[k]=fn}
 querySelectorAll(){return []}
}
const els=Object.fromEntries(['notice','save','saveStatus','logout','visibilityToggle','visibilityLabel','app','login','list','heading','editor','loginForm','add'].map(id=>[id,new El()]));
els.app.hidden=true;els.logout.hidden=true;
const project={id:'test',title:'Original',status:'visible',legacy:true,description:'',tech:'',tags:[],categories:[],layout:'split',cover:{type:'none',url:''},cardFields:[{id:'c1',label:'Cover image',tag:'img',value:'https://example.test/image.png'}],modalFields:[{id:'m1',label:'Expanded preview',value:'https://example.test/preview'}],slides:[]};
let timer,reqs=[],resolvers=[],nextRevision=2;
const context={document:{getElementById:id=>els[id],createElement:tag=>new El(tag),querySelectorAll:()=>[]},PortfolioCMS:{node:(tag,cls,txt)=>new El(tag,cls,txt),mediaElement:()=>null,projectLink:()=>'/test/'},window:{addEventListener(){}},setInterval:(callback,ms)=>{assert.equal(ms,5000);timer=callback;},fetch:async(url,o)=>{if(o.method==='GET')return {ok:true,json:async()=>({projects:[structuredClone(project)],revision:1,media:{}})};if(o.method==='PUT'){reqs.push(JSON.parse(o.body));return await new Promise(resolve=>resolvers.push(resolve))}throw Error('Unexpected request');},console,confirm:()=>true};
vm.runInNewContext(fs.readFileSync('cms/shared.js','utf8'),context);context.PortfolioCMS={...context.window.PortfolioCMS,...context.PortfolioCMS};
const migrated=context.PortfolioCMS.coverItems(project);assert.equal(migrated.length,1);assert.equal(migrated[0].previewUrl,'https://example.test/preview');
const cleared=structuredClone(project);cleared.modalFields[0].value='';assert.equal(context.PortfolioCMS.coverItems(cleared)[0].previewUrl,undefined);cleared.cardFields[0].value='';assert.equal(context.PortfolioCMS.coverItems(cleared).length,0);
const override=structuredClone(project);override.cover={type:'embed',url:'https://example.test/override'};assert.equal(context.PortfolioCMS.coverItems(override)[0].type,'embed');assert.equal(context.PortfolioCMS.coverItems({...project,coverItems:[]}).length,0);
vm.runInNewContext(fs.readFileSync('cms/admin.js','utf8'),context);
const find=(el,label)=>el.tagName==='button'&&el.textContent===label?[el]:el.children.flatMap(c=>find(c,label));
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 await tick();assert.equal(els.visibilityLabel.textContent,'Visible');assert.equal(els.visibilityToggle.attrs['aria-checked'],'true');
 assert.equal(els.saveStatus.textContent,'All changes saved');timer();assert.equal(reqs.length,0);
 els.visibilityToggle.onclick();assert.equal(els.visibilityLabel.textContent,'Hidden');assert.equal(els.visibilityToggle.attrs['aria-checked'],'false');assert.match(els.saveStatus.textContent,/Unsaved/);
 timer();await tick();assert.equal(reqs.length,1);assert.equal(reqs[0].projects[0].status,'hidden');assert.equal(reqs[0].revision,1);assert.equal(els.saveStatus.textContent,'Saving…');
 els.visibilityToggle.onclick();timer();assert.equal(reqs.length,1);
 resolvers.shift()({ok:true,json:async()=>({revision:nextRevision++})});await tick();assert.match(els.saveStatus.textContent,/Unsaved/);
 timer();await tick();assert.equal(reqs.length,2);assert.equal(reqs[1].projects[0].status,'visible');assert.equal(reqs[1].revision,2);
 resolvers.shift()({ok:true,json:async()=>({revision:nextRevision++})});await tick();assert.equal(els.saveStatus.textContent,'All changes saved');
 timer();assert.equal(reqs.length,2);
 const remove=find(els.editor,'Remove media');assert.equal(remove.length,1);assert.equal(find(els.editor,'Remove expanded preview').length,1);remove[0].events.click();assert.equal(find(els.editor,'Remove media').length,0);timer();await tick();assert.equal(reqs.length,3);assert.deepEqual(reqs[2].projects[0].coverItems,[]);assert.deepEqual(reqs[2].projects[0].cardFields,[]);assert.deepEqual(reqs[2].projects[0].modalFields,[]);resolvers.shift()({ok:true,json:async()=>({revision:nextRevision++})});await tick();assert.equal(els.saveStatus.textContent,'All changes saved');
 const add=find(els.editor,'+ Add media')[0];add.events.click();assert.equal(find(els.editor,'Remove media').length,1);
 const locate=(el,tag,label)=>el.tagName===tag&&el.ownText===label?el:el.children.map(c=>locate(c,tag,label)).find(Boolean);
 let label=locate(els.editor,'label','Media label (optional)').lastChild;label.value='Interactive demo';label.events.input();
 let url=locate(els.editor,'label','Media URL').lastChild;url.value='https://example.test/new.png';url.events.input();
 let ratio=locate(els.editor,'label','Aspect ratio').lastChild;ratio.value='portrait';ratio.onchange();
 find(els.editor,'+ Add media')[0].events.click();let arrangement=locate(els.editor,'label','Media arrangement').lastChild;arrangement.value='stack';arrangement.onchange();timer();await tick();assert.equal(reqs.length,4);assert.equal(reqs[3].projects[0].coverItems[0].label,'Interactive demo');assert.equal(reqs[3].projects[0].coverItems[0].ratio,'portrait');assert.equal(reqs[3].projects[0].coverArrangement,'stack');assert.equal(reqs[3].projects[0].coverItems.length,2);resolvers.shift()({ok:true,json:async()=>({revision:nextRevision++})});await tick();
 els.visibilityToggle.onclick();timer();await tick();resolvers.shift()({ok:false,status:409,json:async()=>({error:'Content changed'})});await tick();assert.match(els.saveStatus.textContent,/conflict/);assert.equal(els.save.disabled,true);timer();assert.equal(reqs.length,5);
 console.log('PASS: visibility switch, clean state, five-second dirty autosave, no parallel writes, edits during saving, revision updates, conflict handling, cover and expanded preview removal');
})().catch(e=>{console.error(e);process.exitCode=1});
