/* The stage shows the scene for the step you are reading, and replays it while you stay there. */
(function () {
  'use strict';
  var stage = document.getElementById('stage10');
  if (!stage) return;
  var scenes = [].slice.call(stage.querySelectorAll('.sc'));
  var bars = [].slice.call(document.querySelectorAll('.bar i'));
  var steps = [].slice.call(document.querySelectorAll('.co-step'));
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var now = -1, timer = null, seen = true;

  function replay() {
    var s = scenes[now];
    s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
  }
  function show(i) {
    if (i === now) return;
    now = i;
    scenes.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    bars.forEach(function (b, k) { b.classList.toggle('on', k <= i); });
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    clearInterval(timer);
    if (!still) timer = setInterval(function () { if (seen && !document.hidden) replay(); }, 9000);
  }
  /* the step whose middle is nearest to the reading line (below the stage on phones) */
  function pick() {
    var phone = window.innerWidth <= 900;
    var top = phone ? stage.getBoundingClientRect().bottom : 0;
    var line = top + (window.innerHeight - top) * (phone ? .42 : .5);
    var best = 0, d = Infinity;
    steps.forEach(function (s, k) {
      var r = s.getBoundingClientRect(), m = Math.abs((r.top + r.bottom) / 2 - line);
      if (m < d) { d = m; best = k; }
    });
    show(best);
  }
  /* the film at the top plays while it is on screen; people can pause it */
  var film = document.getElementById('heroArt'), pp = document.getElementById('heroPP'), held = still;
  if (film && pp) {
    var label = function () { pp.textContent = film.paused ? 'Play' : 'Pause'; };
    var go = function () { var p = film.play(); if (p && p.catch) p.catch(label); };
    film.addEventListener('play', label); film.addEventListener('pause', label);
    pp.addEventListener('click', function () { held = !film.paused; if (held) film.pause(); else go(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { if (!held) go(); } else film.pause(); }, { threshold: .2 }).observe(film);
    label();
  }
  var queued = false;
  function onScroll() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; pick(); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(stage);
  pick();
})();
