/* FAFA CREATIVES — home page: builds Work, Pricing and the quote form from the data files. */

/* Links used across the site. Fill youtube when the channel URL is ready; it then appears in the footer. */
window.FAFA_LINKS = {
  whatsapp: '919344822012',
  waText: 'Hi FAFA, I want an AI video',
  youtube: ''   // TODO: Fathah Talks channel URL, e.g. 'https://www.youtube.com/@fathahtalks'
};

(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var P = window.FAFA_PRICING || {}, CASES = window.FAFA_CASES || [], L = window.FAFA_LINKS;
  var rs = window.fafaRupees || function (n) { return '₹' + n; };
  var track = window.fafaTrack || function () {};
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var wa = function (text) { return 'https://wa.me/' + L.whatsapp + '?text=' + encodeURIComponent(text); };

  /* ---------- Work: case-study cards ---------- */
  var live = CASES.filter(function (c) { return !c.draft; });
  var grid = $('#caseGrid');
  if (grid) {
    grid.innerHTML = live.map(function (c, i) {
      return '<button type="button" class="fc-case" data-case="' + esc(c.id) + '">' +
        '<img src="' + esc(c.thumb) + '" alt="" width="360" height="640" loading="lazy" decoding="async">' +
        '<span class="fc-k">' + String(i + 1).padStart(2, '0') + ' · ' + esc(c.tag) + '</span>' +
        '<span class="fc-case-t"><b>' + esc(c.title) + '</b>' + (c.client ? '<small>' + esc(c.client) + '</small>' : '') + '</span>' +
        '<span class="fc-case-open" aria-hidden="true">Open case study →</span></button>';
    }).join('');
  }

  var modal = $('#caseModal'), media = $('#csMedia'), lastFocus = null;
  function openCase(id) {
    var c = live.filter(function (x) { return x.id === id; })[0];
    if (!c || !modal) return;
    lastFocus = document.activeElement;
    $('#csTag').textContent = c.tag || '';
    $('#csTitle').textContent = c.title;
    $('#csClient').textContent = c.client ? c.client + ' — ' + c.title : c.title;
    $('#csBrief').textContent = c.brief || '';
    $('#csMade').textContent = c.made || '';
    $('#csProcess').innerHTML = (c.process || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    var results = (c.results || []).filter(function (r) { return r && r.value; });
    $('#csResultWrap').hidden = !results.length;   // no real numbers → no Result block
    $('#csResults').innerHTML = results.map(function (r) { return '<li><b>' + esc(r.value) + '</b> ' + esc(r.label) + '</li>'; }).join('');
    var link = $('#csLink');
    if (c.link) { link.href = c.link.href; link.textContent = c.link.text + ' →'; link.hidden = false; } else link.hidden = true;

    media.className = 'fc-cs-media' + (c.wide ? ' wide' : '');
    if (c.youtube) {
      media.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(c.youtube) + '?autoplay=1&rel=0" title="' + esc(c.title) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    } else if (c.video) {
      media.innerHTML = '<video src="' + esc(c.video) + '" poster="' + esc(c.poster || c.thumb) + '" controls autoplay playsinline preload="metadata"></video>';
    } else {
      media.innerHTML = '<img src="' + esc(c.thumb) + '" alt="' + esc(c.title) + '">';
    }
    modal.hidden = false;
    document.body.style.overflow = 'hidden'; document.body.classList.add('fc-modal-open');
    $('#csClose').focus();
    track('case_study_open', { project: c.id });
  }
  function closeCase() {
    if (!modal || modal.hidden) return;
    var v = $('video', media); if (v) v.pause();
    media.innerHTML = '';
    modal.hidden = true;
    document.body.style.overflow = ''; document.body.classList.remove('fc-modal-open');
    if (lastFocus) lastFocus.focus();
  }
  if (grid) grid.addEventListener('click', function (e) { var b = e.target.closest('[data-case]'); if (b) openCase(b.getAttribute('data-case')); });
  if (modal) {
    $('#csClose').addEventListener('click', closeCase);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeCase(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCase(); });
  }

  /* ---------- Pricing ---------- */
  var inc = $('#priceIncludes'); if (inc && P.includes) inc.textContent = P.includes;
  var cards = $('#priceCards');
  if (cards && P.packages) {
    cards.innerHTML = P.packages.map(function (p) {
      var msg = L.waText + ' — the ' + p.name + ' package (' + rs(p.price) + (p.unit ? ' ' + p.unit : '') + ').';
      return '<article class="fc-price' + (p.featured ? ' on' : '') + '">' +
        (p.featured ? '<span class="fc-pop">Most popular</span>' : '') +
        '<h3>' + esc(p.name) + '</h3><p class="fc-price-b">' + esc(p.blurb || '') + '</p>' +
        '<p class="fc-price-n"><small>' + esc(P.label || 'Starting at') + '</small>' + rs(p.price) + (p.unit ? '<span>' + esc(p.unit) + '</span>' : '') + '</p>' +
        '<ul>' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<a class="fc-btn ' + (p.featured ? 'fc-btn-wa' : 'fc-btn-line') + '" href="' + wa(msg) + '" target="_blank" rel="noopener">Quote on WhatsApp</a>' +
        '</article>';
    }).join('');
  }
  var rows = $('#addonRows');
  if (rows && P.addons) {
    rows.innerHTML = P.addons.map(function (a) {
      var val = a.text ? esc(a.text) : esc(a.prefix || '') + rs(a.price) + esc(a.suffix || '');
      var name = a.link ? '<a href="' + esc(a.link) + '">' + esc(a.name) + '</a>' : esc(a.name);
      return '<tr><td>' + name + '</td><td>' + val + '</td></tr>';
    }).join('');
  }
  var terms = $('#termList');
  if (terms && P.terms) terms.innerHTML = P.terms.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  // "from ₹…" mentions elsewhere on the page
  Array.prototype.forEach.call(document.querySelectorAll('[data-price]'), function (el) {
    var p = (P.packages || []).filter(function (x) { return x.id === el.getAttribute('data-price'); })[0];
    if (p) el.textContent = rs(p.price);
  });

  /* ---------- Quote form → WhatsApp ---------- */
  var form = $('#quoteForm'), sel = $('#quotePkg');
  if (sel && P.packages) {
    P.packages.forEach(function (p) {
      var o = document.createElement('option');
      o.value = p.name; o.textContent = p.name + ' — ' + rs(p.price) + (p.unit ? ' ' + p.unit : '');
      sel.appendChild(o);
    });
    var o = document.createElement('option'); o.value = 'Brand design'; o.textContent = 'Brand design (posters, labels)'; sel.appendChild(o);
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, name = f.name.value.trim();
      $('#quoteErr').hidden = !!name;
      if (!name) { f.name.focus(); return; }
      var lines = [L.waText + '.', '', 'Name: ' + name];
      if (f.pkg.value) lines.push('Package: ' + f.pkg.value);
      lines.push('Language: ' + f.lang.value);
      if (f.msg.value.trim()) lines.push('About the video: ' + f.msg.value.trim());
      track('quote_request', { package: f.pkg.value || 'not_sure', language: f.lang.value });
      window.open(wa(lines.join('\n')), '_blank', 'noopener');
    });
  }

  /* ---------- Showreel: muted autoplay; "Play with sound" restarts it with sound ---------- */
  var reel = $('#showreel'), snd = $('#reelSound'), reelTracked = false;
  function reelStarted(how) { if (reelTracked) return; reelTracked = true; track('showreel_play', { method: how }); }
  /* Load the silent showreel only after the page has loaded (small file on phones).
     On slow data / data saver / low-memory phones it stays a still picture until "Play with sound" is tapped. */
  var LITE = !!window.FC_LITE;
  if (reel) {
    var small = window.matchMedia('(max-width: 767px)').matches;
    var mix = small ? reel.dataset.srcSm : reel.dataset.srcLg;
    if (LITE || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (reel.parentNode && reel.parentNode.parentNode) reel.parentNode.parentNode.classList.add('is-lite');
    } else if (mix) {
      var startReel = function () { setTimeout(function () {
        if (reel.getAttribute('src')) return;          // sound button already used
        reel.src = mix; var p = reel.play(); if (p && p.catch) p.catch(function () {});
      }, 200); };
      if (document.readyState === 'complete') startReel(); else window.addEventListener('load', startReel);
    }
  }

  /* Other videos (e.g. the Work banner): download and play only when scrolled near; pause when off screen */
  var lazyVids = document.querySelectorAll('video[data-lazy-src]');
  if (lazyVids.length && !LITE && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.dataset.lazySrc;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px' });
    lazyVids.forEach(function (v) { vio.observe(v); });
  }

  if (reel && snd) {
    snd.addEventListener('click', function () {
      // switch from the short silent preview to the full film, with sound
      if (reel.dataset.full) { reel.src = reel.dataset.full; reel.loop = false; }
      reel.muted = false; reel.currentTime = 0; reel.controls = true;
      var p = reel.play(); if (p && p.catch) p.catch(function () {});
      snd.hidden = true;
      reelStarted('sound');
    });
    // If autoplay was blocked (or paused) and the visitor taps play on the video themselves
    var touched = false;
    reel.addEventListener('pointerdown', function () { touched = true; });
    reel.addEventListener('play', function () { if (touched) reelStarted('manual'); });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) reel.pause();
  }

  /* ---------- Footer ---------- */
  var yt = $('#ytLink'); if (yt && L.youtube) { yt.href = L.youtube; yt.hidden = false; }
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
