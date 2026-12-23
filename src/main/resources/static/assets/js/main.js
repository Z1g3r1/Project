/* ==========================================================================
   CinemaBook — общий скрипт
   Подключение: assets/js/main.js
   ========================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  /* Тень и фон шапки при прокрутке */
  const header = document.querySelector('[data-site-header]');

  if (header) {
    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* Мобильное меню */
  const toggle = document.querySelector('[data-nav-toggle]');
  const navId = toggle ? toggle.getAttribute('aria-controls') : '';
  const nav = navId ? document.getElementById(navId) : null;

  if (toggle && nav) {
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open', open);
    };

    toggle.addEventListener('click', () => {
      setMenu(!isOpen());
    });

    nav.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) {
        setMenu(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        isOpen() &&
        event.target instanceof Node &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && isOpen()) {
        setMenu(false);
      }
    });
  }

  /* Ссылки-заглушки не должны прокручивать страницу наверх */
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
    });
  });

  /* Актуальный год в подвале */
  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
