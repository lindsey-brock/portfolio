(async()=>{
 const C=PortfolioCMS;const id=new URLSearchParams(location.search).get('id')||location.pathname.split('/').filter(Boolean)[0];
 const track=document.getElementById('track');const original=[...track.querySelectorAll('.slide')];
 let data;try{data=await C.get()}catch{track.replaceChildren(C.node('div','slide','Project temporarily unavailable.'));window.cmsRefreshSlides();return}
 const p=data.projects.find(x=>x.id===id);if(!p){track.replaceChildren(C.node('div','slide','This project is not available.'));window.cmsRefreshSlides();document.querySelector('.next-project-footer').href='/#work';return}
 const baseline=(await C.seed()).find(x=>x.id===id);
 const byId=new Map(p.slides.map(s=>[s.id,s]));
 const hasChapters=p.slides.some(s=>Array.isArray(s.choices)&&s.choices.length)&&p.slides.some(s=>s.chapter);
 let activeChapter='';
 function renderDeck(target){
  const requested=byId.get(target);
  if(hasChapters)activeChapter=requested?.chapter||'';
  const selected=hasChapters?p.slides.filter(s=>!s.chapter||s.chapter===activeChapter):p.slides;
  const navigation={open:renderDeck,back:()=>renderDeck(),hasTarget:target=>byId.has(target)};
  let deck=[];
  for(let i=0;i<selected.length;i++){const s=selected[i];const b=baseline?.slides.find(x=>x.legacyIndex===s.legacyIndex);
   if(b&&original[s.legacyIndex]&&!s.choices&&!s.layout){let el=original[s.legacyIndex];C.applyFields(el,b.fields,s.fields,data.media);if(s.blocks.length&&!el.querySelector('.cms-blocks')){const extra=C.node('div','cms-blocks');C.blocks(extra,s.blocks,data.media);el.append(extra)}deck.push(el)}
   else deck.push(C.slide(p,s,data.media,i,navigation));
  }
  if(!deck.length)deck.push(C.slide(p,{label:'Overview',title:p.title,blocks:[{type:'text',value:p.description}]},data.media,0));
  track.replaceChildren(...deck);window.cmsRefreshSlides();
  const idx=target?selected.findIndex(s=>s.id===target):0;if(idx>0&&typeof window.goTo==='function')window.goTo(idx);
 }
 renderDeck();document.title=p.title+' — Lindsey Brock Morales';
 const next=data.projects.slice(data.projects.indexOf(p)+1).find(x=>x.slides.length);const footer=document.querySelector('.next-project-footer');footer.href=next?C.projectLink(next):'/#work';footer.querySelector('.next-footer-title').textContent=next?next.title:'Back to selected work';
 const style=document.createElement('style');style.textContent='.cms-blocks{display:grid;gap:24px;margin-top:24px}.cms-figure{margin:0;max-width:100%}.cms-media{display:block;max-width:100%;width:100%;max-height:60vh;object-fit:contain;border:0;position:static}.cms-figure iframe{height:55vh}.cms-figure figcaption{margin-top:12px}';style.textContent+=`
.cms-study-heading{font-size:clamp(32px,4.8vw,64px)!important;line-height:1.02;margin-bottom:22px!important}
.cms-study-content{margin:8px 0 20px!important;gap:24px!important}
.cms-study-content .body-text{font-size:clamp(14px,1.2vw,18px);line-height:1.65;max-width:none;margin:0}
.cms-study-split{display:grid;grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr);align-items:start;gap:clamp(20px,4vw,52px)!important}
.cms-study-copy,.cms-study-visual{display:grid;gap:18px;min-width:0}
.cms-study-split .cms-study-visual .cms-media{max-height:none;width:100%;object-fit:contain;border:1px solid #38342d;border-radius:5px;background:#141414}
.cms-study-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.cms-study-grid>.body-text{grid-column:1/-1}
.cms-study-content .cms-figure figcaption{font-size:12px;margin-top:8px;color:#b5aea0}
.cms-screenshot-pending{min-height:130px;padding:20px;border:1px dashed #81714d;border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#b5aea0;gap:8px;background:#181713}
.cms-pending-label{color:#e8c547;font-size:10px;letter-spacing:.16em}
.cms-screenshot-pending p{font:14px/1.5 'DM Sans',sans-serif;max-width:420px}
.cms-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:10px;margin-bottom:24px}
.cms-choice-card{background:#161616;border:1px solid #5b5140;border-radius:7px;text-align:left;display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;color:#f5f0e8;font:inherit;cursor:pointer;transition:border-color .2s}
.cms-choice-card:hover,.cms-choice-card:focus-visible{border-color:#e8c547;outline:2px solid #e8c547;outline-offset:2px}
.cms-choice-card:disabled{cursor:not-allowed;opacity:.5}
.cms-choice-card .cms-media,.cms-choice-placeholder{width:100%;aspect-ratio:16/9;height:auto;max-height:260px;object-fit:contain;display:block;border:0;background:#0c0c0c;border-radius:5px}
.cms-choice-placeholder{display:grid;place-items:center;color:#a29b8d}
.cms-choice-eyebrow{font:600 11px/1.4 'DM Sans',sans-serif;letter-spacing:.13em;text-transform:uppercase;color:#e8c547}
.cms-choice-title{font:500 clamp(20px,2vw,30px)/1.2 'DM Sans',sans-serif}
.cms-choice-description{font:14px/1.5 'DM Sans',sans-serif;color:#b5aea0}
.cms-choice-link{font:600 13px/1.4 'DM Sans',sans-serif;color:#e8c547;margin-top:auto}
.cms-design-choice{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);align-items:center;text-decoration:none;border-color:#9c8240;gap:clamp(18px,3vw,40px)}
.cms-design-choice .cms-media{max-height:210px;object-fit:contain}
.cms-design-choice-copy{display:flex;flex-direction:column;gap:10px;min-width:0}
.cms-design-dialog{padding:0;border:1px solid #61533a;border-radius:10px;background:#101010;color:#f5f0e8;width:min(97vw,1700px);height:94vh;max-width:none;max-height:none;overflow:hidden}
.cms-design-dialog[open]{display:flex;flex-direction:column}
.cms-design-dialog::backdrop{background:rgba(0,0,0,.86)}
.cms-design-header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;background:#191919;border-bottom:1px solid #494239;font:600 14px/1.4 'DM Sans',sans-serif}
.cms-design-actions{display:flex;gap:10px;align-items:center}
.cms-design-actions a,.cms-design-actions button{background:transparent;color:#e8c547;text-decoration:none;border:1px solid #67583d;padding:7px 12px;font:500 12px/1.4 'DM Sans',sans-serif;cursor:pointer;border-radius:3px;white-space:nowrap}
.cms-design-frame{width:100%;flex:1;min-height:0;border:0;background:#101010}
@media(max-width:760px){.cms-design-choice{grid-template-columns:1fr}.cms-design-dialog{width:100vw;height:100dvh;border-radius:0}.cms-design-header{padding:10px 8px;font-size:12px}.cms-design-actions{gap:5px}.cms-design-actions a,.cms-design-actions button{font-size:10px;padding:6px}}
.cms-chapter-back{align-self:flex-start;background:transparent;border:1px solid #665638;color:#e8c547;font:500 12px/1.4 'DM Sans',sans-serif;padding:8px 12px;margin-bottom:16px;cursor:pointer}
@media(max-width:760px){.cms-study-split,.cms-study-grid,.cms-choice-grid{grid-template-columns:minmax(0,1fr)}.cms-choice-card{padding:12px}.cms-study-heading{font-size:clamp(30px,8vw,50px)!important}}
`;document.head.append(style);
})().catch(console.error);

