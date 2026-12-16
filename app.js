/* PULSEFORGE — Luxury Multi-Page Controller
 * 1. Cross-page localStorage theme persistence (Obsidian / Alabaster / Graphite)
 * 2. Universal Architectural Veil page transitions (+ native @view-transition)
 * 3. Scroll-scrubbed letter-spacing & ink illumination manifesto
 * 4. Animated sliding tab indicator + smooth protocol cross-fade
 * 5. Karvonen 5-Zone HR & TRIMP Load Calculator + Tier-synced booking form
 */
(function () {
  'use strict';

  var THEMES = ['obsidian', 'alabaster', 'graphite'];
  var THEME_LABELS = { obsidian: 'Obsidian', alabaster: 'Alabaster', graphite: 'Graphite' };
  var STORAGE_KEY = 'pf_lux_theme';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getTheme() {
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (THEMES.indexOf(s) !== -1) return s;
    } catch (e) {}
    return document.documentElement.getAttribute('data-theme') || 'obsidian';
  }

  function applyTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = 'obsidian';
    document.documentElement.setAttribute('data-theme', name);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, name); } catch (e) {}
    }
    var btns = document.querySelectorAll('[data-set-theme]');
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-set-theme') === name;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    var lbl = document.getElementById('mobThemeLabel');
    if (lbl) lbl.textContent = THEME_LABELS[name];
  }
  applyTheme(getTheme(), false);

  document.addEventListener('click', function (ev) {
    var tBtn = ev.target.closest('[data-set-theme]');
    if (tBtn) {
      applyTheme(tBtn.getAttribute('data-set-theme'), true);
      return;
    }
    if (ev.target.closest('#mobThemeCycle')) {
      var cur = getTheme();
      applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length], true);
    }
  });

  /* Universal Architectural Veil Page Transition (Works on file:// & HTTP) */
  var veil = document.getElementById('pageVeil');
  function revealPage() {
    document.documentElement.classList.remove('pf-anim-enter');
    if (veil) {
      veil.classList.remove('is-entering');
      veil.classList.add('is-leaving');
      setTimeout(function () { veil.classList.remove('is-leaving'); }, 380);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.requestAnimationFrame(revealPage); });
  } else {
    window.requestAnimationFrame(revealPage);
  }
  window.addEventListener('pageshow', revealPage);

  var isStandalone = document.body.getAttribute('data-standalone') === 'true';
  var toast = document.getElementById('standaloneToast');
  var toastTimer = null;

  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href]');
    if (!a || a.target === '_blank' || ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
    var href = a.getAttribute('href');
    if (!href || !/\.html(#|\?|$)/.test(href)) return;

    if (isStandalone) {
      ev.preventDefault();
      if (toast) {
        toast.textContent = 'Standalone Home Preview: unzip package and open index.html to experience the 3-page transition to ' + href + '.';
        toast.classList.add('is-show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 3600);
      }
      return;
    }

    if (reducedMotion || !veil) return;
    ev.preventDefault();
    veil.classList.remove('is-leaving');
    veil.classList.add('is-entering');
    setTimeout(function () {
      window.location.href = href;
    }, 280);
  });

  /* Mobile Staggered Full-Height Overlay Menu */
  var overlay = document.getElementById('mobOverlay');
  var openBtn = document.getElementById('mobMenuOpen');
  var closeBtn = document.getElementById('mobMenuClose');
  function setOverlay(open) {
    if (!overlay) return;
    overlay.classList.toggle('is-open', open);
    overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (openBtn) openBtn.addEventListener('click', function () { setOverlay(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setOverlay(false); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') setOverlay(false); });

  /* Scroll-Scrubbed Letter-Spacing Expansion & Ink Illumination (index.html) */
  var mBand = document.getElementById('manifestoBand');
  var expandWords = document.querySelectorAll('.expand-word');
  var gaugePct = document.getElementById('manifestoPct');
  var gaugeFill = document.getElementById('gaugeBarFill');
  var scrollTick = false;

  function updateManifesto() {
    scrollTick = false;
    if (!mBand || !expandWords.length) return;
    var rect = mBand.getBoundingClientRect();
    var vh = window.innerHeight || 800;
    var prog = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height * 0.65)));
    var pct = Math.round(prog * 100);
    if (gaugePct) gaugePct.textContent = (pct < 10 ? '0' : '') + pct + ' / 100';
    if (gaugeFill) gaugeFill.style.width = pct + '%';

    if (!reducedMotion) {
      var maxSpread = window.innerWidth <= 960 ? 0.08 : 0.16;
      for (var i = 0; i < expandWords.length; i++) {
        var local = Math.min(1, Math.max(0, (prog - i * 0.16) / 0.52));
        var ls = (-0.02 + local * maxSpread).toFixed(4);
        var op = (0.24 + local * 0.76).toFixed(3);
        var ty = ((1 - local) * 14).toFixed(1);
        expandWords[i].style.letterSpacing = ls + 'em';
        expandWords[i].style.opacity = op;
        expandWords[i].style.transform = 'translate3d(0, ' + ty + 'px, 0)';
      }
    }
  }
  window.addEventListener('scroll', function () {
    if (!scrollTick) {
      scrollTick = true;
      window.requestAnimationFrame(updateManifesto);
    }
  }, { passive: true });
  window.addEventListener('resize', updateManifesto, { passive: true });
  updateManifesto();

  /* Page 2: Animated Sliding Pill Tab Switcher + Curated Dossier */
  var PROTOCOLS = {
    hypertrophy: {
      title: 'Structural Hypertrophy 01',
      zone: 'Zone 2–3 (128–152 BPM)',
      rpe: 'RPE 8.0–9.0',
      cadence: '55 Min · 4x / Wk',
      suite: 'Velocity Bay A',
      desc: 'Linear-transducer monitored compound lifts with deliberate eccentric tempo to build architectural strength and joint integrity.',
      split: [
        ['MON', 'Lower Force + Controlled Eccentric'],
        ['TUE', 'Upper Push/Pull + Scapular Precision'],
        ['THU', 'Posterior Chain + Trap Bar Speed'],
        ['SAT', 'Full-Body Mechanical Tension']
      ],
      goal: 'strength'
    },
    power: {
      title: 'Barbell Force & Power',
      zone: 'Zone 2 (120–142 BPM)',
      rpe: 'RPE 8.5 · Peak Watt',
      cadence: '60 Min · 3x / Wk',
      suite: 'Olympic Platforms',
      desc: 'Sub-maximal velocity work and Olympic pull derivatives engineered for explosive rate of force development.',
      split: [
        ['MON', 'Dynamic Squat + Horizontal Plyo'],
        ['WED', 'Clean Pulls + Weighted Pull-Ups'],
        ['FRI', 'Peak Velocity Deadlift + Sled Drive']
      ],
      goal: 'strength'
    },
    metcon: {
      title: 'Threshold MetCon 45',
      zone: 'Zone 4 (162–176 BPM)',
      rpe: 'RPE 8.5–9.5',
      cadence: '45 Min · 3x / Wk',
      suite: '40m Turf & Erg Suite',
      desc: 'Structured lactate-threshold intervals uniting Concept2 rowers, SkiErgs, and weighted sleds on strict 1:1 telemetry.',
      split: [
        ['TUE', '4x6m Threshold Erg + Sled Sprint'],
        ['THU', 'EMOM 32 Aerobic Power Blocks'],
        ['SAT', 'Partner Hybrid Threshold Relay']
      ],
      goal: 'endurance'
    },
    vo2: {
      title: 'VO2 Max Engine Lab',
      zone: 'Zone 4–5 (170–186 BPM)',
      rpe: 'RPE 9.0',
      cadence: '40 Min · 2x / Wk',
      suite: 'Wattbike Studio',
      desc: 'Norwegian 4x4 aerobic power protocols calibrated to elevate maximal oxygen uptake and accelerate recovery.',
      split: [
        ['WED', '4x4m @ 90% Max HR / 3m Flush'],
        ['SUN', 'Zone 2 Base + 6x30s Strides']
      ],
      goal: 'endurance'
    },
    hybrid: {
      title: 'Hybrid Athlete Protocol',
      zone: 'Polarized Z2 / Z4',
      rpe: 'RPE 7.5–8.5',
      cadence: '60 Min · 5x / Wk',
      suite: 'Full Club Access',
      desc: 'Concurrent strength and endurance periodization balancing heavy compound lifts with polarized aerobic conditioning.',
      split: [
        ['MON', 'Heavy Lower + Zone 2 Recovery'],
        ['TUE', 'Threshold Intervals + Core'],
        ['THU', 'Upper Strength + SkiErg Output'],
        ['SAT', '90m Hybrid Endurance Block']
      ],
      goal: 'hybrid'
    },
    recovery: {
      title: 'Thermal & Mobility Reset',
      zone: 'Zone 1 (<120 BPM)',
      rpe: 'RPE 4.0 · Restorative',
      cadence: '45 Min · Daily',
      suite: 'Cedar Sauna & Plunge',
      desc: 'End-range joint CARs followed by 165°F cedar sauna and 48°F cold plunge contrast cycles to restore HRV.',
      split: [
        ['PHASE I', '15m Thoracic & Hip Mobility'],
        ['PHASE II', '18m Infrared Cedar Sauna'],
        ['PHASE III', '3m Cold Plunge + Breathwork']
      ],
      goal: 'hybrid'
    }
  };

  var tabSlider = document.getElementById('tabSlider');
  var luxTabs = document.querySelectorAll('.lux-tab');
  var protoList = document.getElementById('protocolList');
  var protoItems = document.querySelectorAll('.protocol-item');
  var tabStatus = document.getElementById('tabStatus');
  var dossierCard = document.getElementById('dossierCard');

  function positionSlider(activeBtn) {
    if (!tabSlider || !activeBtn || window.innerWidth <= 960) return;
    tabSlider.style.width = activeBtn.offsetWidth + 'px';
    tabSlider.style.transform = 'translate3d(' + (activeBtn.offsetLeft - 4) + 'px, 0, 0)';
  }

  function renderDossier(key, animate) {
    var d = PROTOCOLS[key];
    if (!d) return;
    for (var i = 0; i < protoItems.length; i++) {
      var sel = protoItems[i].getAttribute('data-protocol') === key;
      protoItems[i].classList.toggle('is-selected', sel);
      protoItems[i].setAttribute('aria-pressed', sel ? 'true' : 'false');
    }
    function applyData() {
      var set = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
      set('dosTitle', d.title);
      set('dosDesc', d.desc);
      set('dosZone', d.zone);
      set('dosRpe', d.rpe);
      set('dosCadence', d.cadence);
      set('dosSuite', d.suite);
      var cta = document.getElementById('dosCta');
      if (cta) cta.setAttribute('href', 'join.html?goal=' + d.goal);
      var ul = document.getElementById('dosSplit');
      if (ul) {
        ul.innerHTML = '';
        for (var j = 0; j < d.split.length; j++) {
          var li = document.createElement('li');
          var st = document.createElement('strong');
          st.textContent = d.split[j][0];
          var sp = document.createElement('span');
          sp.textContent = d.split[j][1];
          li.appendChild(st);
          li.appendChild(sp);
          ul.appendChild(li);
        }
      }
      if (dossierCard) dossierCard.classList.remove('is-updating');
    }
    if (animate && dossierCard && !reducedMotion) {
      dossierCard.classList.add('is-updating');
      setTimeout(applyData, 140);
    } else {
      applyData();
    }
  }

  if (luxTabs.length && protoItems.length) {
    var activeTab = document.querySelector('.lux-tab.is-active') || luxTabs[0];
    positionSlider(activeTab);
    window.addEventListener('resize', function () {
      var cur = document.querySelector('.lux-tab.is-active');
      if (cur) positionSlider(cur);
    }, { passive: true });

    for (var t = 0; t < luxTabs.length; t++) {
      luxTabs[t].addEventListener('click', function () {
        var btn = this;
        var cat = btn.getAttribute('data-filter');
        for (var k = 0; k < luxTabs.length; k++) {
          var on = luxTabs[k] === btn;
          luxTabs[k].classList.toggle('is-active', on);
          luxTabs[k].setAttribute('aria-selected', on ? 'true' : 'false');
        }
        positionSlider(btn);

        function applyFilter() {
          var shown = 0;
          var firstVis = null;
          for (var c = 0; c < protoItems.length; c++) {
            var match = cat === 'all' || protoItems[c].getAttribute('data-cat') === cat;
            protoItems[c].classList.toggle('is-hidden', !match);
            if (match) {
              shown++;
              if (!firstVis) firstVis = protoItems[c].getAttribute('data-protocol');
            }
          }
          if (tabStatus) tabStatus.textContent = shown + ' of ' + protoItems.length + ' protocols';
          if (firstVis) renderDossier(firstVis, false);
          if (protoList) protoList.classList.remove('is-swapping');
        }

        if (protoList && !reducedMotion) {
          protoList.classList.add('is-swapping');
          setTimeout(applyFilter, 160);
        } else {
          applyFilter();
        }
      });
    }
    for (var p = 0; p < protoItems.length; p++) {
      protoItems[p].addEventListener('click', function () {
        renderDossier(this.getAttribute('data-protocol'), true);
      });
    }
    renderDossier('hypertrophy', false);
  }

  /* Page 3: Karvonen 5-Zone HR & TRIMP Load Calculator + Tier-Synced Form */
  var ageRange = document.getElementById('ageRange');
  var rhrRange = document.getElementById('rhrRange');
  var sessRange = document.getElementById('sessRange');
  var focusBtns = document.querySelectorAll('.focus-btn');
  var activeFocus = 'hybrid';

  if (window.location.search) {
    var m = window.location.search.match(/[?&]goal=(strength|endurance|hybrid)/);
    if (m) activeFocus = m[1];
  }

  function updateCalc() {
    if (!ageRange || !rhrRange || !sessRange) return;
    var age = parseInt(ageRange.value, 10) || 30;
    var rhr = parseInt(rhrRange.value, 10) || 54;
    var sess = parseInt(sessRange.value, 10) || 4;

    var maxHr = 220 - age;
    var hrr = Math.max(40, maxHr - rhr);
    var set = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };

    set('ageVal', age + ' yrs');
    set('rhrVal', rhr + ' bpm');
    set('sessVal', sess + ' days / wk');
    set('outMaxHr', maxHr + ' bpm');
    set('outHrr', hrr + ' bpm');

    var factor = activeFocus === 'endurance' ? 1.18 : (activeFocus === 'strength' ? 0.92 : 1.08);
    set('outTrimp', Math.round(sess * 52 * factor * (hrr / 130)) + ' pts');

    var zones = [
      { id: 'z1', lo: 0.50, hi: 0.60, w: 34 },
      { id: 'z2', lo: 0.60, hi: 0.70, w: 52 },
      { id: 'z3', lo: 0.70, hi: 0.80, w: 70 },
      { id: 'z4', lo: 0.80, hi: 0.90, w: 86 },
      { id: 'z5', lo: 0.90, hi: 1.00, w: 100 }
    ];
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i];
      set(z.id + 'Bpm', Math.round(rhr + hrr * z.lo) + '–' + Math.round(rhr + hrr * z.hi) + ' bpm');
      var bar = document.getElementById(z.id + 'Bar');
      if (bar) bar.style.width = z.w + '%';
    }

    var rec = document.getElementById('recTrackText');
    if (rec) {
      if (activeFocus === 'strength') {
        rec.textContent = 'Recommended: Structural Hypertrophy 01 + Barbell Force (Target Z2–Z3)';
      } else if (activeFocus === 'endurance') {
        rec.textContent = 'Recommended: Threshold MetCon 45 + VO2 Max Engine Lab (Target Z4–Z5)';
      } else {
        rec.textContent = 'Recommended: Hybrid Athlete Protocol + Thermal Reset (Polarized Z2/Z4)';
      }
    }
  }

  if (ageRange && rhrRange && sessRange) {
    ageRange.addEventListener('input', updateCalc);
    rhrRange.addEventListener('input', updateCalc);
    sessRange.addEventListener('input', updateCalc);
    for (var g = 0; g < focusBtns.length; g++) {
      focusBtns[g].classList.toggle('is-active', focusBtns[g].getAttribute('data-goal') === activeFocus);
      focusBtns[g].addEventListener('click', function () {
        activeFocus = this.getAttribute('data-goal');
        for (var j = 0; j < focusBtns.length; j++) {
          focusBtns[j].classList.toggle('is-active', focusBtns[j] === this);
        }
        updateCalc();
      });
    }
    updateCalc();
  }

  var tierOpts = document.querySelectorAll('.tier-opt');
  var tierInput = document.getElementById('selectedTierInput');
  if (tierOpts.length) {
    for (var tb = 0; tb < tierOpts.length; tb++) {
      tierOpts[tb].addEventListener('click', function () {
        for (var j = 0; j < tierOpts.length; j++) {
          var on = tierOpts[j] === this;
          tierOpts[j].classList.toggle('is-active', on);
          tierOpts[j].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (tierInput) tierInput.value = this.getAttribute('data-tier-label');
      });
    }
  }

  var joinForm = document.getElementById('joinForm');
  var joinReply = document.getElementById('joinReply');
  if (joinForm && joinReply) {
    joinForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('memberName').value || '').trim();
      var email = (document.getElementById('memberEmail').value || '').trim();
      var tier = tierInput ? tierInput.value : 'Atelier Pro ($290/mo)';
      if (!name || email.indexOf('@') === -1) {
        joinReply.textContent = 'Please provide your name and a valid email address to reserve your private assessment.';
        return;
      }
      joinReply.textContent = 'Private assessment confirmed for ' + name + ' — ' + tier + ' (demo confirmation; no charge).';
    });
  }
})();
