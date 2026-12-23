window.PortfolioNRG = (() => {
 const id = 'nrg-energia-case-study';
 const assets = '/cms/assets/nrg/';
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

 function preview(trigger, initialSize = 'desktop') {
  const dialog = el('dialog', 'nrg-dialog');
  dialog.setAttribute('aria-label', 'NRG Energia interactive preview');
  const controls = el('div', 'nrg-toolbar');
  const devices = el('div', 'nrg-toolbar');
  const versions = el('div', 'nrg-toolbar');
  const stage = el('div', 'nrg-preview-stage');
  const outbound = link('Open redesign in new tab ↗', sites.after);
  const close = button('Close ×', () => dialog.close());
  close.autofocus = true;
  let version = 'after';

  const viewportButtons = ['desktop', 'mobile'].map(size =>
   button(size === 'desktop' ? 'Desktop' : 'Mobile', () => selectSize(size))
  );
  const versionButtons = ['after', 'before'].map(key =>
   button(key === 'after' ? 'Redesign' : 'Archived original', () => selectVersion(key))
  );
  function selectSize(size) {
   stage.classList.toggle('is-mobile', size === 'mobile');
   viewportButtons.forEach((item, index) => item.setAttribute('aria-pressed', String(index === Number(size === 'mobile'))));
  }
  function selectVersion(key) {
   if (stage.firstChild && version === key) return;
   version = key;
   const iframe = el('iframe');
   iframe.title = key === 'before' ? 'Archived NRG Energia website' : 'Redesigned NRG Energia website';
   iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
   iframe.src = sites[key];
   stage.replaceChildren(iframe);
   outbound.href = sites[key];
   outbound.textContent = key === 'before' ? 'Open archive in new tab ↗' : 'Open redesign in new tab ↗';
   versionButtons.forEach((item, index) => item.setAttribute('aria-pressed', String(index === Number(key === 'before'))));
  }

  devices.setAttribute('role', 'group');
  devices.setAttribute('aria-label', 'Preview viewport');
  versions.setAttribute('role', 'group');
  versions.setAttribute('aria-label', 'Website version');
  devices.append(...viewportButtons);
  versions.append(...versionButtons);
  controls.append(versions, devices, outbound, close);
  dialog.append(controls, stage);
  dialog.addEventListener('close', () => {
   dialog.remove();
   trigger.focus();
  });
  document.body.append(dialog);
  selectSize(initialSize);
  selectVersion(version);
  dialog.showModal();
 }

 function cover() {
  const figure = el('figure', 'nrg-cover');
  const scrubber = el('div', 'nrg-scrubber');
  const before = el('img', 'nrg-before');
  const after = el('img');
  before.src = assets + 'before.webp';
  before.alt = 'Original homepage detail with a large NRG Energia logo and a landscape photograph';
  after.src = assets + 'after.webp';
  after.alt = 'Redesigned homepage with compact navigation, a quote button and a roofing photograph';
  before.loading = after.loading = 'lazy';
  const range = el('input', 'nrg-slider');
  range.type = 'range';
  range.min = '0';
  range.max = '100';
  range.value = '50';
  range.setAttribute('aria-label', 'Original homepage reveal');
  const divider = el('span', 'nrg-divider', '↔');
  divider.setAttribute('aria-hidden', 'true');
  function reveal() {
   scrubber.style.setProperty('--reveal', range.value + '%');
   range.setAttribute('aria-valuetext', range.value + '% original homepage visible');
  }
  range.addEventListener('input', reveal);
  reveal();
  scrubber.append(after, before, el('span', 'nrg-label nrg-label-before', 'Before'), el('span', 'nrg-label nrg-label-after', 'After'), divider, range);
  const launch = button('Open full interactive view ↗', () => preview(launch));
  const tools = el('figcaption', 'nrg-toolbar nrg-cover-tools');
  tools.append(el('span', '', 'Compare the two homepage designs'), launch);
  figure.append(scrubber, tools);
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
  const filters = el('div', 'nrg-toolbar');
  const list = el('div', 'nrg-audit-grid');
  const cards = project.nrgAudit.map(([severity, name, detail, evidence, target]) => {
   const card = el('article', 'nrg-audit-card');
   card.append(el('p', 'nrg-eyebrow', severity), el('h3', '', name), el('p', '', detail),
    el('p', 'nrg-evidence', evidence), button('See the fix →', () => nav.open(target)));
   list.append(card);
   return {card, severity};
  });
  const choices = ['All', 'Critical', 'High', 'Medium'];
  const controls = choices.map(choice => button(choice, () => filter(choice)));
  function filter(choice) {
   cards.forEach(({card, severity}) => { card.hidden = choice !== 'All' && severity !== choice; });
   controls.forEach((control, index) => control.setAttribute('aria-pressed', String(choices[index] === choice)));
  }
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter audit findings by severity');
  filters.append(...controls);
  filter('All');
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
