(() => {
 const filters=[...document.querySelectorAll('.blog-filter-options [data-blog-filter]')];
 const cards=[...document.querySelectorAll('[data-blog-category]')];
 const empty=document.querySelector('.blog-filter-empty');
 if(!filters.length||!empty)return;
 const allowed=new Set(filters.map(a=>a.dataset.blogFilter));
 function render(){
  const raw=new URLSearchParams(location.search).get('category')||'all';
  const category=allowed.has(raw)?raw:'all';
  let visible=0;
  for(const card of cards){
   const matches=category==='all'||card.dataset.blogCategory.split(' ').includes(category);
   card.hidden=!matches;if(matches)visible++;
  }
  for(const link of filters){
   if(link.dataset.blogFilter===category)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
  }
  empty.hidden=visible!==0;
 }
 document.querySelectorAll('[data-blog-filter]').forEach(link=>link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const url=new URL(location.href);
  const category=link.dataset.blogFilter;
  if(category==='all')url.searchParams.delete('category');else url.searchParams.set('category',category);
  history.pushState(null,'',url.pathname+url.search+url.hash);render();
 }));
 window.addEventListener('popstate',render);render();
})();
