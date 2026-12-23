'use strict';

const frames = [...document.querySelectorAll('.frame iframe')];
const buttons = [...document.querySelectorAll('[data-viewport]')];
const label = document.getElementById('viewport-size');
const reference = document.getElementById('reference');
const sizes = {
  desktop: { width: 1200, height: 820, label: 'Desktop' },
  mobile: { width: 390, height: 844, label: 'Mobile' }
};
let viewport = 'desktop';

function fitFrames() {
  const { width } = sizes[viewport];
  for (const frame of frames) {
    frame.style.setProperty('--scale', frame.parentElement.clientWidth / width);
  }
}

function select(size) {
  viewport = size;
  const { width, height, label: name } = sizes[size];
  const comparison = document.querySelector('.comparison');
  comparison.style.setProperty('--frame-width', width + 'px');
  comparison.style.setProperty('--frame-height', height + 'px');
  comparison.style.setProperty('--aspect', width + ' / ' + height);
  label.textContent = name + ' · ' + width + ' × ' + height + ' px';
  reference.src = '/nrg-original/reference-' + size + '.jpg';
  reference.alt = name + ' screenshot of the Wayback homepage at ' + width + ' by ' + height + ' pixels';
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.viewport === size));
  fitFrames();
}

const homepages = frames.map(frame => frame.src);
document.getElementById('reset').addEventListener('click', () => {
  frames.forEach((frame, index) => { frame.src = homepages[index]; });
});

for (const button of buttons) button.addEventListener('click', () => select(button.dataset.viewport));
const observer = new ResizeObserver(fitFrames);
frames.forEach(frame => observer.observe(frame.parentElement));
select('desktop');
