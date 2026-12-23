'use strict';

const navigation = document.getElementById('site-navigation');
const menu = navigation?.querySelector('.menu-toggle');
const links = navigation?.querySelector('#primary-menu');

if (menu && links) {
  function setOpen(open) {
    navigation.classList.toggle('toggled', open);
    menu.setAttribute('aria-expanded', String(open));
    links.setAttribute('aria-expanded', String(open));
  }

  menu.addEventListener('click', () => setOpen(!navigation.classList.contains('toggled')));
  navigation.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('toggled')) {
      setOpen(false);
      menu.focus();
    }
  });

  // Preserve the theme's hovered dropdowns when their links receive keyboard focus.
  for (const link of links.querySelectorAll('a')) {
    link.addEventListener('focus', () => {
      for (let item = link.parentElement; item && item !== links; item = item.parentElement) {
        if (item.tagName === 'LI') item.classList.add('focus');
      }
    });
    link.addEventListener('blur', () => {
      for (const item of links.querySelectorAll('.focus')) item.classList.remove('focus');
    });
  }
}

document.addEventListener('submit', event => {
  event.preventDefault();
  const notice = document.createElement('p');
  notice.className = 'archive-form-notice';
  notice.setAttribute('role', 'status');
  notice.textContent = 'I moduli non sono attivi nella copia d’archivio.';
  if (!event.target.querySelector('.archive-form-notice')) event.target.append(notice);
});
