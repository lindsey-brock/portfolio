const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const home=fs.readFileSync('index.html','utf8'),blog=fs.readFileSync('blog/index.html','utf8');
const ids=['all','field-notes','stream-of-conscience','building-in-public'];
for(const id of ids.slice(1))assert.ok(home.includes('/blog/?category='+id));
for(const id of ids)assert.ok(blog.includes('data-blog-filter="'+id+'"'));
assert.match(blog,/data-blog-category="field-notes"/);
function el(dataset){return {dataset,attrs:{},events:{},hidden:false,addEventListener(k,f){this.events[k]=f},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}}}
const filters=ids.map(blogFilter=>el({blogFilter})),card=el({blogCategory:'field-notes'}),empty=el({});
const location={href:'https://example.test/blog/?category=field-notes',search:'?category=field-notes'},listeners={};
const history={pushState(_,__,url){const parsed=new URL(url,location.href);location.href=parsed.href;location.search=parsed.search;}};
const document={querySelectorAll(s){return s==='[data-blog-category]'?[card]:filters},querySelector(){return empty}};
vm.runInNewContext(fs.readFileSync('cms/blog-filter.js','utf8'),{document,window:{addEventListener(k,f){listeners[k]=f}},location,history,URL,URLSearchParams});
assert.equal(card.hidden,false);assert.equal(empty.hidden,true);assert.equal(filters[1].attrs['aria-current'],'true');
filters[2].events.click({button:0,preventDefault(){}});assert.equal(card.hidden,true);assert.equal(empty.hidden,false);assert.match(location.search,/stream-of-conscience/);
filters[0].events.click({button:0,preventDefault(){}});assert.equal(card.hidden,false);assert.equal(location.search,'');
location.search='?category=building-in-public';listeners.popstate();assert.equal(card.hidden,true);assert.equal(filters[3].attrs['aria-current'],'true');
console.log('PASS: category links, deep link, empty state, all posts and browser back/forward');
