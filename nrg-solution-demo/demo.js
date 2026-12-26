(() => {
 const stage = document.getElementById('stage');
 const template = document.getElementById(location.hash.slice(1));
 if (!(template instanceof HTMLTemplateElement)) {
  stage.textContent = 'Select a solution component to view the demo.';
  return;
 }
 const fragment = template.content.cloneNode(true);
 fragment.firstElementChild.classList.add('active');
 for (const frame of fragment.querySelectorAll('iframe')) {
  PortfolioCMS.mountPreviewFrame(frame.parentElement,frame);
 }
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  for (const video of fragment.querySelectorAll('video')) {
   video.autoplay = false;
   video.controls = true;
  }
 }
 const fit = () => {
  const scale = Math.min(innerWidth / 540, innerHeight / 450);
  stage.style.setProperty('--stage-scale', scale);
  stage.style.height = (innerHeight / scale) + 'px';
 };
 fit();
 addEventListener('resize', fit);
 stage.append(fragment);
})();
