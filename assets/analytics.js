/*
 * FAFA CREATIVES — analytics (Google Analytics 4 + Microsoft Clarity) and custom events.
 * Paste your real IDs here, once. Every page loads this file.
 *   GA4:     Admin → Data streams → your web stream → "Measurement ID" (looks like G-XXXXXXXXXX)
 *   Clarity: clarity.microsoft.com → your project → Settings → Overview → "Project ID"
 * While an ID still says TODO, nothing is sent and no outside script loads.
 * See ANALYTICS.md for where each event fires.
 */
(function () {
  'use strict';
  var GA_ID = 'G-KGT53NGRCT';
  var CLARITY_ID = 'TODO_CLARITY_ID';

  var gaOn = GA_ID && GA_ID.indexOf('TODO') === -1;
  var clarityOn = CLARITY_ID && CLARITY_ID.indexOf('TODO') === -1;

  /* ---- Google Analytics 4 (gtag.js) ---- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (gaOn) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(g);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  /* ---- Microsoft Clarity ---- */
  if (clarityOn) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
  }

  /* ---- one helper every page can call: fafaTrack('event_name', { param: 'value' }) ---- */
  window.fafaTrack = function (name, params) {
    try { window.gtag('event', name, params || {}); } catch (e) { /* never break the page */ }
  };

  /* ---- clicks: WhatsApp buttons and social links (one listener for the whole page) ---- */
  var SOCIAL = [
    [/(^|\.)(instagram\.com|ig\.me)$/, 'instagram'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'],
    [/(^|\.)linkedin\.com$/, 'linkedin']
  ];
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var host = url.hostname.replace(/^www\./, '');

    if (host === 'wa.me' || host === 'api.whatsapp.com') {
      // location comes from data-wa-loc on the link, or on any section around it
      var holder = a.closest('[data-wa-loc]');
      window.fafaTrack('whatsapp_click', { location: holder ? holder.getAttribute('data-wa-loc') : 'other' });
      return;
    }
    for (var i = 0; i < SOCIAL.length; i++) {
      if (SOCIAL[i][0].test(host)) {
        window.fafaTrack('outbound_social', { network: SOCIAL[i][1], link_url: a.href });
        return;
      }
    }
  }, true);

  /* ---- pricing_view: the pricing section enters the screen (once per visit/session) ---- */
  function watchPricing() {
    var sec = document.getElementById('pricing');
    if (!sec || !('IntersectionObserver' in window)) return;
    var KEY = 'fafa_pricing_view';
    try { if (sessionStorage.getItem(KEY)) return; } catch (e) { /* private mode: fire once per page */ }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      window.fafaTrack('pricing_view', { page: location.pathname });
    }, { threshold: 0, rootMargin: '0px 0px -40% 0px' }); // top of the section reaches the upper 60% of the screen
    io.observe(sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchPricing);
  else watchPricing();
})();
