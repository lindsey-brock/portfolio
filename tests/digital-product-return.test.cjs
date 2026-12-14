const assert=require('node:assert/strict'),fs=require('node:fs');
for(const slug of ['parlor-case-study','foreign-regime-changes','immigration-laws-by-state','twitch-case-study','project']){
 const html=fs.readFileSync(slug+'/index.html','utf8');
 assert.doesNotMatch(html,/Back to (work|selected work)|next-footer-title">ALL WORK/i);
 assert.match(html,/Back to Digital Products/);
}
const shared=fs.readFileSync('cms/shared.js','utf8'),renderer=fs.readFileSync('cms/case.js','utf8');
assert.match(shared,/← Back to Digital Products/);assert.match(renderer,/Back to Digital Products/);
assert.match(fs.readFileSync('parlor-case-study/index.html','utf8'),/\.cms-case-loading>\.body-text\{position:absolute;top:50%;left:50%;transform:translate\(-50%,-50%\);text-align:center/);
assert.match(fs.readFileSync('project/index.html','utf8'),/\.cms-case-loading\{justify-content:center;align-items:center;text-align:center/);
console.log('PASS: digital product return links and desktop loading alignment');
