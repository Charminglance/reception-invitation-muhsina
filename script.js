/* =====================================================================
   Aqheel Ahamed & Muhsina — Royal Reception Editorial JS
   ===================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var page = document.getElementById('page');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Smooth Audio ---------- */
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

  /* ---------- Ambient Gold Zari Embers & Maroon Petals ---------- */
  var canvas = document.getElementById('emberCanvas');
  var ctx = canvas && !reduceMotion ? canvas.getContext('2d') : null;
  var vw = innerWidth, vh = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
  var embers = [], bursts = [];

  function resize() {
    if (!ctx) return;
    vw = innerWidth; vh = innerHeight;
    canvas.width = vw * dpr; canvas.height = vh * dpr;
    canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeEmber(randY) {
    var isSpark = Math.random() < 0.7;
    return {
      spark: isSpark,
      x: Math.random() * vw,
      y: randY ? Math.random() * vh : vh + 16,
      r: isSpark ? 1 + Math.random() * 2.1 : 5 + Math.random() * 6,
      vy: isSpark ? -(0.18 + Math.random() * 0.4) : 0.4 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.3,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      alpha: isSpark ? 0.25 + Math.random() * 0.5 : 0.42 + Math.random() * 0.3,
      color: isSpark ? '#ECCE83' : (Math.random() < 0.6 ? '#6B0E20' : '#C9963B')
    };
  }

  function spawnBurst(cx, cy, count) {
    if (!ctx) return;
    canvas.classList.add('is-bursting');
    setTimeout(function () { canvas.classList.remove('is-bursting'); }, 2200);
    for (var i = 0; i < (count || 46); i++) {
      var a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      var sp = 2 + Math.random() * 5.8;
      bursts.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.5,
        r: 1.8 + Math.random() * 2.8,
        life: 1,
        decay: 0.009 + Math.random() * 0.008,
        color: i % 3 === 0 ? '#FFE7A3' : (i % 3 === 1 ? '#C9963B' : '#8D172E')
      });
    }
  }

  var t = 0;
  function loop() {
    if (!ctx) return;
    t++;
    ctx.clearRect(0, 0, vw, vh);
    for (var i = 0; i < embers.length; i++) {
      var e = embers[i];
      e.x += e.vx + Math.sin(t * 0.015 + e.phase) * 0.28;
      e.y += e.vy;
      if (e.spark && e.y < -18) embers[i] = makeEmber(false);
      if (!e.spark && e.y > vh + 24) { e.y = -18; e.x = Math.random() * vw; }
      ctx.save();
      ctx.globalAlpha = e.alpha * (e.spark ? (0.4 + Math.sin(t * 0.05 + e.phase) * 0.6) : 1);
      ctx.fillStyle = e.color;
      ctx.beginPath();
      if (e.spark) ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      else { ctx.translate(e.x, e.y); ctx.rotate(e.rot + t * 0.012); ctx.ellipse(0, 0, e.r, e.r * 0.55, 0, 0, Math.PI * 2); }
      ctx.fill();
      ctx.restore();
    }
    for (var j = bursts.length - 1; j >= 0; j--) {
      var b = bursts[j];
      b.vx *= 0.96; b.vy = b.vy * 0.96 + 0.075;
      b.x += b.vx; b.y += b.vy; b.life -= b.decay;
      if (b.life <= 0) { bursts.splice(j, 1); continue; }
      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }

  if (ctx) {
    resize();
    for (var k = 0; k < (vw < 640 ? 22 : 34); k++) embers.push(makeEmber(true));
    addEventListener('resize', resize);
    requestAnimationFrame(loop);
  }

  /* ---------- Palace Foyer Curtain Opening ---------- */
  var foyer = document.getElementById('foyerStage');
  var openBtn = document.getElementById('openFoyer');
  var skipBtn = document.getElementById('skipFoyer');
  var replayBtn = document.getElementById('replayFoyer');
  var timers = [];

  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }
  function unlock() {
    body.classList.remove('is-locked');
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
    if (openBtn) {
      var r = openBtn.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 48);
    }
    foyer.classList.add('is-open');
    playMusic();
    unlock();
    timers.push(setTimeout(function () { foyer.classList.add('is-done'); }, 1400));
    timers.push(setTimeout(function () { foyer.hidden = true; }, 2200));
  }
  function replayFoyer() {
    if (!foyer) return;
    clearTimers();
    scrollTo({ top: 0, behavior: 'smooth' });
    foyer.classList.remove('is-open', 'is-done');
    foyer.hidden = false;
    foyer.removeAttribute('aria-hidden');
    body.classList.add('is-locked');
    if (page) page.setAttribute('inert', '');
  }

  if (reduceMotion || location.hash) closeInstant(false);
  else if (foyer) {
    if (page) page.setAttribute('inert', '');
    if (openBtn) openBtn.addEventListener('click', openFoyer);
    if (skipBtn) skipBtn.addEventListener('click', function () { closeInstant(true); });
    foyer.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeInstant(false); });
  }
  if (replayBtn) replayBtn.addEventListener('click', replayFoyer);

  /* ---------- Scroll Hairline & Reveals ---------- */
  var scrollFill = document.getElementById('scrollFill');
  addEventListener('scroll', function () {
    if (!scrollFill) return;
    var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / max)).toFixed(4) + ')';
  }, { passive: true });

  var reveals = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); }
      });
    }, { threshold: 0.05 });
    reveals.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Say Ameen ---------- */
  var ameenBtn = document.getElementById('sayAmeenBtn');
  var ameenLabel = document.getElementById('ameenLabel');
  if (ameenBtn) {
    ameenBtn.addEventListener('click', function () {
      var r = ameenBtn.getBoundingClientRect();
      spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 44);
      if (ameenLabel) ameenLabel.textContent = 'Ameen — Blessing sent';
      toast('Ameen. Thank you for your prayers and warm wishes.');
      setTimeout(function () { if (ameenLabel) ameenLabel.textContent = 'Say Ameen'; }, 4200);
    });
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
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function updateUnit(k, v) {
    var el = units[k]; if (!el) return;
    var s = pad(v);
    if (prev[k] !== s) {
      el.textContent = s;
      if (prev[k] !== undefined && !reduceMotion) {
        el.classList.remove('is-tick'); void el.offsetWidth; el.classList.add('is-tick');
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
    updateUnit('days', Math.floor(sec / 86400));
    updateUnit('hours', Math.floor((sec % 86400) / 3600));
    updateUnit('minutes', Math.floor((sec % 3600) / 60));
    updateUnit('seconds', sec % 60);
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
        'DESCRIPTION:' + esc('Walima Reception at 11:00 AM IST, Tuesday, 29 December 2026 (20 Rajab 1448 AH).'),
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
  var shareText = 'You are cordially invited to the Reception of Aqheel Ahamed & Muhsina on Tuesday, 29 December 2026 at 11:00 AM, The Vaz Arena, Vadapuram, Nilambur.';

  function copy(txt, okMsg) {
    if (navigator.clipboard && isSecureContext) {
      navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, function () { fallbackCopy(txt, okMsg); });
    } else fallbackCopy(txt, okMsg);
  }
  function fallbackCopy(txt, okMsg) {
    var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('Copy the link from your address bar.'); }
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
