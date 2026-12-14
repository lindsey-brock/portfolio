const assert=require('node:assert/strict'),fs=require('node:fs');
for(const path of ['index.html','project/index.html','parlor-case-study/index.html','twitch-case-study/index.html','foreign-regime-changes/index.html','immigration-laws-by-state/index.html']){
 const s=fs.readFileSync(path,'utf8');
 const nav=s.match(/<nav>[\s\S]*?<\/nav>/)[0];
 assert.match(nav,/href="(?:\.\.\/)?#work">Digital Products<\/a>/);
 assert.match(nav,/href="(?:\.\.\/)?#reporting">Written Works<\/a>/);
 assert.match(nav,/href="(?:\.\.\/)?#art-direction" hidden>Art Direction<\/a>/);
 assert.match(s,/\.nav-link\[hidden\][^{]*\{display:none!important\}/);
 assert.match(nav,/>About<\/a>/);
 assert.match(nav,/>Let's talk<\/a>/);
}
assert.match(fs.readFileSync('index.html','utf8'),/id="art-direction" hidden>/);
console.log('PASS: renamed navigation preserves destinations and hidden art direction section');
