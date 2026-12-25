/* =====================================================================
   Aqheel Ahamed & Muhsina | Royal Walima Reception Invitation
   - Suspended Fanous Lantern & Pleated Velvet Silk Curtain Reveal
   - Floating Zari Gold Dust & Deep Maroon Silk Petals Canvas
   - Smooth Audio Fade + Auto-Pause on Tab Hide/Minimize
   - 3D Tilt, Scroll Filament, Chapter Rail, Live Countdown, ICS & Share
   ===================================================================== */
(function () {
  'use strict';

  var body = document.body;
  var page = document.getElementById('page');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPointerFine = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Smooth Audio Fade ---------- */
  var music = document.getElementById('bgMusic');
  var musicToggle = document.getElementById('musicToggle');
  var musicLabel = document.getElementById('musicToggleLabel');
  var fadeRaf = null;
  var TARGET_VOL = 0.65;

  function syncMusicUi() {
    if (!music || !musicToggle || !musicLabel) return;
    var playing = !music.paused && !music.ended;
    musicToggle.setAttribute('aria-pressed', playing ? 'true' : 'false');
    musicToggle.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    musicLabel.textContent = playing ? 'Music on' : 'Music off';
  }

  function fadeVolumeTo(target, duration, onDone) {
    if (!music) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    var startVol = music.volume;
    var start = performance.now();
    function step(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      music.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (t < 1) fadeRaf = requestAnimationFrame(step);
      else if (onDone) onDone();
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function playMusic() {
    if (!music) return;
    music.volume = 0.02;
    var attempt = music.play();
    if (attempt && typeof attempt.then === 'function') {
      attempt.then(function () {
        syncMusicUi();
        fadeVolumeTo(TARGET_VOL, 1600);
      }, syncMusicUi);
    } else {
      syncMusicUi();
      fadeVolumeTo(TARGET_VOL, 1600);
    }
  }

  function pauseMusic() {
    if (!music) return;
    fadeVolumeTo(0, 420, function () {
      music.pause();
      syncMusicUi();
    });
  }

  if (music) {
    var wasPlayingBeforeHide = false;
    var userPausedMusic = false;
    music.addEventListener('play', syncMusicUi);
    music.addEventListener('pause', syncMusicUi);
    music.addEventListener('ended', syncMusicUi);
    syncMusicUi();

    if (musicToggle) {
      musicToggle.addEventListener('click', function () {
        if (music.paused) {
          userPausedMusic = false;
          playMusic();
        } else {
          userPausedMusic = true;
          wasPlayingBeforeHide = false;
          pauseMusic();
        }
      });
    }

    function pauseForBackground() {
      if (!music.paused && !music.ended) {
        wasPlayingBeforeHide = true;
        if (fadeRaf) cancelAnimationFrame(fadeRaf);
        music.pause();
        syncMusicUi();
      }
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) pauseForBackground();
      else if (wasPlayingBeforeHide && !userPausedMusic) {
        wasPlayingBeforeHide = false;
        playMusic();
      }
    });
    window.addEventListener('pagehide', pauseForBackground);
  }

  /* ---------- Toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  /* ---------- Antique-Gold Zari Sparks & Wine-Maroon Silk Petals Canvas ---------- */
  var canvas = document.getElementById('sparkCanvas');
  var ctx = canvas && !reduceMotion ? canvas.getContext('2d') : null;
  var vw = window.innerWidth;
  var vh = window.innerHeight;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var particles = [];
  var burstParticles = [];
  var scrollWind = 0;

  var PETALS = [
    { fill: '#7E0F24', hi: '#C42B47' },
    { fill: '#5C0818', hi: '#9E1832' },
    { fill: '#FBF2DF', hi: '#FFFFFF' },
    { fill: '#E8BD62', hi: '#FFF2C6' }
  ];

  function resizeCanvas() {
    if (!ctx) return;
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeAmbient(randomY) {
    if (Math.random() < 0.56) {
      return {
        kind: 'spark',
        x: Math.random() * vw,
        y: randomY ? Math.random() * vh : -14,
        r: 1.1 + Math.random() * 2.2,
        vy: 0.18 + Math.random() * 0.36,
        vx: (Math.random() - 0.5) * 0.2,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.52
      };
    }
    var pal = PETALS[Math.floor(Math.random() * PETALS.length)];
    return {
      kind: 'petal',
      x: Math.random() * vw,
      y: randomY ? Math.random() * vh : -24,
      size: 5.5 + Math.random() * 8,
      vy: 0.42 + Math.random() * 0.72,
      swayAmp: 0.5 + Math.random() * 0.95,
      swayFreq: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      tilt: Math.random() * Math.PI * 2,
      vtilt: 0.018 + Math.random() * 0.025,
      color: pal.fill,
      hi: pal.hi,
      alpha: 0.5 + Math.random() * 0.34
    };
  }

  function spawnSparkBurst(cx, cy, count) {
    if (!ctx) return;
    canvas.classList.add('is-bursting');
    window.setTimeout(function () { canvas.classList.remove('is-bursting'); }, 2200);
    var total = count || 52;
    for (var i = 0; i < total; i++) {
      var angle = (Math.PI * 2 * i) / total + (Math.random() - 0.5) * 0.25;
      var speed = 2.4 + Math.random() * 6.8;
      var isSpark = i % 2 === 0;
      var pal = PETALS[i % PETALS.length];
      burstParticles.push({
        kind: isSpark ? 'spark' : 'petal',
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        r: 1.8 + Math.random() * 3.1,
        size: 7 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI,
        vtilt: 0.08 + Math.random() * 0.07,
        color: isSpark ? '#F4D588' : pal.fill,
        hi: isSpark ? '#FFFDF2' : pal.hi,
        life: 1,
        decay: 0.008 + Math.random() * 0.007
      });
    }
  }

  function drawPetal(p) {
    var s = p.size;
    var scaleY = 0.36 + Math.abs(Math.cos(p.tilt)) * 0.64;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, scaleY);
    ctx.globalAlpha = p.alpha !== undefined ? p.alpha : p.life;
    var g = ctx.createRadialGradient(-s * 0.2, -s * 0.2, 0.5, 0, 0, s);
    g.addColorStop(0, p.hi);
    g.addColorStop(1, p.color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.65, s * 0.9, s * 0.55, 0, s * 0.95);
    ctx.bezierCurveTo(-s * 0.9, s * 0.55, -s * 0.85, -s * 0.65, 0, -s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  var frame = 0;
  function renderLoop() {
    if (!ctx) return;
    frame += 1;
    scrollWind *= 0.92;
    ctx.clearRect(0, 0, vw, vh);

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (p.kind === 'spark') {
        p.x += p.vx + Math.sin(frame * 0.015 + p.phase) * 0.22 + scrollWind * 0.28;
        p.y += p.vy + Math.abs(scrollWind) * 0.06;
        if (p.y > vh + 18) { p.y = -14; p.x = Math.random() * vw; }
        if (p.x < -18) p.x = vw + 14;
        if (p.x > vw + 18) p.x = -14;
        ctx.save();
        ctx.globalAlpha = p.alpha * (0.45 + Math.sin(frame * 0.05 + p.phase) * 0.55);
        ctx.fillStyle = '#F1CA73';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        p.x += Math.sin(frame * p.swayFreq + p.phase) * p.swayAmp + scrollWind * 0.45;
        p.y += p.vy + Math.abs(scrollWind) * 0.08;
        p.rot += p.vrot + scrollWind * 0.007;
        p.tilt += p.vtilt;
        if (p.y > vh + 26) particles[i] = makeAmbient(false);
        else if (p.x < -26) p.x = vw + 20;
        else if (p.x > vw + 26) p.x = -20;
        drawPetal(p);
      }
    }

    for (var j = burstParticles.length - 1; j >= 0; j--) {
      var b = burstParticles[j];
      b.vx *= 0.968;
      b.vy = b.vy * 0.968 + 0.085;
      b.x += b.vx;
      b.y += b.vy;
      b.rot += b.vrot;
      b.tilt += b.vtilt;
      b.life -= b.decay;
      if (b.life <= 0) { burstParticles.splice(j, 1); continue; }
      if (b.kind === 'spark') {
        ctx.save();
        ctx.globalAlpha = b.life;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * b.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        drawPetal(b);
      }
    }
    requestAnimationFrame(renderLoop);
  }

  if (ctx) {
    resizeCanvas();
    var pCount = vw < 640 ? 26 : 42;
    for (var k = 0; k < pCount; k++) particles.push(makeAmbient(true));
    window.addEventListener('resize', resizeCanvas);
    requestAnimationFrame(renderLoop);
  }

  /* ---------- Velvet Curtain & Hanging Lantern Reveal ---------- */
  var curtainStage = document.getElementById('curtainStage');
  var openBtn = document.getElementById('openReception');
  var skipBtn = document.getElementById('skipReception');
  var replayBtn = document.getElementById('replayCurtains');
  var timers = [];
  var isOpening = false;

  function clearTimers() {
    while (timers.length) window.clearTimeout(timers.pop());
  }

  function unlockPage() {
    body.classList.remove('is-locked');
    if (page) page.removeAttribute('inert');
    if (curtainStage) curtainStage.setAttribute('aria-hidden', 'true');
    window.setTimeout(revealVisibleNow, 80);
  }

  function finishInstant(withMusic) {
    clearTimers();
    isOpening = false;
    if (curtainStage) {
      curtainStage.classList.add('is-done');
      curtainStage.hidden = true;
    }
    unlockPage();
    if (withMusic) playMusic();
  }

  function runCurtainReveal(withMusic) {
    if (!curtainStage || isOpening) return;
    isOpening = true;
    clearTimers();

    if (openBtn) {
      var r = openBtn.getBoundingClientRect();
      spawnSparkBurst(r.left + r.width / 2, r.top + r.height / 2, 56);
    }
    curtainStage.classList.add('is-spark');
    if (withMusic) playMusic();

    timers.push(window.setTimeout(function () {
      curtainStage.classList.add('is-opening');
      unlockPage();
    }, 220));

    timers.push(window.setTimeout(function () {
      curtainStage.classList.add('is-done');
    }, 1550));

    timers.push(window.setTimeout(function () {
      curtainStage.hidden = true;
      isOpening = false;
    }, 2250));
  }

  function replayCurtains() {
    if (!curtainStage) return;
    clearTimers();
    isOpening = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    curtainStage.classList.remove('is-spark', 'is-opening', 'is-done');
    curtainStage.hidden = false;
    curtainStage.removeAttribute('aria-hidden');
    body.classList.add('is-locked');
    if (page) page.setAttribute('inert', '');
    if (openBtn) window.setTimeout(function () { openBtn.focus({ preventScroll: true }); }, 160);
  }

  if (reduceMotion || window.location.hash) {
    finishInstant(false);
  } else if (curtainStage) {
    if (page) page.setAttribute('inert', '');
    if (openBtn) openBtn.addEventListener('click', function () { runCurtainReveal(true); });
    if (skipBtn) skipBtn.addEventListener('click', function () { finishInstant(true); });
    curtainStage.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') finishInstant(false);
    });
  }
  if (replayBtn) replayBtn.addEventListener('click', replayCurtains);

  /* ---------- Scroll Reveal Choreography ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  var revealObs = null;

  function revealVisibleNow() {
    var h = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.96 && r.bottom > 0) {
        el.classList.add('is-in');
        if (revealObs) revealObs.unobserve(el);
      }
    });
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.03, rootMargin: '0px 0px -1% 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
    window.addEventListener('hashchange', function () { window.setTimeout(revealVisibleNow, 120); });
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (link) {
      link.addEventListener('click', function () { window.setTimeout(revealVisibleNow, 260); });
    });
  }

  /* ---------- rAF Scroll Progress Filament, Parallax & Chapter Rail ---------- */
  var filamentFill = document.getElementById('scrollFilamentFill');
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll('.chapter-rail a'));
  var chapterIds = railLinks.map(function (a) { return document.getElementById(a.getAttribute('data-chapter')); });
  var lastScrollY = window.scrollY || 0;
  var scrollRaf = null;

  function updateScroll() {
    scrollRaf = null;
    var y = window.scrollY || window.pageYOffset || 0;
    scrollWind = Math.max(-7, Math.min(7, scrollWind + (y - lastScrollY) * 0.08));
    lastScrollY = y;

    if (filamentFill) {
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      filamentFill.style.transform = 'scaleX(' + Math.max(0, Math.min(1, y / maxScroll)).toFixed(4) + ')';
    }

    if (railLinks.length) {
      var midLine = window.innerHeight * 0.42;
      var activeIdx = 0;
      for (var c = 0; c < chapterIds.length; c++) {
        var sec = chapterIds[c];
        if (sec && sec.getBoundingClientRect().top <= midLine) activeIdx = c;
      }
      for (var d = 0; d < railLinks.length; d++) {
        railLinks[d].classList.toggle('is-active', d === activeIdx);
      }
    }

    if (!reduceMotion && parallaxEls.length) {
      var mid = window.innerHeight * 0.5;
      var damp = window.innerWidth < 768 ? 0.4 : 1;
      for (var i = 0; i < parallaxEls.length; i++) {
        var el = parallaxEls[i];
        var speed = (parseFloat(el.getAttribute('data-parallax')) || 0) * damp;
        var rect = el.getBoundingClientRect();
        var shift = Math.max(-42, Math.min(42, (rect.top + rect.height * 0.5 - mid) * speed));
        el.style.setProperty('--py', shift.toFixed(1) + 'px');
      }
    }
  }

  window.addEventListener('scroll', function () {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();

  /* ---------- Pointer 3D Tilt & Specular Sheen ---------- */
  if (isPointerFine && !reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (card) {
      var isGroom = card.classList.contains('mihrab-card--groom');
      var baseRot = isGroom ? -1.8 : 1.8;
      var baseX = isGroom ? 10 : -10;
      var baseY = isGroom ? -12 : 12;
      card.addEventListener('pointermove', function (e) {
        if (!card.classList.contains('is-in') || window.innerWidth <= 860) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          'perspective(1000px) translateX(' + baseX + 'px) translateY(' + (baseY - 6) + 'px) rotate(' + (baseRot * 0.4) + 'deg) rotateY(' +
          (px * 8).toFixed(2) + 'deg) rotateX(' + (-py * 7).toFixed(2) + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-sheen]'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left).toFixed(1) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top).toFixed(1) + 'px');
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt-3d]'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          'perspective(1100px) rotateY(' + (px * 22).toFixed(2) + 'deg) rotateX(' + (-py * 20).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Interactive "Say Ameen" Golden Spark Burst ---------- */
  var ameenBtn = document.getElementById('sayAmeenBtn');
  if (ameenBtn) {
    ameenBtn.addEventListener('click', function () {
      var r = ameenBtn.getBoundingClientRect();
      spawnSparkBurst(r.left + r.width / 2, r.top + r.height / 2, 42);
      ameenBtn.textContent = 'Ameen';
      toast('Ameen. Thank you for your heartfelt prayers.');
      window.setTimeout(function () { ameenBtn.textContent = 'Say Ameen'; }, 4200);
    });
  }

  /* ---------- Live Countdown to Reception (29 Dec 2026, 11:00 AM IST) ---------- */
  var RECEPTION_UTC = Date.UTC(2026, 11, 29, 5, 30, 0); // 11:00 AM IST = 05:30 UTC
  var units = {
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]')
  };
  var grid = document.getElementById('countdown-grid');
  var doneEl = document.getElementById('countdown-done');
  var prev = {};

  function pad(n) { var s = String(n); return s.length < 2 ? '0' + s : s; }

  function setUnit(key, val) {
    var el = units[key];
    if (!el) return;
    var f = pad(val);
    if (prev[key] !== f) {
      el.textContent = f;
      if (prev[key] !== undefined && !reduceMotion) {
        el.classList.remove('is-tick');
        void el.offsetWidth;
        el.classList.add('is-tick');
      }
      prev[key] = f;
    }
  }

  function tick() {
    if (!units.days) return;
    var diff = RECEPTION_UTC - Date.now();
    if (diff <= 0) {
      if (grid) grid.hidden = true;
      if (doneEl) doneEl.hidden = false;
      return;
    }
    var t = Math.floor(diff / 1000);
    setUnit('days', Math.floor(t / 86400));
    setUnit('hours', Math.floor((t % 86400) / 3600));
    setUnit('minutes', Math.floor((t % 3600) / 60));
    setUnit('seconds', t % 60);
  }
  tick();
  window.setInterval(tick, 1000);

  /* ---------- Calendar Download (.ics) ---------- */
  function icsEsc(str) {
    return String(str).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\r?\n/g, '\\n');
  }

  function buildIcs() {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    var desc =
      'Wedding Reception at 11:00 AM IST, Tuesday, 29 December 2026 (20 Rajab 1448 AH).\n' +
      'Aqheel Ahamed, son of Mr. Abdul Rahim & Mrs. Zeenath, Thalappil House, Nilambur R.S, Malappuram, ' +
      '& Muhsina, daughter of Mr. Sidheek & Mrs. Safiya, Koppath House, Thrithala, Palakkad.\n' +
      'Sharing Happiness: Sherin & Shaefiq, Shameem & Ansar.';
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0',
      'PRODID:-//Aqheel Ahamed and Muhsina//Reception Invitation//EN',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:reception-aqheel-muhsina-20261229@invitation',
      'DTSTAMP:' + stamp,
      'DTSTART:20261229T053000Z', 'DTEND:20261229T090000Z',
      'SUMMARY:' + icsEsc('Reception of Aqheel Ahamed & Muhsina'),
      'LOCATION:' + icsEsc('The Vaz Arena, Vadapuram, Nilambur, Kerala'),
      'DESCRIPTION:' + icsEsc(desc),
      'BEGIN:VALARM', 'ACTION:DISPLAY',
      'DESCRIPTION:' + icsEsc('Reception of Aqheel Ahamed & Muhsina today'),
      'TRIGGER:-P1D', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    return new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-ics]'), function (btn) {
    btn.addEventListener('click', function () {
      var url = URL.createObjectURL(buildIcs());
      var a = document.createElement('a');
      a.href = url;
      a.download = 'reception-aqheel-muhsina-29-dec-2026.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast('Calendar invite downloaded. Open it to add the Reception.');
    });
  });

  /* ---------- Copy & Share Actions ---------- */
  var shareUrl = window.location.href.split('#')[0];
  var shareText = 'You are cordially invited to the Reception of Aqheel Ahamed & Muhsina on Tuesday, 29 December 2026 at 11:00 AM, The Vaz Arena, Vadapuram, Nilambur.';

  function copyText(text, msg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      toast(ok ? msg : 'Please copy the link from your address bar.');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, fallback);
    } else fallback();
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy-venue]'), function (btn) {
    btn.addEventListener('click', function () {
      copyText('The Vaz Arena, Vadapuram, Nilambur: https://www.google.com/maps/search/?api=1&query=The%20Vaz%20Arena%2C%20Vadapuram%2C%20Nilambur', 'Venue address & map link copied.');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-share]'), function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.share) {
        navigator.share({ title: 'Reception Invitation · Aqheel Ahamed & Muhsina', text: shareText, url: shareUrl })
          .catch(function (err) {
            if (err && err.name === 'AbortError') return;
            copyText(shareText + ' ' + shareUrl, 'Invitation link copied.');
          });
      } else copyText(shareText + ' ' + shareUrl, 'Invitation link copied.');
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-share-wa]'), function (btn) {
    btn.addEventListener('click', function () {
      window.open('https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl), '_blank', 'noopener');
    });
  });
})();
