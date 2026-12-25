/* =====================================================================
   Aqheel Ahamed & Muhsina — Illuminated Velvet Tapestry JS
   ===================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var page = document.getElementById('page');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Audio ---------- */
  var music = document.getElementById('bgMusic');
  var musicToggle = document.getElementById('musicToggle');
  var musicLabel = document.getElementById('musicToggleLabel');
  var fadeRaf = null;

  function syncAudio() {
    if (!music || !musicToggle) return;
    var playing = !music.paused && !music.ended;
    musicToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    if (musicLabel) musicLabel.textContent = playing ? 'On' : 'Sound';
  }

  function fadeVol(target, ms, done) {
    if (!music) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    var start = music.volume;
    var t0 = performance.now();
    function step(now) {
      var p = Math.min(1, (now - t0) / ms);
      music.volume = Math.max(0, Math.min(1, start + (target - start) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function playMusic() {
    if (!music) return;
    music.volume = 0.02;
    var pr = music.play();
    if (pr && pr.then) pr.then(function () { syncAudio(); fadeVol(0.62, 1500); }, syncAudio);
    else { syncAudio(); fadeVol(0.62, 1500); }
  }

  function pauseMusic() {
    if (!music) return;
    fadeVol(0, 380, function () { music.pause(); syncAudio(); });
  }

  if (music) {
    var wasPlaying = false;
    var userPaused = false;
    music.addEventListener('play', syncAudio);
    music.addEventListener('pause', syncAudio);
    syncAudio();
    if (musicToggle) {
      musicToggle.addEventListener('click', function () {
        if (music.paused) { userPaused = false; playMusic(); }
        else { userPaused = true; wasPlaying = false; pauseMusic(); }
      });
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && !music.paused) {
        wasPlaying = true;
        if (fadeRaf) cancelAnimationFrame(fadeRaf);
        music.pause();
        syncAudio();
      } else if (!document.hidden && wasPlaying && !userPaused) {
        wasPlaying = false;
        playMusic();
      }
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  /* ---------- Soft Chandelier Bokeh & Velvety Petals ---------- */
  var canvas = document.getElementById('ambientCanvas');
  var ctx = canvas && !reduceMotion ? canvas.getContext('2d') : null;
  var vw = innerWidth, vh = innerHeight, dpr = Math.min(devicePixelRatio || 1, vw < 640 ? 1.5 : 2);
  var motes = [];
  var wind = 0;

  var PETALS = [
    { fill: '#680D1F', hi: '#A4233C' },
    { fill: '#430612', hi: '#82142B' },
    { fill: '#E8C574', hi: '#FFF3CC' }
  ];

  function resize() {
    if (!ctx) return;
    vw = innerWidth; vh = innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeMote(randY) {
    if (Math.random() < 0.5) {
      return {
        kind: 'bokeh',
        x: Math.random() * vw,
        y: randY ? Math.random() * vh : vh + 24,
        r: 4 + Math.random() * 14,
        vy: -(0.12 + Math.random() * 0.24),
        vx: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.08 + Math.random() * 0.16
      };
    }
    var pal = PETALS[Math.floor(Math.random() * PETALS.length)];
    return {
      kind: 'petal',
      x: Math.random() * vw,
      y: randY ? Math.random() * vh : -20,
      size: 5 + Math.random() * 7.5,
      vy: 0.36 + Math.random() * 0.6,
      swayAmp: 0.45 + Math.random() * 0.85,
      swayFreq: 0.008 + Math.random() * 0.011,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.028,
      tilt: Math.random() * Math.PI * 2,
      vtilt: 0.016 + Math.random() * 0.022,
      fill: pal.fill,
      hi: pal.hi,
      alpha: 0.42 + Math.random() * 0.3
    };
  }

  var t = 0;
  function render() {
    if (!ctx) return;
    if (document.hidden) { requestAnimationFrame(render); return; }
    t++;
    wind *= 0.92;
    ctx.clearRect(0, 0, vw, vh);
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      if (m.kind === 'bokeh') {
        m.x += m.vx + Math.sin(t * 0.01 + m.phase) * 0.2 + wind * 0.22;
        m.y += m.vy;
        if (m.y < -30) motes[i] = makeMote(false);
        var grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
        grad.addColorStop(0, 'rgba(255, 232, 168, ' + (m.alpha * (0.65 + Math.sin(t * 0.03 + m.phase) * 0.35)).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(240, 210, 132, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        m.x += Math.sin(t * m.swayFreq + m.phase) * m.swayAmp + wind * 0.4;
        m.y += m.vy + Math.abs(wind) * 0.07;
        m.rot += m.vrot + wind * 0.005;
        m.tilt += m.vtilt;
        if (m.y > vh + 24) motes[i] = makeMote(false);
        if (m.x < -24) m.x = vw + 18;
        if (m.x > vw + 24) m.x = -18;
        var sy = 0.36 + Math.abs(Math.cos(m.tilt)) * 0.64;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rot);
        ctx.scale(1, sy);
        ctx.globalAlpha = m.alpha;
        var g = ctx.createRadialGradient(-m.size * 0.2, -m.size * 0.2, 0.5, 0, 0, m.size);
        g.addColorStop(0, m.hi);
        g.addColorStop(1, m.fill);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -m.size);
        ctx.bezierCurveTo(m.size * 0.85, -m.size * 0.65, m.size * 0.9, m.size * 0.55, 0, m.size * 0.95);
        ctx.bezierCurveTo(-m.size * 0.9, m.size * 0.55, -m.size * 0.85, -m.size * 0.65, 0, -m.size);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    requestAnimationFrame(render);
  }

  if (ctx) {
    resize();
    for (var k = 0; k < (vw < 640 ? 14 : 28); k++) motes.push(makeMote(true));
    addEventListener('resize', resize);
    requestAnimationFrame(render);
  }

  /* ---------- Realistic Crushed-Velvet Curtain Reveal ---------- */
  var foyer = document.getElementById('foyerStage');
  var openBtn = document.getElementById('openFoyer');
  var replayBtn = document.getElementById('replayFoyer');
  var timers = [];

  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }
  function unlock() {
    body.classList.remove('is-locked');
    body.classList.add('is-entered');
    if (page) page.removeAttribute('inert');
    if (foyer) foyer.setAttribute('aria-hidden', 'true');
  }
  function closeInstant(withMusic) {
    clearTimers();
    if (foyer) { foyer.classList.add('is-done'); foyer.hidden = true; }
    unlock();
    if (withMusic) playMusic();
  }
  function openFoyer() {
    if (!foyer) return;
    clearTimers();
    foyer.classList.add('is-open');
    playMusic();
    unlock();
    timers.push(setTimeout(function () { foyer.classList.add('is-done'); }, 1550));
    timers.push(setTimeout(function () { foyer.hidden = true; }, 2450));
  }
  function replayFoyer() {
    if (!foyer) return;
    clearTimers();
    scrollTo({ top: 0, behavior: 'smooth' });
    foyer.classList.remove('is-open', 'is-done');
    foyer.hidden = false;
    foyer.removeAttribute('aria-hidden');
    body.classList.remove('is-entered');
    body.classList.add('is-locked');
    if (page) page.setAttribute('inert', '');
  }

  if (reduceMotion || location.hash) closeInstant(false);
  else if (foyer) {
    if (page) page.setAttribute('inert', '');
    if (openBtn) openBtn.addEventListener('click', openFoyer);
    foyer.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeInstant(false); });
  }
  if (replayBtn) replayBtn.addEventListener('click', replayFoyer);

  /* ---------- Scroll Filament, Floral Parallax & Geared Khatam Wheel ---------- */
  var scrollFill = document.getElementById('scrollFill');
  var pEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var wheel = document.getElementById('scrollWheel');
  var lastY = scrollY || 0;
  var raf = null;

  function onScroll() {
    raf = null;
    var y = scrollY || pageYOffset || 0;
    wind = Math.max(-6, Math.min(6, wind + (y - lastY) * 0.07));
    lastY = y;

    if (scrollFill) {
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      scrollFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / max)).toFixed(4) + ')';
    }

    if (!reduceMotion) {
      var mid = innerHeight * 0.5;
      var damp = innerWidth < 640 ? 0.65 : 1;
      for (var i = 0; i < pEls.length; i++) {
        var el = pEls[i];
        var speed = (parseFloat(el.getAttribute('data-parallax')) || 0) * damp;
        var rect = el.getBoundingClientRect();
        var dist = rect.top + rect.height * 0.5 - mid;
        var py = Math.max(-48, Math.min(48, dist * speed));
        el.style.setProperty('--py', py.toFixed(1) + 'px');
        var drift = parseFloat(el.getAttribute('data-drift'));
        if (drift) {
          var pr = Math.max(-6, Math.min(6, dist * 0.012 * drift));
          el.style.setProperty('--pr', pr.toFixed(2) + 'deg');
        }
      }
      if (wheel) wheel.style.transform = 'rotate(' + (y * 0.1).toFixed(2) + 'deg)';
    }
  }

  addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(onScroll); }, { passive: true });
  onScroll();

  /* ---------- Reveals ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  function revealVisible() {
    var vh = innerHeight || document.documentElement.clientHeight;
    for (var i = reveals.length - 1; i >= 0; i--) {
      var el = reveals[i];
      if (el.classList.contains('is-in')) { reveals.splice(i, 1); continue; }
      var r = el.getBoundingClientRect();
      if (r.top < vh + 60 && r.bottom > -60) {
        el.classList.add('is-in');
        reveals.splice(i, 1);
      }
    }
  }
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px 80px 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
    addEventListener('scroll', revealVisible, { passive: true });
    revealVisible();
  }

  /* ---------- Countdown (29 Dec 2026, 11:00 AM IST = 05:30 UTC) ---------- */
  var TARGET = Date.UTC(2026, 11, 29, 5, 30, 0);
  var units = {
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]')
  };
  var prev = {};
  var scrolling = false;
  var scrollIdleTimer = null;
  addEventListener('scroll', function () {
    scrolling = true;
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(function () { scrolling = false; }, 160);
  }, { passive: true });
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function setU(k, v) {
    var el = units[k]; if (!el) return;
    var s = pad(v);
    if (prev[k] !== s) {
      el.textContent = s;
      /* Use compositor-only WAAPI instead of void offsetWidth reflow,
         and skip animating mid-scroll so iOS momentum never hitches. */
      if (prev[k] !== undefined && !reduceMotion && !scrolling && el.animate) {
        el.animate(
          [{ opacity: 0.45, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
      }
      prev[k] = s;
    }
  }
  function tick() {
    var diff = TARGET - Date.now();
    if (diff <= 0) {
      var g = document.getElementById('countdown-grid');
      var d = document.getElementById('countdown-done');
      if (g) g.hidden = true; if (d) d.hidden = false; return;
    }
    var sec = Math.floor(diff / 1000);
    setU('days', Math.floor(sec / 86400));
    setU('hours', Math.floor((sec % 86400) / 3600));
    setU('minutes', Math.floor((sec % 3600) / 60));
    setU('seconds', sec % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- ICS Calendar Invite ---------- */
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r?\n/g, '\\n'); }
  document.querySelectorAll('[data-ics]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
      var lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aqheel Ahamed and Muhsina//Reception//EN',
        'BEGIN:VEVENT', 'UID:reception-aqheel-muhsina-20261229@walima', 'DTSTAMP:' + stamp,
        'DTSTART:20261229T053000Z', 'DTEND:20261229T090000Z',
        'SUMMARY:' + esc('Reception of Aqheel Ahamed & Muhsina'),
        'LOCATION:' + esc('The Vaz Arena, Vadapuram, Nilambur, Kerala'),
        'DESCRIPTION:' + esc('Reception at 11:00 am IST, Tuesday, 29 December 2026 (20 Rajab 1448 AH).'),
        'END:VEVENT', 'END:VCALENDAR'
      ];
      var url = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
      var a = document.createElement('a'); a.href = url; a.download = 'reception-aqheel-muhsina-29-dec-2026.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast('Calendar invite downloaded.');
    });
  });

  /* ---------- Copy & Share ---------- */
  var shareUrl = location.href.split('#')[0];
  var shareText = 'You are cordially invited to the Reception of Aqheel Ahamed & Muhsina on Tuesday, 29 December 2026 at 11:00 am, The Vaz Arena, Vadapuram, Nilambur.';

  function copy(txt, msg) {
    if (navigator.clipboard && isSecureContext) {
      navigator.clipboard.writeText(txt).then(function () { toast(msg); }, function () { fallback(txt, msg); });
    } else fallback(txt, msg);
  }
  function fallback(txt, msg) {
    var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Copy the link from your address bar.'); }
    ta.remove();
  }

  document.querySelectorAll('[data-copy-venue]').forEach(function (b) {
    b.addEventListener('click', function () {
      copy('The Vaz Arena, Vadapuram, Nilambur: https://www.google.com/maps/search/?api=1&query=The%20Vaz%20Arena%2C%20Vadapuram%2C%20Nilambur', 'Venue address & map link copied.');
    });
  });
  document.querySelectorAll('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (navigator.share) navigator.share({ title: 'Reception · Aqheel Ahamed & Muhsina', text: shareText, url: shareUrl }).catch(function () {});
      else copy(shareText + ' ' + shareUrl, 'Invitation link copied.');
    });
  });
  document.querySelectorAll('[data-share-wa]').forEach(function (b) {
    b.addEventListener('click', function () {
      open('https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl), '_blank', 'noopener');
    });
  });
})();
