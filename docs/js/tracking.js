/* ==========================================================================
   DERMATREATZ — tracking.js
   Lightweight lead / conversion event tracking for Google Ads & Analytics.
   Replace GA_MEASUREMENT_ID / ADS_CONVERSION_ID with real IDs before launch.
   All calls are safe no-ops until gtag is configured.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- CONFIG: replace before going live ---- */
  var GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';       // Google Analytics 4
  var ADS_CONVERSION_ID = 'AW-XXXXXXXXX';       // Google Ads
  var ADS_LEAD_LABEL = 'XXXXXXXXXXX';           // Conversion action label

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var enabled = GA_MEASUREMENT_ID.indexOf('XXXX') === -1;
  if (enabled) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID);
    if (ADS_CONVERSION_ID.indexOf('XXXX') === -1) gtag('config', ADS_CONVERSION_ID);
  }

  /* ---- Public tracker ---- */
  function track(action, payload) {
    payload = payload || {};
    if (enabled) gtag('event', action, payload);
    // Fire a Google Ads conversion for high-intent lead actions
    if (enabled && payload.lead && ADS_CONVERSION_ID.indexOf('XXXX') === -1) {
      gtag('event', 'conversion', {
        send_to: ADS_CONVERSION_ID + '/' + ADS_LEAD_LABEL,
        value: 1.0, currency: 'INR'
      });
    }
    if (!enabled && window.console) {
      console.info('[track]', action, payload);
    }
  }
  window.trackLead = track;

  /* ---- Auto-bind common lead actions via data attributes ---- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    var action = el.getAttribute('data-track');
    var isLead = el.hasAttribute('data-lead');
    track(action, { lead: isLead, location: el.getAttribute('data-track-loc') || '' });
  });
})();
