/* /work/ — Brand design packages (from ../assets/pricing.js) + booking & GPay pop-up */
(function () {
  'use strict';
  var P = window.FAFA_PRICING, grid = document.getElementById('bpGrid');
  if (!P || !grid) return;
  var rs = window.fafaRupees, track = window.fafaTrack || function () {};
  var PAY_PHONE = '93448 22012';   // GPay / PhonePe / Paytm number
  var WA_NUMBER = '919344822012';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (id) { return document.getElementById(id); };

  grid.innerHTML = P.designPackages.map(function (p) {
    return '<article class="bp-card rv in' + (p.featured ? ' on' : '') + '">' + (p.featured ? '<span class="bp-pop">Most popular</span>' : '') +
      '<span class="k">' + esc(p.name) + '</span>' +
      '<div class="n">' + rs(p.price) + '<small>' + esc(p.unit || '') + '</small></div><p class="b">' + esc(p.blurb) + '</p>' +
      '<ul>' + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') +
      (p.excluded || []).map(function (f) { return '<li class="x">' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<button type="button" class="btn ' + (p.featured ? 'btn-sky' : 'btn-line') + '" data-pkg="' + esc(p.id) + '">Book ' + esc(p.name) + ' — ' + rs(p.price) + '</button></article>';
  }).join('');

  var modal = $('payment-modal'), cur = null;
  function open(p) {
    cur = p;
    $('modal-title').textContent = p.name + ' Package';
    $('modal-subtitle').textContent = rs(p.price) + ' — pay on GPay or book on WhatsApp';
    $('pay-error').hidden = true; $('pay-form').hidden = false; $('pay-upi').hidden = true;
    modal.hidden = false; document.body.classList.add('pm-open');
    $('pay-name').focus();
  }
  function close() {
    modal.hidden = true; document.body.classList.remove('pm-open');
    ['pay-name', 'pay-phone', 'pay-brief'].forEach(function (id) { $(id).value = ''; });
  }
  function details() {
    var name = $('pay-name').value.trim(), phone = $('pay-phone').value.trim(), brief = $('pay-brief').value.trim(), err = $('pay-error');
    if (!name || !phone) { err.textContent = 'Please enter your name and WhatsApp number.'; err.hidden = false; return null; }
    if (!/^[\+]?[\d\s\-]{7,15}$/.test(phone)) { err.textContent = 'Please enter a valid phone number.'; err.hidden = false; return null; }
    err.hidden = true;
    return { name: name, phone: phone, brief: brief };
  }
  function openWa(msg) {
    track('whatsapp_click', { location: 'brand_packages' });
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }
  var who = function (d) { return '\n\nName: ' + d.name + '\nWhatsApp: ' + d.phone + (d.brief ? '\nBrief: ' + d.brief : ''); };

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pkg]'); if (!b) return;
    var p = P.designPackages.filter(function (x) { return x.id === b.getAttribute('data-pkg'); })[0];
    if (p) open(p);
  });
  $('pmClose').addEventListener('click', close);
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
  $('pmWa').addEventListener('click', function () {
    var d = details(); if (!d) return;
    track('quote_request', { package: cur.name + ' (brand design)', language: '' });
    openWa('Hi Fathah, I would like to book the *' + cur.name + ' Package* (' + rs(cur.price) + ').' + who(d));
  });
  $('pmUpi').addEventListener('click', function () {
    if (!details()) return;
    $('pay-form').hidden = true; $('pay-upi').hidden = false;
    $('pay-amt').textContent = rs(cur.price); $('pay-upi-id').textContent = PAY_PHONE;
  });
  $('pmBack').addEventListener('click', function () { $('pay-upi').hidden = true; $('pay-form').hidden = false; });
  $('pmCopy').addEventListener('click', function () {
    var btn = this, num = PAY_PHONE.replace(/\s/g, '');
    var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(num).then(done, function () {});
  });
  $('pmPaid').addEventListener('click', function () {
    var d = details() || { name: '', phone: '', brief: '' };
    openWa('Hi Fathah, I have paid ' + rs(cur.price) + ' on GPay for the *' + cur.name + ' Package*. Sending the payment screenshot here.' + who(d));
  });
})();
