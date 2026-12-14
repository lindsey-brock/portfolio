(() => {
 const hamburger=document.getElementById('hamburger'),links=document.querySelector('.nav-links');
 if(!hamburger||!links)return;
 function close(){hamburger.classList.remove('open');links.classList.remove('open');hamburger.setAttribute('aria-expanded','false');}
 hamburger.addEventListener('click',()=>{
  const open=hamburger.classList.toggle('open');links.classList.toggle('open',open);hamburger.setAttribute('aria-expanded',String(open));
 });
 links.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){close();hamburger.focus();}});
})();
