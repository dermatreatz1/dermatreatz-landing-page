/* ==========================================================================
   DERMATREATZ — main.js
   Scroll reveals, hero intro, ripple, smooth momentum scroll, parallax,
   FAQ accordion, testimonial slider, counters, floating UI.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none)').matches ||
                'ontouchstart' in window;

  /* ---------------------------------------------------------------
     1. Hero intro reveal
  --------------------------------------------------------------- */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    requestAnimationFrame(function () {
      setTimeout(function () { hero.classList.add('is-ready'); }, 80);
    });
  }

  /* ---------------------------------------------------------------
     2. Scroll reveal — position-based check (robust across environments)
        Runs on load, scroll and resize so content reveals on ANY scroll.
  --------------------------------------------------------------- */
  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll('[data-reveal], [data-stagger]')
  );

  function revealCheck() {
    if (reduceMotion) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      revealEls = [];
      return;
    }
    var trigger = window.innerHeight * 0.9;
    revealEls = revealEls.filter(function (el) {
      var top = el.getBoundingClientRect().top;
      if (top < trigger) {
        if (el.hasAttribute('data-stagger')) {
          var kids = el.children;
          for (var i = 0; i < kids.length; i++) {
            kids[i].style.transitionDelay = (i * 85) + 'ms';
          }
        }
        el.classList.add('is-visible');
        return false; // remove from pending list
      }
      return true;
    });
  }

  revealCheck();
  window.addEventListener('scroll', revealCheck, { passive: true });
  window.addEventListener('resize', revealCheck, { passive: true });
  window.addEventListener('load', revealCheck);

  /* ---------------------------------------------------------------
     3. Button ripple
  --------------------------------------------------------------- */
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var span = document.createElement('span');
      span.className = 'ripple';
      span.style.width = span.style.height = size + 'px';
      span.style.left = (e.clientX - rect.left - size / 2) + 'px';
      span.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(span);
      setTimeout(function () { span.remove(); }, 620);
    });
  });

  /* ---------------------------------------------------------------
     4. Smooth anchor scrolling
  --------------------------------------------------------------- */
  function scrollToY(y) {
    window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 76;
      scrollToY(top);
    });
  });

  /* ---------------------------------------------------------------
     5. Hero parallax on scroll (native scroll)
  --------------------------------------------------------------- */
  var heroCard = document.querySelector('[data-parallax]');
  if (heroCard && !isTouch && !reduceMotion) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y < window.innerHeight) {
        heroCard.style.transform = 'translateY(' + (y * 0.06) + 'px)';
      }
    }, { passive: true });
  }

  /* ---------------------------------------------------------------
     7. FAQ accordion
  --------------------------------------------------------------- */
  document.querySelectorAll('[data-faq-item]').forEach(function (item) {
    var q = item.querySelector('[data-faq-q]');
    var a = item.querySelector('[data-faq-a]');
    if (!q || !a) return;
    q.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      // close siblings
      document.querySelectorAll('[data-faq-item].is-open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('is-open');
          other.querySelector('[data-faq-a]').style.maxHeight = null;
          other.querySelector('[data-faq-q]').setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('is-open', !open);
      q.setAttribute('aria-expanded', !open ? 'true' : 'false');
      a.style.maxHeight = !open ? a.scrollHeight + 'px' : null;
    });
  });

  /* ---------------------------------------------------------------
     8. Testimonial slider
  --------------------------------------------------------------- */
  var slider = document.querySelector('[data-testi]');
  if (slider) {
    var track = slider.querySelector('[data-testi-track]');
    var slides = slider.querySelectorAll('.testi__slide');
    var dotsWrap = slider.querySelector('[data-testi-dots]');
    var prev = slider.querySelector('[data-testi-prev]');
    var next = slider.querySelector('[data-testi-next]');
    var index = 0;
    var total = slides.length;
    var timer;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.className = 'testi__dot' + (i === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Go to testimonial group ' + (i + 1));
      dot.addEventListener('click', function () { go(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = dotsWrap.querySelectorAll('.testi__dot');

    function go(i) {
      index = (i + total) % total;
      track.style.transform = 'translateX(-' + (index * 100) + '%)';
      dots.forEach(function (d, di) { d.classList.toggle('is-active', di === index); });
      restart();
    }
    function restart() {
      clearInterval(timer);
      timer = setInterval(function () { go(index + 1); }, 6000);
    }
    if (prev) prev.addEventListener('click', function () { go(index - 1); });
    if (next) next.addEventListener('click', function () { go(index + 1); });
    restart();
  }

  /* ---------------------------------------------------------------
     9. Counter animation
  --------------------------------------------------------------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var end = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        var dur = 1600, startT = null;
        function step(ts) {
          if (!startT) startT = ts;
          var p = Math.min((ts - startT) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          var val = end * eased;
          el.textContent = (end % 1 === 0 ? Math.floor(val) : val.toFixed(1)) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------------------------------------------------------------
     10. Back to top
  --------------------------------------------------------------- */
  var toTop = document.querySelector('[data-totop]');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('is-visible', window.scrollY > 620);
    }, { passive: true });
    toTop.addEventListener('click', function () { scrollToY(0); });
  }

  /* ---------------------------------------------------------------
     11. Lead-capture form -> WhatsApp hand-off
  --------------------------------------------------------------- */
  var leadForm = document.querySelector('[data-lead-form]');
  if (leadForm) {
    var nameEl = leadForm.querySelector('[name="name"]');
    var phoneEl = leadForm.querySelector('[name="phone"]');
    var concernEl = leadForm.querySelector('[name="concern"]');

    function setInvalid(el, bad) {
      var field = el.closest('.book__field');
      if (field) field.classList.toggle('is-invalid', bad);
    }
    [nameEl, phoneEl].forEach(function (el) {
      el.addEventListener('input', function () { setInvalid(el, false); });
    });

    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nameEl.value.trim();
      var phoneRaw = phoneEl.value.trim();
      var phoneDigits = phoneRaw.replace(/\D/g, '');
      var okName = name.length >= 2;
      var okPhone = phoneDigits.length >= 10 && phoneDigits.length <= 13;
      setInvalid(nameEl, !okName);
      setInvalid(phoneEl, !okPhone);
      if (!okName || !okPhone) { (okName ? phoneEl : nameEl).focus(); return; }

      var concern = concernEl.value || 'General consultation';
      var msg =
        'Hello DERMATREATZ, I would like to book an appointment.\n\n' +
        'Name: ' + name + '\n' +
        'Phone: ' + phoneRaw + '\n' +
        'Concern: ' + concern;
      var url = 'https://wa.me/918087138179?text=' + encodeURIComponent(msg);

      if (window.trackLead) window.trackLead('lead_form_submit', { lead: true, location: 'book_form' });
      window.open(url, '_blank');
      setTimeout(function () { window.location.href = '/thank-you.html'; }, 500);
    });
  }

  /* ---------------------------------------------------------------
     12. Current year in footer
  --------------------------------------------------------------- */
  var yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
