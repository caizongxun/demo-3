/* PULSEFORGE — Shared Multi-Page Controller
 * Handles cross-page localStorage theme sync, bottom-sheet mobile nav,
 * scroll-linked parallax kinetic typography, program discipline tabs,
 * and Karvonen heart-rate zone + TRIMP training load calculation.
 */
(function () {
  'use strict';

  var THEMES = ['carbon', 'chalk', 'titanium'];
  var THEME_LABELS = { carbon: 'Carbon', chalk: 'Chalk', titanium: 'Titanium' };
  var STORAGE_KEY = 'pf_theme';

  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (THEMES.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    return document.documentElement.getAttribute('data-theme') || 'carbon';
  }

  function applyTheme(name, persist) {
    if (THEMES.indexOf(name) === -1) name = 'carbon';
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
    var mobLbl = document.getElementById('mobThemeLabel');
    if (mobLbl) mobLbl.textContent = THEME_LABELS[name];
  }

  applyTheme(getSavedTheme(), false);

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-set-theme]');
    if (btn) {
      applyTheme(btn.getAttribute('data-set-theme'), true);
      return;
    }
    if (ev.target.closest('#mobThemeCycle')) {
      var cur = getSavedTheme();
      var next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      applyTheme(next, true);
    }
  });

  /* Mobile Bottom-Sheet Drawer */
  var sheet = document.getElementById('bottomSheet');
  var backdrop = document.getElementById('sheetBackdrop');
  var openBtn = document.getElementById('mobMenuOpen');
  var closeBtn = document.getElementById('mobMenuClose');

  function setSheet(open) {
    if (!sheet || !backdrop) return;
    sheet.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (openBtn) openBtn.addEventListener('click', function () { setSheet(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setSheet(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setSheet(false); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') setSheet(false);
  });

  /* Scroll Progress Bar + Opposing-Plane Parallax Kinetic Typography (index.html) */
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var railFill = document.getElementById('scrollRailFill');
  var kineticStage = document.getElementById('kineticStage');
  var kineticLines = document.querySelectorAll('.kinetic-line');
  var kineticPct = document.getElementById('kineticPct');
  var ticking = false;

  function updateScroll() {
    ticking = false;
    var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var pagePct = Math.min(100, Math.max(0, (window.scrollY / docH) * 100));
    if (railFill) railFill.style.width = pagePct.toFixed(1) + '%';

    if (kineticStage && kineticLines.length) {
      var rect = kineticStage.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var raw = (vh - rect.top) / (vh + rect.height);
      var prog = Math.min(1, Math.max(0, raw));
      var pctInt = Math.round(prog * 100);
      if (kineticPct) {
        kineticPct.textContent = 'SCROLL TELEMETRY · ' + (pctInt < 10 ? '0' : '') + pctInt + '%';
      }
      if (!reducedMotion) {
        var amp = window.innerWidth <= 960 ? 22 : 76;
        var centered = (prog - 0.5) * 2; // -1 to +1
        for (var i = 0; i < kineticLines.length; i++) {
          var dir = i % 2 === 0 ? 1 : -1;
          var shift = (centered * amp * dir).toFixed(1);
          var scale = (0.96 + prog * 0.07).toFixed(3);
          kineticLines[i].style.transform = 'translate3d(' + shift + 'px, 0, 0) scale(' + scale + ')';
        }
      }
    }
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* Page 2: Programs In-Page Discipline Filter Tabs + Live Block Inspector */
  var PROGRAMS_DATA = {
    hypertrophy: {
      title: 'Structural Hypertrophy 01',
      zone: 'Zone 2–3 (128–152 BPM)',
      rpe: 'RPE 8.0–9.0',
      duration: '55 Min · 4x / Wk',
      arena: 'Rack Bay A · Force Plates',
      summary: 'Velocity-tracked compound lifts paired with controlled eccentric tempo blocks to build lean force output without joint overload.',
      split: [
        ['Mon', 'Lower Strength + Eccentric Quad'],
        ['Tue', 'Upper Push/Pull + Scapular Control'],
        ['Thu', 'Posterior Chain + Trap Bar Velocity'],
        ['Sat', 'Full-Body Mechanical Tension']
      ],
      goalParam: 'strength'
    },
    power: {
      title: 'Barbell Force & Power',
      zone: 'Zone 2 (120–142 BPM)',
      rpe: 'RPE 8.5 · Peak Wattage',
      duration: '60 Min · 3x / Wk',
      arena: 'Olympic Lifting Platforms',
      summary: 'Sub-maximal speed work and Olympic pull derivatives measured via linear position transducers for explosive rate of force development.',
      split: [
        ['Mon', 'Dynamic Effort Squat + Broad Jumps'],
        ['Wed', 'Clean Pulls + Weighted Chin-Ups'],
        ['Fri', 'Max Velocity Deadlift + Sled Drive']
      ],
      goalParam: 'strength'
    },
    metcon: {
      title: 'Threshold MetCon 45',
      zone: 'Zone 4 (162–176 BPM)',
      rpe: 'RPE 8.5–9.5',
      duration: '45 Min · 3x / Wk',
      arena: 'Turf Lane + Concept2 Rowers',
      summary: 'Structured lactate-threshold intervals alternating SkiErg, Assault Bike, and loaded sled pushes with strict 1:1 work-to-rest telemetry.',
      split: [
        ['Tue', '4x6m Threshold Erg + Sled Sprint'],
        ['Thu', 'EMOM 32 Aerobic Power Intervals'],
        ['Sat', 'Team Hybrid Relay Conditioning']
      ],
      goalParam: 'endurance'
    },
    vo2: {
      title: 'VO2 Max Engine Lab',
      zone: 'Zone 4–5 (170–186 BPM)',
      rpe: 'RPE 9.0',
      duration: '40 Min · 2x / Wk',
      arena: 'Curve Treadmills + Wattbikes',
      summary: 'Norwegian 4x4 aerobic capacity blocks designed to raise maximal oxygen uptake and accelerate heart-rate recovery between bouts.',
      split: [
        ['Wed', '4x4m @ 90% Max HR / 3m Active Rest'],
        ['Sun', 'Zone 2 Base Flush + 6x30s Strides']
      ],
      goalParam: 'endurance'
    },
    hybrid: {
      title: 'Hybrid Athlete Protocol',
      zone: 'Zone 2–4 Polarized',
      rpe: 'RPE 7.5–8.5',
      duration: '60 Min · 5x / Wk',
      arena: 'Full Lab Access',
      summary: 'Concurrent strength and endurance periodization balancing heavy compound lifts with polarized aerobic conditioning.',
      split: [
        ['Mon', 'Heavy Lower + Zone 2 Flush'],
        ['Tue', 'Threshold Run + Core Stability'],
        ['Thu', 'Upper Strength + SkiErg Power'],
        ['Sat', '90m Hybrid Simulation Block']
      ],
      goalParam: 'hybrid'
    },
    recovery: {
      title: 'Contrast & Mobility Reset',
      zone: 'Zone 1 (<120 BPM)',
      rpe: 'RPE 4.0 · Parasympathetic',
      duration: '45 Min · Daily',
      arena: 'Thermal Suite + Mobility Floor',
      summary: 'Loaded end-range joint mobility followed by guided sauna and 48°F cold-plunge contrast protocols to drop cortisol and restore HRV.',
      split: [
        ['Phase 1', '15m Thoracic & Hip CARs Mobility'],
        ['Phase 2', '18m Infrared Sauna (165°F)'],
        ['Phase 3', '3m Cold Plunge + Nasal Breathwork']
      ],
      goalParam: 'hybrid'
    }
  };

  var filterTabs = document.querySelectorAll('.filter-tab');
  var progCards = document.querySelectorAll('.prog-card');
  var tabCount = document.getElementById('tabCount');

  function selectProgram(key) {
    var d = PROGRAMS_DATA[key];
    if (!d) return;
    for (var i = 0; i < progCards.length; i++) {
      var active = progCards[i].getAttribute('data-program') === key;
      progCards[i].classList.toggle('is-selected', active);
      progCards[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    var elTitle = document.getElementById('inspTitle');
    var elDesc = document.getElementById('inspDesc');
    var elZone = document.getElementById('inspZone');
    var elRpe = document.getElementById('inspRpe');
    var elDur = document.getElementById('inspDur');
    var elArena = document.getElementById('inspArena');
    var elSplit = document.getElementById('inspSplit');
    var elCta = document.getElementById('inspJoinCta');

    if (elTitle) elTitle.textContent = d.title;
    if (elDesc) elDesc.textContent = d.summary;
    if (elZone) elZone.textContent = d.zone;
    if (elRpe) elRpe.textContent = d.rpe;
    if (elDur) elDur.textContent = d.duration;
    if (elArena) elArena.textContent = d.arena;
    if (elCta) elCta.setAttribute('href', 'join.html?goal=' + d.goalParam);
    if (elSplit) {
      elSplit.innerHTML = '';
      for (var j = 0; j < d.split.length; j++) {
        var li = document.createElement('li');
        var st = document.createElement('strong');
        st.textContent = d.split[j][0];
        var sp = document.createElement('span');
        sp.textContent = d.split[j][1];
        li.appendChild(st);
        li.appendChild(sp);
        elSplit.appendChild(li);
      }
    }
  }

  if (filterTabs.length && progCards.length) {
    for (var t = 0; t < filterTabs.length; t++) {
      filterTabs[t].addEventListener('click', function () {
        var cat = this.getAttribute('data-filter');
        for (var k = 0; k < filterTabs.length; k++) {
          var isAct = filterTabs[k] === this;
          filterTabs[k].classList.toggle('is-active', isAct);
          filterTabs[k].setAttribute('aria-selected', isAct ? 'true' : 'false');
        }
        var shown = 0;
        var firstVisible = null;
        for (var c = 0; c < progCards.length; c++) {
          var match = cat === 'all' || progCards[c].getAttribute('data-cat') === cat;
          progCards[c].classList.toggle('is-hidden', !match);
          if (match) {
            shown++;
            if (!firstVisible) firstVisible = progCards[c].getAttribute('data-program');
          }
        }
        if (tabCount) tabCount.textContent = 'Showing ' + shown + ' of ' + progCards.length + ' protocols';
        if (firstVisible) selectProgram(firstVisible);
      });
    }
    for (var p = 0; p < progCards.length; p++) {
      progCards[p].addEventListener('click', function () {
        selectProgram(this.getAttribute('data-program'));
      });
    }
    selectProgram('hypertrophy');
  }

  /* Page 3: Karvonen Heart-Rate Zone & TRIMP Load Calculator + Tiers + Form */
  var ageRange = document.getElementById('ageRange');
  var rhrRange = document.getElementById('rhrRange');
  var sessRange = document.getElementById('sessRange');
  var goalBtns = document.querySelectorAll('.goal-pill');
  var activeGoal = 'hybrid';

  if (window.location.search) {
    var m = window.location.search.match(/[?&]goal=(strength|endurance|hybrid)/);
    if (m) activeGoal = m[1];
  }

  function updateCalculator() {
    if (!ageRange || !rhrRange || !sessRange) return;
    var age = parseInt(ageRange.value, 10) || 30;
    var rhr = parseInt(rhrRange.value, 10) || 56;
    var sess = parseInt(sessRange.value, 10) || 4;

    var maxHr = 220 - age;
    var hrr = Math.max(40, maxHr - rhr);

    var ageVal = document.getElementById('ageVal');
    var rhrVal = document.getElementById('rhrVal');
    var sessVal = document.getElementById('sessVal');
    if (ageVal) ageVal.textContent = age + ' yrs';
    if (rhrVal) rhrVal.textContent = rhr + ' bpm';
    if (sessVal) sessVal.textContent = sess + ' days / wk';

    var outMax = document.getElementById('outMaxHr');
    var outHrr = document.getElementById('outHrr');
    var outLoad = document.getElementById('outTrimp');
    if (outMax) outMax.textContent = maxHr + ' bpm';
    if (outHrr) outHrr.textContent = hrr + ' bpm';

    var goalFactor = activeGoal === 'endurance' ? 1.18 : (activeGoal === 'strength' ? 0.92 : 1.08);
    var weeklyTrimp = Math.round(sess * 52 * goalFactor * (hrr / 130));
    if (outLoad) outLoad.textContent = weeklyTrimp + ' pts';

    var zones = [
      { id: 'z1', lo: 0.50, hi: 0.60, w: 36 },
      { id: 'z2', lo: 0.60, hi: 0.70, w: 54 },
      { id: 'z3', lo: 0.70, hi: 0.80, w: 72 },
      { id: 'z4', lo: 0.80, hi: 0.90, w: 88 },
      { id: 'z5', lo: 0.90, hi: 1.00, w: 100 }
    ];
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i];
      var bLo = Math.round(rhr + hrr * z.lo);
      var bHi = Math.round(rhr + hrr * z.hi);
      var bpmEl = document.getElementById(z.id + 'Bpm');
      var barEl = document.getElementById(z.id + 'Bar');
      if (bpmEl) bpmEl.textContent = bLo + '–' + bHi + ' bpm';
      if (barEl) barEl.style.width = z.w + '%';
    }

    var recText = document.getElementById('recTrackText');
    if (recText) {
      if (activeGoal === 'strength') {
        recText.textContent = 'Recommended: Structural Hypertrophy 01 + Barbell Force (Target Z2–Z3)';
      } else if (activeGoal === 'endurance') {
        recText.textContent = 'Recommended: Threshold MetCon 45 + VO2 Max Engine Lab (Target Z4–Z5)';
      } else {
        recText.textContent = 'Recommended: Hybrid Athlete Protocol + Contrast Reset (Polarized Z2/Z4)';
      }
    }
  }

  if (ageRange && rhrRange && sessRange) {
    ageRange.addEventListener('input', updateCalculator);
    rhrRange.addEventListener('input', updateCalculator);
    sessRange.addEventListener('input', updateCalculator);
    for (var g = 0; g < goalBtns.length; g++) {
      var isInit = goalBtns[g].getAttribute('data-goal') === activeGoal;
      goalBtns[g].classList.toggle('is-active', isInit);
      goalBtns[g].addEventListener('click', function () {
        activeGoal = this.getAttribute('data-goal');
        for (var j = 0; j < goalBtns.length; j++) {
          goalBtns[j].classList.toggle('is-active', goalBtns[j] === this);
        }
        updateCalculator();
      });
    }
    updateCalculator();
  }

  /* Membership Tier Selector -> Syncs into Booking Form */
  var tierBtns = document.querySelectorAll('.tier-btn');
  var tierInput = document.getElementById('selectedTierInput');
  if (tierBtns.length) {
    for (var tb = 0; tb < tierBtns.length; tb++) {
      tierBtns[tb].addEventListener('click', function () {
        for (var j = 0; j < tierBtns.length; j++) {
          tierBtns[j].classList.toggle('is-active', tierBtns[j] === this);
          tierBtns[j].setAttribute('aria-pressed', tierBtns[j] === this ? 'true' : 'false');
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
      var tier = tierInput ? tierInput.value : 'Performance Pro ($225/mo)';
      if (!name || email.indexOf('@') === -1) {
        joinReply.textContent = 'Please enter your name and a valid email address to reserve your lab assessment.';
        return;
      }
      joinReply.textContent = 'Assessment booked for ' + name + ' — ' + tier + ' (demo confirmation; no payment charged).';
    });
  }

  /* Standalone Preview Link Guard (only active when data-standalone="true") */
  if (document.body.getAttribute('data-standalone') === 'true') {
    var toast = document.getElementById('standaloneToast');
    var toastTimer = null;
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (href && /\.html(#|\?|$)/.test(href)) {
        ev.preventDefault();
        if (toast) {
          toast.textContent = 'Standalone Home Preview: unzip the package and open index.html to navigate to ' + href + '.';
          toast.classList.add('is-show');
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 3600);
        }
      }
    });
  }
})();
