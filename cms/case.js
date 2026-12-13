(async()=>{
 const C=PortfolioCMS;const id=new URLSearchParams(location.search).get('id')||location.pathname.split('/').filter(Boolean)[0];
 const track=document.getElementById('track');const original=[...track.querySelectorAll('.slide')];
 let data;try{data=await C.get()}catch{track.replaceChildren(C.node('div','slide','Project temporarily unavailable.'));window.cmsRefreshSlides();return}
 const p=data.projects.find(x=>x.id===id);if(!p){track.replaceChildren(C.node('div','slide','This project is not available.'));window.cmsRefreshSlides();document.querySelector('.next-project-footer').href='/#work';return}
 const baseline=(await C.seed()).find(x=>x.id===id);
 let deck=[];
 for(let i=0;i<p.slides.length;i++){const s=p.slides[i];const b=baseline?.slides.find(x=>x.legacyIndex===s.legacyIndex);
  if(b&&original[s.legacyIndex]){let el=original[s.legacyIndex];C.applyFields(el,b.fields,s.fields,data.media);if(s.blocks.length){const extra=C.node('div','cms-blocks');C.blocks(extra,s.blocks,data.media);el.append(extra)}deck.push(el)}else deck.push(C.slide(p,s,data.media,i));}
 if(!deck.length)deck.push(C.slide(p,{label:'Overview',title:p.title,blocks:[{type:'text',value:p.description}]},data.media,0));
 track.replaceChildren(...deck);window.cmsRefreshSlides();document.title=p.title+' — Lindsey Brock Morales';
 const next=data.projects.slice(data.projects.indexOf(p)+1).find(x=>x.slides.length);const footer=document.querySelector('.next-project-footer');footer.href=next?C.projectLink(next):'/#work';footer.querySelector('.next-footer-title').textContent=next?next.title:'Back to selected work';
 const style=document.createElement('style');style.textContent='.cms-blocks{display:grid;gap:24px;margin-top:24px}.cms-figure{margin:0;max-width:100%}.cms-media{display:block;max-width:100%;width:100%;max-height:60vh;object-fit:contain;border:0;position:static}.cms-figure iframe{height:55vh}.cms-figure figcaption{margin-top:12px}';document.head.append(style);
})().catch(console.error);
