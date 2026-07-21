/* ==========================================================================
   DERMATREATZ — navbar.js
   Handles: blur-on-scroll, mobile drawer, scroll progress bar
   ========================================================================== */
(function () {
  'use strict';

  var nav = document.querySelector('[data-nav]');
  var burger = document.querySelector('[data-burger]');
  var drawer = document.querySelector('[data-drawer]');
  var progress = document.querySelector('[data-progress]');
  var body = document.body;

  /* ---- Blur nav + progress on scroll ---- */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('is-scrolled', y > 24);

    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? (y / h) * 100 : 0;
      progress.style.width = pct + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile drawer ---- */
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    if (burger) {
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
    body.style.overflow = '';
  }
  function toggleDrawer() {
    if (!drawer) return;
    var open = drawer.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', toggleDrawer);
  if (drawer) {
    drawer.querySelectorAll('[data-drawer-link]').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });
})();
