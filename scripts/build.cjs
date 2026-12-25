const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = path.join(root, 'parlor-case-study/index.html');
const study = JSON.parse(fs.readFileSync(path.join(root, 'cms/parlor-case-study.json'), 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const hub = study.slides.find(s => s.id === 'parlor-hub');
const url = 'https://www.lindseybrockmorales.com/parlor-case-study/';
const title = 'The Parlor Magazine — Product Design & Engineering Case Study | Lindsey Brock Morales';
const image = 'https://www.lindseybrockmorales.com/cms/assets/parlor/home.webp';
const chapter = target => target === 'reader-overview' ? 'reader' : 'admin';
const meta = [
  '<title>'+escape(title)+'</title>',
  '<meta name="description" content="'+escape(study.description)+'"/>',
  '<link rel="canonical" href="'+url+'"/>',
  ...Object.entries({'og:type':'website','og:title':title,'og:description':study.description,'og:url':url,'og:image':image,'og:image:alt':'The Parlor Magazine public homepage'}).map(([name,value])=>'<meta property="'+name+'" content="'+escape(value)+'"/>'),
  ...Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':study.description,'twitter:image':image}).map(([name,value])=>'<meta name="'+name+'" content="'+escape(value)+'"/>')
].join('\n');
const cards = hub.choices.map(c => {
  const design = c.target === 'parlor-design-system';
  const href = design ? '/parlor-design-system/' : '/parlor-case-study/?chapter='+chapter(c.target);
  return '<a class="cms-choice-card'+(design?' cms-design-choice':'')+'" href="'+href+'"><img class="cms-media" src="'+escape(c.image)+'" alt="'+escape(c.title)+'" width="640" height="360" loading="lazy"><div class="static-choice-copy"><strong class="cms-choice-title">'+escape(c.eyebrow)+'</strong><span class="cms-choice-description">'+escape(c.description)+'</span><span class="cms-choice-link">'+(design?'Explore interactive design system':'Explore case study')+' ↗</span></div></a>';
}).join('\n');
const sections = ['reader','admin'].map(ch => '<section><h2>'+escape(ch==='reader'?'Reader experience & membership':'Publishing & operations')+'</h2><ul>'+study.slides.filter(s=>s.chapter===ch).map(s=>'<li><a href="'+'/parlor-case-study/?chapter='+ch+'">'+escape(s.label)+'</a></li>').join('')+'</ul></section>').join('');
const deck = '<article class="slide slide-hero cms-static-study" data-static-case-study><div class="slide-rule"></div><p class="parlor-fallback-note" role="status">Live updates are taking longer than expected. <a href="">Retry</a></p><a class="back-link" href="/digital-products/">← Back to Digital Products</a><div class="case-tags">'+study.tags.map((t,i)=>'<span class="case-tag'+(i>=2?' muted':'')+'">'+escape(t)+'</span>').join('')+'</div><h1 class="case-title cms-study-heading">'+escape(hub.label)+'</h1><p class="body-text">'+escape(study.description)+'</p>'+hub.blocks.map(b=>'<p class="body-text">'+escape(b.value)+'</p>').join('')+'<p class="static-tech"><strong>Technology stack:</strong> '+escape(study.tech)+'</p><div class="cms-choice-grid">'+cards+'</div><div class="static-section-index">'+sections+'</div><div id="cms-case-refresh-status" aria-live="polite"></div></article>';
let html = fs.readFileSync(file,'utf8');
function replaceRegion(source, begin, end, value) {
  const start = '<!-- '+begin+' -->', finish = '<!-- '+end+' -->';
  if(!source.includes(start)||!source.includes(finish)) throw new Error('Missing build markers: '+begin);
  return source.slice(0,source.indexOf(start)+start.length)+'\n'+value+'\n'+source.slice(source.indexOf(finish));
}
html = replaceRegion(html,'STATIC META START','STATIC META END',meta);
html = replaceRegion(html,'STATIC CASE START','STATIC CASE END',deck);
fs.writeFileSync(file,html);
console.log('Generated Parlor case-study HTML from cms/parlor-case-study.json');
