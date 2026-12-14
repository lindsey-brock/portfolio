const assert=require('node:assert/strict'),fs=require('node:fs');
const pages=['index.html','digital-products/index.html','written-works/index.html','blog/index.html','blog/from-patchwork-to-purpose/index.html','art-direction/index.html','creative-direction/index.html','creative-direction/the-world-were-building/index.html','project/index.html','parlor-case-study/index.html','twitch-case-study/index.html','foreign-regime-changes/index.html','immigration-laws-by-state/index.html'];
for(const path of pages){
 const s=fs.readFileSync(path,'utf8');
 const nav=s.match(/<nav(?: [^>]*)?>[\s\S]*?<\/nav>/)[0];
 assert.match(nav,/href="\/#work">Work<\/a>/);
 assert.doesNotMatch(nav,/>Digital Products<\/a>|>Written Works<\/a>|>Art Direction<\/a>/);
 assert.match(nav,/href="\/blog\/"(?: aria-current="page")?>Blog<\/a>/);
 assert.match(nav,/>About<\/a>/);
 assert.match(nav,/>Let's talk<\/a>/);
}
const homepage=fs.readFileSync('index.html','utf8'),digital=fs.readFileSync('digital-products/index.html','utf8'),written=fs.readFileSync('written-works/index.html','utf8');
assert.match(homepage,/<a class="overview-card" href="\/digital-products\/">/);
assert.match(homepage,/<a class="overview-card" href="\/creative-direction\/">/);
assert.match(homepage,/<a class="overview-card" href="\/written-works\/">/);
assert.match(homepage,/class="overview-blog" id="blog"/);
assert.match(homepage,/id="about"/);
assert.doesNotMatch(homepage,/class="project work-card|class="report-card|cms\/home.js/);
assert.match(digital,/<h1 class="work-heading">DIGITAL<br>PRODUCTS<\/h1>/);
assert.match(digital,/cms\/home.js/);
assert.match(written,/<h1 class="work-heading">WRITTEN WORKS<\/h1>/);
assert.ok(written.includes('Writes across human rights, Community organizing, emerging tech ethics, and power.'));
assert.match(written,/cms\/print-flipbook.js/);
assert.match(fs.readFileSync('art-direction/index.html','utf8'),/name="robots" content="noindex,follow"/);
assert.match(fs.readFileSync('blog/index.html','utf8'),/<h1 class="work-heading">BLOG<\/h1>/);
for(const slug of ['digital-products','written-works','blog','creative-direction','creative-direction/the-world-were-building'])assert.match(fs.readFileSync(slug+'/index.html','utf8'),new RegExp('rel="canonical" href="https://www.lindseybrockmorales.com/'+slug+'/'));
console.log('PASS: category routes, homepage overview, hidden art direction, blog and existing navigation');
const reporting=written.match(/<section class="reporting-section" id="written-works">[\s\S]*?<\/section>/)[0];
const parlor=reporting.match(/<a class="report-card fade-up" href="https:\/\/theparlormagazine\.com\/post\/who-gets-to-speak"[\s\S]*?<\/a>/)[0];
assert.match(parlor,/The Parlor Magazine/);
assert.match(parlor,/Who Gets to Speak\?/);
assert.match(parlor,/July 2026/);
assert.match(parlor,/Read More/);
assert.match(reporting,/The Observer/);
console.log('PASS: Written Works includes both published articles');

assert.doesNotMatch(reporting,/More reporting|July 26, 2026/);
const focus=reporting.match(/<aside class="report-card placeholder-report fade-up"[\s\S]*?<\/aside>/)[0];
assert.ok(focus.indexOf('Writes across human rights')<focus.indexOf('Further clips available on request'));
assert.ok(reporting.indexOf(focus)<reporting.indexOf('The Observer'));
console.log('PASS: writing focus is first and dates omit the day');

assert.ok(homepage.includes("'#reporting':'/written-works/'"));

assert.ok(!homepage.includes("'#work':'/digital-products/'")); // Work goes to homepage category overview.

assert.match(homepage,/class="overview-visual overview-writing">[\s\S]*?against-the-cloud\/44.webp[\s\S]*?written\/observer-article.webp/);
assert.doesNotMatch(homepage,/class="overview-visual overview-writing">[\s\S]*?against-the-cloud\/cover.webp/);
assert.equal(fs.readFileSync('cms/assets/written/observer-article.webp').subarray(8,12).toString(),'WEBP');
