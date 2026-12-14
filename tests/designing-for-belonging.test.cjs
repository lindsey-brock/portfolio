const assert=require('node:assert/strict'),fs=require('node:fs');
const article=fs.readFileSync('blog/designing-for-belonging/index.html','utf8'),archive=fs.readFileSync('blog/index.html','utf8');
const title='Designing for Belonging: How Mental Models, Language, and Story Shape UX';
assert.ok(article.includes('<h1>'+title+'</h1>'));
assert.match(article,/<div class="blog-article-body">\s*<p>In UX design, we often measure success by usability, accessibility, and efficiency\./);
assert.match(article,/href="\/blog\/\?category=field-notes">Field Notes<\/a>/);
assert.match(archive,/data-blog-category="field-notes" href="\/blog\/designing-for-belonging\/"[\s\S]*?<h3>Designing for Belonging:/);
assert.equal((archive.match(/data-blog-category="field-notes"/g)||[]).length,2);
const body=article.match(/<div class="blog-article-body">([\s\S]*?)<\/div>/)[1];
const links=[...body.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(links,[
 'https://arxiv.org/abs/2403.17599?',
 'https://www.researchgate.net/publication/374724260_Trauma-Informed_Design_A_Collaborative_Approach_to_Building_Safer_Online_Spaces',
 'https://uxpajournal.org/trauma-informed-design-leveraging-usability-heuristics-on-a-social-services-website/',
 'https://www.newyorker.com/magazine/2024/12/30/how-much-does-our-language-shape-our-thinking',
 'https://arxiv.org/abs/1605.04693?'
]);
assert.equal((body.match(/<h2 /g)||[]).length,5);
assert.equal((body.match(/<li>/g)||[]).length,3);
assert.ok(body.includes('affirm the complexity of being human in a digital age.'));
assert.match(article,/<time datetime="2025-05">May 2025<\/time>/);
assert.match(archive,/href="\/blog\/designing-for-belonging\/"[\s\S]*?<time datetime="2025-05">May 2025<\/time>/);
assert.equal(fs.readFileSync('cms/assets/blog/designing-for-belonging.webp').subarray(8,12).toString(),'WEBP');
console.log('PASS: second Field Notes article, exact title and opening paragraph, five hyperlinks and sections, month-only date without invented day');
