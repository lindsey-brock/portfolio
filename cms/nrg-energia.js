window.PortfolioNRG = (() => {
 const id = 'nrg-energia-case-study';
 const assets = '/cms/assets/nrg/';
 const auditIllustrations = [
  `
<div class="sim-mobile">
  <div class="sim-phone">
    <div class="sim-phone-logo-big">
      <div class="sim-logo-circle"></div>
      <div class="sim-logo-text">NRG ENERGIA</div>
    </div>
    <div class="sim-equal-mark">=</div>
    <div class="sim-phone-hero"></div>
    <div class="sim-phone-row"></div>
    <div class="sim-phone-row sim-phone-row-short"></div>
    <div class="sim-phone-cta">CTA</div>
  </div>
</div>
  `,
  `
<div class="sim-gdpr">
  <div class="sim-browser">
    <div class="load-sim-bar">
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <div class="load-sim-url"></div>
    </div>
    <div class="sim-browser-body">
      <div class="sim-ping sim-ping-1"></div>
      <div class="sim-ping sim-ping-2"></div>
      <div class="sim-ping sim-ping-3"></div>
      <div class="sim-cookie-banner">
        <div class="sim-cookie-label">Cookie Banner</div>
        <div class="sim-cookie-text"></div>
        <div class="sim-cookie-btns"><span></span><span></span></div>
      </div>
    </div>
  </div>
</div>
  `,
  `
<div class="sim-seo">
  <div class="sim-code-bg">
    <div class="sim-code-line sim-code-tag">&lt;title&gt;</div>
    <div class="sim-code-line sim-code-missing">&lt;meta description&gt;</div>
    <div class="sim-code-line sim-code-missing">&lt;og:image&gt;</div>
    <div class="sim-code-line sim-code-missing">&lt;sitemap&gt;</div>
  </div>
  <div class="sim-search-window">
    <div class="sim-search-bar">
      <span class="sim-search-icon">🔍</span>
      <span class="sim-search-typed">nrg energia</span>
      <span class="sim-search-cursor">|</span>
    </div>
    <div class="sim-search-results">0 results</div>
  </div>
</div>
  `,
  `
<div class="load-sim">
  <div class="load-sim-bar">
    <span class="load-sim-dot"></span>
    <span class="load-sim-dot"></span>
    <span class="load-sim-dot"></span>
    <div class="load-sim-url"></div>
  </div>
  <div class="load-sim-body">
    <div class="load-sim-spinner"></div>
    <div class="load-sim-track"><div class="load-sim-fill"></div></div>
    <div class="load-sim-skel"><span></span><span></span><span></span></div>
  </div>
</div>
  `,
  `
<div class="sim-journey">
  <div class="sim-browser">
    <div class="load-sim-bar">
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <div class="load-sim-url"></div>
    </div>
    <div class="sim-journey-body">
      <span class="sim-journey-block sim-jb1"></span>
      <span class="sim-journey-block sim-jb2"></span>
      <span class="sim-journey-block sim-jb3"></span>
      <div class="sim-cursor">↖</div>
    </div>
  </div>
</div>
  `,
  `
<div class="sim-lang">
  <div class="sim-browser">
    <div class="load-sim-bar">
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <span class="load-sim-dot"></span>
      <div class="load-sim-url"></div>
    </div>
    <div class="sim-lang-body">
      <div class="sim-lang-trigger">🌐 Italiano ▾</div>
      <div class="sim-lang-dropdown">
        <span>Italiano</span>
        <span>English</span>
        <span>Français</span>
        <span>Español</span>
        <span>العربية</span>
        <span>中文</span>
        <span>Português</span>
      </div>
      <div class="sim-lang-cursor">👆</div>
    </div>
  </div>
</div>
  `,
  `
<div class="sim-form">
  <div class="sim-form-field"><span class="sim-form-label">Nome</span><span class="sim-form-input"></span></div>
  <div class="sim-form-field"><span class="sim-form-label">Email</span><span class="sim-form-input"></span></div>
  <div class="sim-form-field"><span class="sim-form-label">Messaggio</span><span class="sim-form-input sim-form-input-tall"><span class="sim-cursor-blink">|</span></span></div>
</div>
  `,
  `
<div class="sim-sidebar-demo">
  <div class="sim-sidebar-col">
    <div class="sim-sb-widget-label">Search</div>
    <div class="sim-sb-widget"></div>
    <div class="sim-sb-widget-label">Recent Articles</div>
    <div class="sim-sb-widget"></div>
    <div class="sim-sb-widget-label">Solutions</div>
    <div class="sim-sb-widget sim-sb-widget-tags"><span></span><span></span><span></span></div>
  </div>
  <div class="sim-sidebar-main">
    <div class="sim-main-label">Blog</div>
    <div class="sim-blog-scroll">
      <div class="sim-blog-list">
        <div class="sim-blog-card">
          <div class="sim-blog-stale">2021</div>
          <div class="sim-blog-title"></div>
          <div class="sim-blog-snippet"></div>
        </div>
        <div class="sim-blog-card">
          <div class="sim-blog-stale">2021</div>
          <div class="sim-blog-title"></div>
          <div class="sim-blog-snippet"></div>
        </div>
        <div class="sim-blog-card">
          <div class="sim-blog-stale">2020</div>
          <div class="sim-blog-title"></div>
          <div class="sim-blog-snippet"></div>
        </div>
        <div class="sim-blog-card">
          <div class="sim-blog-stale">2019</div>
          <div class="sim-blog-title"></div>
          <div class="sim-blog-snippet"></div>
        </div>
      </div>
      <div class="sim-blog-scrollbar"><div class="sim-blog-scrollbar-thumb"></div></div>
    </div>
  </div>
</div>
  `
 ];
 const source = 'https://lindsey-brock.github.io/ethos-design-lab/work/nrg-energia/';
 const sites = {
  after: 'https://www.nrg-energia.com/',
  before: 'https://web.archive.org/web/20241015120000if_/https://nrg-energia.com/'
 };
 const el = (tag, cls, text) => PortfolioCMS.node(tag, cls, text);

 function button(label, action, cls = 'nrg-button') {
  const control = el('button', cls, label);
  control.type = 'button';
  control.addEventListener('click', action);
  return control;
 }

 function link(label, url) {
  const anchor = el('a', 'nrg-button', label);
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
 }

 const versions = [
  {key:'before', label:'Before', title:'Original archived website'},
  {key:'after', label:'After', title:'Redesigned website'}
 ];

 function comparison({interactive = false} = {}) {
  const stage = el('div', 'nrg-scrubber'+(interactive ? ' nrg-scrubber-interactive' : ''));
  const panels = versions.map(({key, title}) => {
   const panel = el('div', 'nrg-site-panel nrg-'+key);
   const frame = el('iframe');
   frame.title = title;
   frame.loading = interactive ? 'eager' : 'lazy';
   frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
   if (!interactive) frame.tabIndex = -1;
   frame.src = sites[key];
   panel.append(frame);
   return panel;
  });
  const range = el('input', 'nrg-slider');
  range.type = 'range';
  range.min = '0';
  range.max = '100';
  range.value = '50';
  range.setAttribute('aria-label', 'Original homepage reveal');
  const divider = el('span', 'nrg-divider');
  divider.setAttribute('aria-hidden', 'true');
  const handle = el('span', 'nrg-divider-handle', '↔');
  divider.append(handle);
  function reveal() {
   stage.style.setProperty('--reveal', range.value + '%');
   range.setAttribute('aria-valuetext', range.value + '% original homepage visible');
  }
  range.addEventListener('input', reveal);
  reveal();
  stage.append(panels[1], panels[0], ...versions.map(({key, label}) =>
   el('span', 'nrg-label nrg-label-'+key, label)), divider);
  if (!interactive) stage.append(range);

  function sizeFrames(width, height) {
   const scale = Math.min(1, width / 1200);
   if (!scale) return;
   stage.style.setProperty('--desktop-width', (width / scale) + 'px');
   stage.style.setProperty('--desktop-height', (height / scale) + 'px');
   stage.style.setProperty('--desktop-scale', scale);
   const mobileScale = Math.min(1, (width - 1) / 780);
   if (mobileScale > 0) {
    stage.style.setProperty('--mobile-scale', mobileScale);
    stage.style.setProperty('--mobile-height', Math.max(0, (height - 42) / mobileScale) + 'px');
   }
  }
  const observer = new ResizeObserver(([entry]) => {
   if (!stage.isConnected) { observer.disconnect(); return; }
   sizeFrames(entry.contentRect.width, entry.contentRect.height);
  });
  observer.observe(stage);

  if (interactive) {
   function move(event) {
    const rect = stage.getBoundingClientRect();
    range.value = String(Math.round((event.clientX - rect.left) / rect.width * 100));
    reveal();
   }
   handle.addEventListener('pointerdown', event => {
    handle.setPointerCapture(event.pointerId);
    move(event);
   });
   handle.addEventListener('pointermove', event => {
    if (handle.hasPointerCapture(event.pointerId)) move(event);
   });
  }
  return {stage, range, stop: () => observer.disconnect()};
 }

 function preview(trigger, initialSize = 'mobile') {
  const dialog = el('dialog', 'nrg-dialog');
  dialog.setAttribute('aria-label', 'NRG Energia before and after');
  const controls = el('div', 'nrg-toolbar nrg-dialog-header');
  const devices = el('div', 'nrg-toolbar');
  const {stage, range, stop} = comparison({interactive:true});
  const actions = el('div', 'nrg-toolbar nrg-dialog-actions');
  const close = button('Close ×', () => dialog.close());
  close.autofocus = true;
  const viewportButtons = ['mobile', 'desktop'].map(size =>
   button(size === 'desktop' ? 'Desktop' : 'Mobile', () => selectSize(size))
  );
  function selectSize(size) {
   const isMobile = size === 'mobile';
   stage.classList.toggle('is-mobile', isMobile);
   range.hidden = isMobile;
   viewportButtons.forEach((item, index) => item.setAttribute('aria-pressed', String(index === Number(!isMobile))));
  }
  devices.setAttribute('role', 'group');
  devices.setAttribute('aria-label', 'Preview viewport');
  devices.append(...viewportButtons);
  controls.append(el('strong', '', 'NRG Energia · Before and after'), devices, close);
  actions.append(range, link('Open archived original ↗', sites.before), link('Open redesign ↗', sites.after));
  dialog.append(controls, stage, actions);
  dialog.addEventListener('close', () => {
   stop();
   dialog.remove();
   trigger.focus();
  });
  document.body.append(dialog);
  selectSize(initialSize);
  dialog.showModal();
 }

 function cover() {
  const figure = el('figure', 'nrg-cover');
  const {stage} = comparison();
  const launch = button('Open full interactive view ↗', () => preview(launch));
  const tools = el('figcaption', 'nrg-toolbar nrg-cover-tools');
  tools.append(el('span', '', 'Compare the two homepage designs'), launch);
  figure.append(stage, tools);
  return figure;
 }

 function table(caption, headings, rows) {
  const result = el('table', 'gb-signal-table nrg-table');
  const head = el('thead');
  const titleRow = el('tr');
  for (const heading of headings) {
   const cell = el('th', '', heading);
   cell.scope = 'col';
   titleRow.append(cell);
  }
  head.append(titleRow);
  const body = el('tbody');
  for (const [label, ...values] of rows) {
   const row = el('tr');
   const name = el('th', '', label);
   name.scope = 'row';
   row.append(name, ...values.map(value => el('td', '', value)));
   body.append(row);
  }
  result.append(el('caption', '', caption), head, body);
  return result;
 }

 function audit(project, nav) {
  const result = el('div', 'nrg-component');
  const filters = el('div', 'nrg-toolbar nrg-audit-filters');
  const list = el('div', 'nrg-audit-grid');
  const cards = project.nrgAudit.map(([severity, name, detail, evidence, target], index) => {
   const card = el('article', 'nrg-problem-card');
   const number = el('span', 'nrg-problem-number', String(index + 1).padStart(2, '0'));
   number.setAttribute('aria-hidden', 'true');
   const badge = el('span', 'nrg-severity nrg-severity-'+severity.toLowerCase(), severity);
   const proof = el('div', 'nrg-audit-proof');
   proof.setAttribute('aria-hidden', 'true');
   const template = document.createElement('template');
   // The illustrations are static markup from the original audit, bundled with this renderer.
   template.innerHTML = auditIllustrations[index];
   proof.append(el('p', 'nrg-proof-caption', evidence), template.content);
   const toggle = button('', () => {
    const expanded = card.classList.toggle('is-revealed');
    toggle.setAttribute('aria-pressed', String(expanded));
   }, 'nrg-proof-toggle');
   toggle.setAttribute('aria-label', 'Toggle illustration for '+name+'. '+evidence);
   toggle.setAttribute('aria-pressed', 'false');
   const fix = button('See the fix →', () => nav.open(target), 'nrg-audit-fix');
   fix.setAttribute('aria-label', 'See the fix for '+name);
   card.append(number, el('h3', '', name), el('p', 'nrg-problem-description', detail), badge, proof, toggle, fix);
   list.append(card);
   return {card, severity, toggle};
  });
  const choices = ['Critical', 'High', 'Medium'];
  const controls = choices.map(choice => button(choice, () => filter(choice)));
  function filter(choice) {
   cards.forEach(({card, severity, toggle}) => {
    card.hidden = severity !== choice;
    card.classList.remove('is-revealed');
    toggle.setAttribute('aria-pressed', 'false');
   });
   controls.forEach((control, index) => control.setAttribute('aria-pressed', String(choices[index] === choice)));
  }
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter audit findings by severity');
  filters.append(...controls);
  filter('Critical');
  result.append(filters, list);
  return result;
 }

 function scorecards() {
  const grid = el('div', 'nrg-score-grid');
  for (const [name, before, after] of [['Performance',83,94],['Accessibility',97,95],['Best practices',96,96],['SEO',66,91]]) {
   const card = el('article', 'nrg-audit-card');
   card.append(el('h3', '', name), el('p', '', 'Before ' + before), el('p', 'nrg-score', 'After ' + after));
   grid.append(card);
  }
  return grid;
 }

 function recording(file, label) {
  const figure = el('figure', 'nrg-recording');
  const video = el('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  video.src = source + 'assets/' + file + '.mp4';
  video.setAttribute('aria-label', label);
  figure.append(video, el('figcaption', '', label));
  return figure;
 }

 function steps(lines) {
  const list = el('ol', 'nrg-steps');
  for (const [title, details] of lines) {
   const step = el('li', 'nrg-audit-card');
   step.append(el('strong', '', title), el('p', '', details));
   list.append(step);
  }
  return list;
 }

 function component(slide, project, nav) {
  switch (slide.nrg) {
   case 'overview': {
    const box = el('div', 'nrg-component');
    const info = el('dl', 'nrg-project-meta');
    for (const [term, detail] of [['Client','NRG Energia S.r.l.'],['Location','Imola, Italy · 2026'],['Scope','Website redesign, content architecture and integrations'],['Stack',project.tech]]) {
     const group = el('div');
     group.append(el('dt', 'nrg-eyebrow', term), el('dd', '', detail));
     info.append(group);
    }
    const actions = el('div', 'nrg-toolbar');
    actions.append(link('Original Ethos Design Lab case study ↗', source));
    box.append(info, cover(), actions);
    return box;
   }
   case 'audit':
    return audit(project, nav);
   case 'scores':
    return scorecards();
   case 'metrics':
    return table('Before-and-after technical audit', ['Measure','Before','After'], [
     ['Platform','WordPress with the Organized theme and plugins','Custom HTML, CSS and JavaScript with Git-based deploys'],
     ['Largest contentful paint','2.8 s','1.4 s'],
     ['Cumulative layout shift','0.064','0'],
     ['Consent','Tracking loaded before consent','Granular consent categories and tracking gated by choice'],
     ['Languages','Seven options via Google Translate','Hand-translated Italian and English with a saved preference'],
     ['Contact form','Name, email and message','Phone, service selection and attachments up to 10 MB via Resend']
    ]);
   case 'responsive': {
    const box = el('div', 'nrg-component');
    const actions = el('div', 'nrg-toolbar');
    const desktop = button('Explore desktop layout ↗', () => preview(desktop));
    const mobile = button('Explore mobile layout ↗', () => preview(mobile, 'mobile'));
    const img = el('img', 'nrg-site-still');
    img.src = assets + 'after.webp';
    img.alt = 'Desktop redesign with a compact navigation and a visible quote request button';
    img.loading = 'lazy';
    actions.append(desktop, mobile);
    box.append(img, actions);
    return box;
   }
   case 'consent': {
    const box = el('div', 'nrg-audit-card nrg-consent');
    box.append(el('h3', '', 'Cookie preferences'), el('p', '', 'Illustration of the consent controls'));
    const chosen = [];
    for (const category of ['Necessary','Analytics','Marketing']) {
     const label = el('label');
     const control = el('input');
     control.type = 'checkbox';
     control.checked = control.disabled = category === 'Necessary';
     if (!control.disabled) chosen.push({category, control});
     label.append(control, el('span', '', category));
     box.append(label);
    }
    const result = el('p');
    result.setAttribute('role', 'status');
    box.append(button('Apply example preferences', () => {
     const optional = chosen.filter(item => item.control.checked).map(item => item.category);
     result.textContent = ['Necessary', ...optional].join(', ') + ' enabled in this example.';
    }), result);
    return box;
   }
   case 'performance':
    return steps([['Before · 2.8 s','Render-blocking WordPress assets and an unoptimized hero.'],['After · 1.4 s','Responsive WebP images, CDN delivery and lazy loading.']]);
   case 'seo': {
    const code = el('code', '', '<title>NRG Energia | Fotovoltaico Imola</title>\n<meta name="description" content="…">\n<meta property="og:image" content="…">\n<link rel="canonical" href="…">\n<script type="application/ld+json">\n  { "@type": "LocalBusiness" }\n</script>\n\nsitemap.xml · robots.txt');
    const specimen = el('pre', 'nrg-code');
    specimen.append(code);
    return specimen;
   }
   case 'contact':
    return recording('contact-form-demo', 'Contact form walkthrough');
   case 'whatsapp': {
    const box = el('div', 'nrg-audit-card');
    const demo = el('p', 'nrg-whatsapp-bubble', 'Ciao! Come possiamo aiutarti?');
    demo.hidden = true;
    const widget = button('WhatsApp example', () => {
     demo.hidden = !demo.hidden;
     widget.setAttribute('aria-expanded', String(!demo.hidden));
    });
    widget.setAttribute('aria-expanded', 'false');
    box.append(widget, demo);
    return box;
   }
   case 'language':
    return recording('language-toggle-demo', 'Italian and English language-switch walkthrough');
   case 'journey':
    return steps([
     ['Hero','Richiedi preventivo · Scopri di più'],['Servizi','Explore services'],['Portfolio recente','Vedi tutto il portfolio'],
     ['Chi siamo','Scopri la nostra storia'],['News & Blog','Vedi tutti gli articoli'],['Footer','Richiedi preventivo gratuito · Chiama ora'],
     ['Available throughout','WhatsApp Business']
    ]);
   case 'navigation': {
    const box = el('div', 'nrg-component');
    box.append(el('h3', '', 'NRG Energia website navigation'), steps([
     ['Servizi','Service categories'],['Portfolio','Recent installations'],['Chi siamo','Company story'],['News & Blog','Articles'],['Contatti','Quote form and contact routes'],
     ['Persistent actions','Richiedi preventivo · IT / EN']
    ]));
    return box;
   }
  }
 }

 return {id, cover, component};
})();
