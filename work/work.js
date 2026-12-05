/* FAFA Work — interactions (no dependencies) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* nav background after scrolling */
  var nav = $('#nav');
  var onScroll = function () { nav && nav.classList.toggle('solid', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* hero card fan follows the pointer */
  var fan = $('#fan'), stage = $('#stage');
  if (fan && stage && !reduce && window.matchMedia('(hover:hover)').matches) {
    fan.addEventListener('pointermove', function (e) {
      var r = fan.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      stage.style.transform = 'rotateY(' + (x * 12) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    fan.addEventListener('pointerleave', function () { stage.style.transform = ''; });
  }

  /* pipeline: light up each step in turn */
  var nodes = $$('#rail .node');
  if (nodes.length) {
    var i = 0;
    var tick = function () { nodes.forEach(function (n, k) { n.classList.toggle('on', k === i); }); i = (i + 1) % nodes.length; };
    tick(); if (!reduce) setInterval(tick, 1400);
    nodes.forEach(function (n, k) { n.addEventListener('mouseenter', function () { i = k; tick(); }); });
  }

  /* telegram chat: play the conversation when visible, then loop */
  var chat = $('#chat');
  if (chat) {
    var msgs = $$('.msg', chat), typing = $('#typing');
    var timers = [];
    var play = function () {
      timers.forEach(clearTimeout); timers = [];
      msgs.forEach(function (m) { m.classList.remove('show'); }); typing.classList.remove('show');
      var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
      at(300, function () { msgs[0].classList.add('show'); });
      at(1000, function () { typing.classList.add('show'); });
      at(2000, function () { typing.classList.remove('show'); msgs[1].classList.add('show'); });
      at(2600, function () { typing.classList.add('show'); });
      at(3800, function () { typing.classList.remove('show'); msgs[2].classList.add('show'); });
      at(4600, function () { msgs[3].classList.add('show'); });
      at(10000, play);
    };
    if (reduce) msgs.forEach(function (m) { m.classList.add('show'); });
    else if ('IntersectionObserver' in window) {
      var started = false;
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !started) { started = true; play(); } }, { threshold: .4 }).observe(chat);
    } else play();
  }

  /* wall of work: two endless rows */
  var B = '/work/';
  var WORK = [
    { src: B + 'media/posters/solidarity.jpg', ar: '4/5' },
    { src: B + 'media/flow/good_dog.jpg', ar: '9/16' },
    { src: B + 'media/film-her-a.jpg', ar: '16/9' },
    { src: B + 'media/aalee/2.jpg', ar: '4/5' },
    { src: B + 'media/film-quran.jpg', ar: '16/9' },
    { src: '../assets/social-a.jpg', ar: '4/5' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/cc5893227592739.Y3JvcCwyODk5LDIyNjcsMCwyNzk.jpeg', ar: '1.28' },
    { src: '../assets/social-b.jpg', ar: '560/792' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/11b6db234247345.Y3JvcCw4NjQsNjc1LDAsMTI0.png', ar: '1.28' },
    { src: '../assets/social-c.jpg', ar: '1' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/40a53a227592903.Y3JvcCwxMDgwLDg0NCwwLDI1MQ.jpg', ar: '1.28' },
    { src: '../assets/brand-showcase.jpg', ar: '1' }
  ];
  var WORK2 = [
    { src: B + 'media/posters/jih-e.jpg', ar: '4/5' },
    { src: B + 'media/film-her.jpg', ar: '16/9' },
    { src: B + 'media/aalee/4.jpg', ar: '1' },
    { src: B + 'media/logo-aalee.jpg', ar: '1' },
    { src: B + 'media/logo-sinamed.jpg', ar: '5/4' },
    { src: B + 'media/film-logo.jpg', ar: '16/9' },
    { src: '../assets/social-d.jpg', ar: '4/5' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/7c30c1227593003.Y3JvcCwxMzI4LDEwMzksMjk1LDA.png', ar: '1.28' },
    { src: '../assets/social-e.jpg', ar: '4/5' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/1831c0234257857.Y3JvcCwyNDE2LDE4OTAsNjgxLDA.png', ar: '1.28' },
    { src: '../assets/social-f.jpg', ar: '4/5' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/1cd894227593209.Y3JvcCwzNjAwLDI4MTUsMCw4Mzc.jpg', ar: '1.28' },
    { src: 'https://mir-s3-cdn-cf.behance.net/projects/404/0be581227593481.Y3JvcCwxNjQ0LDEyODUsMCw2Mzg.jpg', ar: '1.28' }
  ];
  var fill = function (el, list) {
    if (!el) return;
    var html = list.map(function (w) { return '<div class="w" style="--ar:' + w.ar + '"><img src="' + w.src + '" alt="" loading="lazy"></div>'; }).join('');
    el.innerHTML = html + html; // doubled for a seamless loop
  };
  fill($('#m1'), WORK); fill($('#m2'), WORK2);

  /* case-study side navigation */
  var links = $$('.cs-nav a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); var a = map[e.target.id]; a && a.classList.add('on'); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.step').forEach(function (s) { spy.observe(s); });
  }

  /* films: preview on hover (or when in view on phones), full player with sound on tap */
  var lb = $('#lb'), lbV = $('#lbV'), lbT = $('#lbT');
  var closeLb = function () {
    if (!lb) return;
    lb.classList.remove('on'); lbV.pause(); lbV.removeAttribute('src'); lbV.load(); document.body.style.overflow = '';
  };
  $$('.film').forEach(function (f) {
    var v = $('video', f);
    f.addEventListener('click', function () {
      if (!lb) return;
      lbT.textContent = f.getAttribute('data-title') || '';
      lbV.src = f.getAttribute('data-src'); lb.classList.add('on'); document.body.style.overflow = 'hidden';
      var p = lbV.play(); if (p && p.catch) p.catch(function () {});
    });
    if (v && !reduce) {
      f.addEventListener('mouseenter', function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      f.addEventListener('mouseleave', function () { v.pause(); });
    }
  });
  if (lb) {
    $('#lbX').addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  }
  if ('IntersectionObserver' in window && !reduce && !window.matchMedia('(hover:hover)').matches) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: .6 });
    $$('.film video').forEach(function (v) { vio.observe(v); });
  }

  /* logo decode: pins and list light up together */
  var dcEls = $$('#dcArt .pin, #dcList li');
  var setK = function (k) { dcEls.forEach(function (el) { el.classList.toggle('on', el.getAttribute('data-k') === k); }); };
  dcEls.forEach(function (el) {
    el.addEventListener('mouseenter', function () { setK(el.getAttribute('data-k')); });
    el.addEventListener('click', function () { setK(el.getAttribute('data-k')); });
  });

  /* phone menu */
  var mb = $('#menuBtn'), mn = $('#mnav');
  if (mb && mn) {
    var setM = function (open) { mn.hidden = !open; mb.setAttribute('aria-expanded', open); mb.textContent = open ? 'Close' : 'Menu'; nav && nav.classList.toggle('solid', open || window.scrollY > 30); };
    mb.addEventListener('click', function () { setM(mn.hidden); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setM(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setM(false); });
  }

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
