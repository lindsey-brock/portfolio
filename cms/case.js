(async()=>{
 const C=PortfolioCMS;const id=new URLSearchParams(location.search).get('id')||location.pathname.split('/').filter(Boolean)[0];
 const track=document.getElementById('track');const original=[...track.querySelectorAll('.slide')];
 let data;try{
  if(id===window.PortfolioGBGate?.id){
   document.title='GB System — Private case study';
   try{data=await PortfolioGBGate.load()}catch(error){if(error.status!==401)throw error;if(!await PortfolioGBGate.prompt()){location.assign('/#work');return;}data=await PortfolioGBGate.load()}
  }else data=await C.get()
 }catch(error){track.replaceChildren(C.node('div','slide',id===window.PortfolioGBGate?.id?error.message:'Project temporarily unavailable.'));window.cmsRefreshSlides();document.querySelector('.next-project-footer').href='/#work';return}
 const p=data.projects.find(x=>x.id===id);if(!p){track.replaceChildren(C.node('div','slide','This project is not available.'));window.cmsRefreshSlides();document.querySelector('.next-project-footer').href='/#work';return}
 const baseline=(await C.seed()).find(x=>x.id===id);
 const byId=new Map(p.slides.map(s=>[s.id,s]));
 const hasChapters=p.slides.some(s=>Array.isArray(s.choices)&&s.choices.length)&&p.slides.some(s=>s.chapter);
 let activeChapter='';
 const next=data.projects.slice(data.projects.indexOf(p)+1).find(x=>x.slides.length);
 const footer=document.querySelector('.next-project-footer');
 const footerTitle=footer.querySelector('.next-footer-title');
 const footerLabel=footer.querySelector('.next-footer-label');
 function updateFooter(){
  const continueAdmin=p.id==='parlor-case-study'&&activeChapter==='reader'&&byId.has('admin-overview');
  if(continueAdmin){
   const params=new URLSearchParams(location.search);params.set('chapter','admin');
   footer.href='?'+params.toString();footerTitle.textContent='Continue to the Administrative Product';if(footerLabel)footerLabel.textContent='Next case study';
   footer.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();renderDeck('admin-overview')};
  }else{
   footer.href=next?C.projectLink(next):'/#work';footerTitle.textContent=next?next.title:'Back to selected work';if(footerLabel)footerLabel.textContent='Next case study';footer.onclick=null;
  }
 }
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
  track.replaceChildren(...deck);window.cmsRefreshSlides();updateFooter();
  const idx=target?selected.findIndex(s=>s.id===target):0;if(idx>0&&typeof window.goTo==='function')window.goTo(idx);
 }
 renderDeck(p.id==='parlor-case-study'&&new URLSearchParams(location.search).get('chapter')==='admin'&&byId.has('admin-overview')?'admin-overview':undefined);document.title=p.title+' — Lindsey Brock Morales';
 const style=document.createElement('style');style.textContent='.cms-blocks{display:grid;gap:24px;margin-top:24px}.cms-figure{margin:0;max-width:100%}.cms-media{display:block;max-width:100%;width:100%;max-height:60vh;object-fit:contain;border:0;position:static}.cms-figure iframe{height:55vh}.cms-figure figcaption{margin-top:12px}';style.textContent+=`
.cms-study-heading{font-size:clamp(32px,4.8vw,64px)!important;line-height:1.02;margin-bottom:22px!important}
.cms-study-content{margin:8px 0 20px!important;gap:24px!important}
.cms-study-content .body-text{font-size:clamp(14px,1.2vw,18px);line-height:1.65;max-width:none;margin:0}
.cms-study-split{display:grid;grid-template-columns:minmax(0,0.8fr) minmax(0,1.2fr);align-items:start;gap:clamp(20px,4vw,52px)!important}
.cms-study-copy,.cms-study-visual{display:grid;gap:18px;min-width:0}
.cms-study-split .cms-study-visual .cms-media{max-height:none;width:100%;object-fit:contain;border:1px solid #38342d;border-radius:5px;background:#141414}
.cms-study-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.cms-study-grid>.body-text{grid-column:1/-1}
.cms-flow-copy{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}
.cms-flow-chart{list-style:none;padding:0;margin:0;display:flex;align-items:stretch;gap:42px;min-width:0}
.cms-flow-step{position:relative;display:flex;flex-direction:column;flex:1;min-width:0;gap:9px;padding:15px;border:1px solid #534932;border-radius:6px;background:#171717}
.cms-flow-step:not(:last-child)::after{content:'→';position:absolute;left:calc(100% + 7px);top:50%;color:#e8c547;font:24px/1 'DM Sans',sans-serif;width:28px;text-align:center;pointer-events:none}
.cms-flow-step-number{font:600 12px/1.3 'DM Sans',sans-serif;color:#e8c547;letter-spacing:.13em}
.cms-flow-step-title{font:600 clamp(13px,1.05vw,17px)/1.4 'DM Sans',sans-serif;color:#f5f0e8;margin:0}
.cms-flow-zoom{display:flex;flex-direction:column;gap:0;flex:1;align-items:center;justify-content:flex-end;background:#0c0c0c;color:#e8c547;border:1px solid #413b2f;border-radius:4px;padding:0;cursor:zoom-in;overflow:hidden}
.cms-flow-zoom:focus-visible,.cms-flow-zoom:hover{outline:2px solid #e8c547;outline-offset:2px}
.cms-flow-zoom .cms-media{width:100%;height:clamp(180px,33vh,415px);max-height:none;object-fit:contain;display:block;background:#0c0c0c}
.cms-flow-zoom-label{font:500 11px/1.4 'DM Sans',sans-serif;color:#e8c547;align-self:stretch;padding:9px;text-align:center;background:#201d17}
.cms-flow-phase{flex:1;min-height:185px;justify-content:flex-start;padding:20px;background:#181818}.cms-flow-phase:last-child{border-color:#c4a746;background:#221e14}.cms-flow-phase .cms-flow-step-title{font-size:clamp(16px,1.5vw,20px)}.cms-flow-phase .cms-flow-step-note{font-size:clamp(13px,1.2vw,16px);line-height:1.65}
.cms-flow-note{flex:.48;justify-content:center;background:#1a1711;border-style:dashed}
.cms-flow-step-note{font:400 13px/1.65 'DM Sans',sans-serif;color:#c9c0b2;margin:0}
.cms-image-zoom{padding:0;width:96vw;max-width:1600px;height:92vh;max-height:92vh;border:1px solid #6c5b3a;border-radius:8px;background:#101010;color:#f5f0e8;overflow:hidden}
.cms-image-zoom[open]{display:flex;flex-direction:column}.cms-image-zoom::backdrop{background:rgba(0,0,0,.88)}
.cms-image-zoom-header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;gap:12px;border-bottom:1px solid #534932;background:#191919;font:600 14px/1.4 'DM Sans',sans-serif}
.cms-image-zoom-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;flex-shrink:0}
.cms-image-zoom-actions button{color:#e8c547;border:1px solid #67583d;background:transparent;padding:6px 12px;border-radius:3px;cursor:pointer;font:600 13px/1.4 'DM Sans',sans-serif}
.cms-image-zoom-actions button:disabled{opacity:.45;cursor:default}
.cms-image-zoom-stage{flex:1;min-height:0;overflow:auto;padding:16px;background:#101010}
.cms-image-zoom-wrap{min-width:100%;min-height:100%;width:max-content;display:flex;align-items:center;justify-content:center}
.cms-image-expanded{display:block;max-width:none;max-height:none;height:auto}
@media(max-width:760px){.cms-flow-copy{grid-template-columns:1fr;gap:12px}.cms-flow-chart{flex-direction:column;gap:36px}.cms-flow-step:not(:last-child)::after{content:'↓';left:calc(50% - 14px);top:calc(100% + 6px)}.cms-flow-note{min-height:120px}.cms-flow-zoom .cms-media{height:clamp(210px,42vh,420px)}.cms-image-zoom-header{flex-wrap:wrap;padding:10px}.cms-image-zoom-actions button{padding:5px 9px}}

/* The root screenshot sits above the branching navigation, never in a linear sequence. */
.cms-tree{--tree-line:#b79a3a;display:flex;flex-direction:column;align-items:center;min-width:0;gap:0;font-family:'DM Sans',sans-serif}
.cms-tree-root{width:min(100%,620px);display:grid;gap:10px;padding:12px;background:#171717;border:1px solid #766039;border-radius:6px;text-align:center}
.cms-tree-root-title{color:#f5f0e8;font:600 17px/1.4 'DM Sans',sans-serif;margin:0}
.cms-tree-root-zoom .cms-media{height:auto;max-height:clamp(180px,28vh,300px);object-fit:contain}
.cms-tree-branches{--branches:3;position:relative;display:grid;grid-template-columns:repeat(var(--branches),minmax(0,1fr));gap:20px;align-items:start;width:100%;padding-top:36px}
.cms-tree-branches::before{content:'';position:absolute;height:18px;left:50%;top:0;border-left:1px solid var(--tree-line)}
.cms-tree-branch{position:relative;min-width:0;display:grid;gap:10px;background:transparent}
.cms-tree-branch::before{content:'';position:absolute;top:-18px;left:50%;height:18px;border-left:1px solid var(--tree-line)}
.cms-tree-branch::after{content:'';position:absolute;top:-18px;left:-10px;right:-10px;border-top:1px solid var(--tree-line)}
.cms-tree-branch:first-child::after{left:50%}.cms-tree-branch:last-child::after{right:50%}
.cms-tree-branch-title{margin:0;text-align:center;padding:10px 8px;background:#231e12;border:1px solid #8f7531;border-radius:4px;font:600 12px/1.4 'DM Sans',sans-serif;text-transform:uppercase;letter-spacing:.08em;color:#e8c547}
.cms-tree-leaves{display:grid;gap:6px;padding-left:12px;border-left:1px solid #665631;margin-left:12px}
.cms-tree-leaf{position:relative;background:#181818;border:1px solid #514938;border-radius:4px;padding:8px 10px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:5px;color:#f5f0e8;font:500 13px/1.4 'DM Sans',sans-serif;min-width:0}
.cms-tree-leaf::before{content:'';position:absolute;top:50%;left:-13px;width:12px;border-top:1px solid #665631}
.cms-tree-leaf-zoom{padding:0;background:transparent;border:0;color:#e8c547;font:500 11px/1.4 'DM Sans',sans-serif;cursor:zoom-in}
.cms-tree-leaf-zoom:focus-visible{outline:2px solid #e8c547;outline-offset:3px}
@media(max-width:760px){.cms-tree-branches{grid-template-columns:1fr;gap:16px;padding-top:24px;padding-left:16px}.cms-tree-branches::before{left:7px;height:100%;top:0}.cms-tree-branch::before{top:19px;left:-9px;width:9px;height:0;border-left:0;border-top:1px solid var(--tree-line)}.cms-tree-branch::after{display:none}.cms-tree-root{width:100%}}
/* Lifecycle stages with evidence in the cards, including parallel email examples. */
.cms-journey-copy{max-width:100%}
.cms-journey-chart{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 38px;min-width:0}
.cms-journey-stage{position:relative;min-width:0;background:#171717;border:1px solid #65573a;border-radius:6px;display:flex;flex-direction:column;gap:7px;padding:12px}
.cms-journey-stage:last-child{border-color:#c4a746;background:#221e14}
.cms-journey-note{color:#c9c0b2;font:400 12px/1.5 'DM Sans',sans-serif;margin:0}
.cms-journey-evidence{display:flex;gap:8px;flex:1;min-width:0;align-items:stretch;margin-top:4px}
.cms-journey-zoom{min-width:0;flex:1;justify-content:flex-end}
.cms-journey-zoom .cms-media{height:clamp(94px,17vh,195px);min-width:0;max-height:none;object-fit:contain}
.cms-journey-zoom .cms-flow-zoom-label{padding:6px;font-size:10px}
.cms-journey-decision{justify-content:center;background:#1a1711;border-style:dashed}
.cms-journey-stage::after{position:absolute;color:#e8c547;font:22px/1 'DM Sans',sans-serif;pointer-events:none;content:'→';left:calc(100% + 7px);top:48%}
.cms-journey-stage:last-child::after{display:none}
.cms-journey-chart:not(.cms-journey-six) .cms-journey-stage:nth-child(3n)::after{display:none}
.cms-journey-six .cms-journey-stage:nth-child(4){grid-column:3;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(5){grid-column:2;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(6){grid-column:1;grid-row:2}
.cms-journey-six .cms-journey-stage:nth-child(3)::after{content:'↓';left:calc(50% - 9px);top:calc(100% + 4px)}
.cms-journey-six .cms-journey-stage:nth-child(4)::after,.cms-journey-six .cms-journey-stage:nth-child(5)::after{content:'←';left:auto;right:calc(100% + 7px)}
@media(max-width:760px){.cms-journey-chart{grid-template-columns:1fr;gap:28px}.cms-journey-six .cms-journey-stage:nth-child(n){grid-column:auto;grid-row:auto}.cms-journey-chart .cms-journey-stage:nth-child(n):not(:last-child)::after{display:block;content:'↓';left:calc(50% - 9px);right:auto;top:calc(100% + 4px)}.cms-journey-zoom .cms-media{height:clamp(130px,25vh,260px)}.cms-journey-decision{min-height:95px}}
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
.cms-eyebrow-heading{color:#f5f0e8;font-size:clamp(32px,3.8vw,52px)!important;letter-spacing:.025em;margin-top:8px!important}
.cms-choice-eyebrow-title{color:#f5f0e8;font-size:clamp(19px,1.8vw,27px);font-weight:600;letter-spacing:.035em;text-transform:uppercase}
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

