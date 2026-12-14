const assert=require('node:assert/strict'),fs=require('node:fs');
for(const path of ['index.html','project/index.html','parlor-case-study/index.html','twitch-case-study/index.html','foreign-regime-changes/index.html','immigration-laws-by-state/index.html']){
 const s=fs.readFileSync(path,'utf8');
 const nav=s.match(/<nav>[\s\S]*?<\/nav>/)[0];
 assert.match(nav,/href="(?:\.\.\/)?#work">Digital Products<\/a>/);
 assert.match(nav,/href="(?:\.\.\/)?#written-works">Written Works<\/a>/);
 assert.match(nav,/href="(?:\.\.\/)?#art-direction" hidden>Art Direction<\/a>/);
 assert.match(s,/\.nav-link\[hidden\][^{]*\{display:none!important\}/);
 assert.match(nav,/>About<\/a>/);
 assert.match(nav,/>Let's talk<\/a>/);
}
assert.match(fs.readFileSync('index.html','utf8'),/id="art-direction" hidden>/);
const homepage=fs.readFileSync('index.html','utf8');
assert.match(homepage,/<h1 class="work-heading">DIGITAL<br>PRODUCTS<\/h1>/);
assert.match(homepage,/<h1 class="work-heading">WRITTEN WORKS<\/h1>/);
assert.ok(homepage.includes('Writes across human rights, Community organizing, emerging tech ethics, and power.'));
console.log('PASS: renamed navigation preserves destinations and hidden art direction section');

const reporting=homepage.match(/<section class="reporting-section" id="written-works">[\s\S]*?<\/section>/)[0];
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

assert.ok(homepage.includes("location.hash === '#reporting'"));
