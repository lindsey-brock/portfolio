const assert=require('node:assert/strict'),fs=require('node:fs');
const path='blog/from-patchwork-to-purpose/index.html';
const article=fs.readFileSync(path,'utf8'),home=fs.readFileSync('index.html','utf8'),blog=fs.readFileSync('blog/index.html','utf8');
const title='From Patchwork to Purpose: Implementing Design Thinking for a More Just Italian Healthcare System';
assert.ok(article.includes('<h1>'+title+'</h1>'));
assert.match(article,/<time datetime="2025-05-14">May 14, 2025<\/time>/);
assert.match(article,/name="author" content="Lindsey Brock Morales"/);
assert.match(article,/src="\/cms\/assets\/blog\/italian-healthcare.webp"/);
assert.equal(fs.readFileSync('cms/assets/blog/italian-healthcare.webp').subarray(8,12).toString(),'WEBP');
for(const page of [home,blog])assert.match(page,/href="\/blog\/from-patchwork-to-purpose\/"[\s\S]*?2025-05-14/);
const body=article.match(/<div class="blog-article-body">([\s\S]*?)<\/div>/)[1];
const links=[...body.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
assert.equal(links.length,20);
assert.ok(links.includes('https://www.weitzmaninstitute.org/language-access-and-healthcare-equity-bridging-the-gap-for-limited-english-proficiency-lep-patients/'));
assert.ok(links.includes('https://pmc.ncbi.nlm.nih.gov/articles/PMC8314461/'));
assert.ok(links.every(l=>/^https:\/\//.test(l)&&!l.slice(8).includes('https://')));
assert.equal((body.match(/<h2 /g)||[]).length,4);
assert.ok(body.includes('Designing for the margins doesn’t weaken the center—it strengthens it.'));
console.log('PASS: original blog article, all twenty hyperlinks, cover, date, homepage and archive links');

assert.doesNotMatch(home,/Thinking out loud|<span>ESSAYS<\/span>/i);
assert.match(home,/<a href="\/blog\/\?category=stream-of-conscience">Stream of Conscience<\/a>/);
for(const page of [home,blog])assert.match(page,/<p class="blog-category-chip">Field Notes<\/p>/);
assert.match(article,/<a class="blog-category-chip" href="\/blog\/\?category=field-notes">Field Notes<\/a>/);
console.log('PASS: blog category naming and article chip');

for(const page of [home,blog,article])assert.match(page,/<time datetime="2025-05-14">[^<]+<\/time>(?:<\/p>)?\s*<div class="blog-secondary-tags"[^>]*><span>Service Design<\/span><span>Healthcare<\/span><span>Equity<\/span>/);
console.log('PASS: secondary article topics appear beneath the date');
