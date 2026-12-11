'use strict';

// Site menu: close on outside click or Escape, and mark the current page.
(() => {
  const menu = document.querySelector('.site-menu');
  if (!menu) return;
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  const here = location.pathname.replace(/index\.html$/, '');
  for (const link of menu.querySelectorAll('nav a')) {
    const target = new URL(link.href);
    if (!target.search && target.pathname.replace(/index\.html$/, '') === here) link.setAttribute('aria-current', 'page');
  }
})();
