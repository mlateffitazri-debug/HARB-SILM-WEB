/* ==========================================================================
   Harb Silm Resources Sdn Bhd — site behaviour
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ----------------------------------------------------------------------
     1. Preloader — logo animation with real asset progress
     ---------------------------------------------------------------------- */
  (function preloader () {
    var el   = $('#preloader');
    if (!el) return;
    var bar  = $('.preloader__bar i', el);
    var MIN_MS = reduced ? 200 : 1900;   // let the logo animation resolve
    var start  = Date.now();
    var done   = false;

    // Track image decoding so the bar reflects something real.
    var imgs   = $$('img');
    var total  = Math.max(imgs.length, 1);
    var loaded = 0;
    var shown  = 0;

    function paint (pct) {
      shown = Math.max(shown, pct);
      if (bar) bar.style.width = Math.min(shown, 100) + '%';
    }

    function tick () {
      loaded++;
      paint(Math.round((loaded / total) * 92));
    }

    imgs.forEach(function (img) {
      if (img.complete) { tick(); return; }
      img.addEventListener('load',  tick, { once: true });
      img.addEventListener('error', tick, { once: true });
    });

    // Creep forward so the bar never looks stalled on a fast cache hit.
    var creep = setInterval(function () { paint(shown + 2); }, 140);

    function finish () {
      if (done) return;
      done = true;
      clearInterval(creep);
      paint(100);

      var wait = Math.max(0, MIN_MS - (Date.now() - start));
      setTimeout(function () {
        el.classList.add('is-done');
        document.body.classList.remove('is-locked');
        // Kick the first reveal pass now that content is visible.
        window.dispatchEvent(new Event('scroll'));
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800);
      }, wait);
    }

    document.body.classList.add('is-locked');
    window.addEventListener('load', finish);
    // Hard ceiling: never trap the visitor behind a slow asset.
    setTimeout(finish, 6000);
  }());

  /* ----------------------------------------------------------------------
     2. Header — sticky state, scroll progress, active section
     ---------------------------------------------------------------------- */
  var header   = $('#header');
  var progress = $('#scrollProgress');
  var toTop    = $('#toTop');
  var navLinks = $$('.nav__list a');
  var sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function onScroll () {
    var y      = window.scrollY || document.documentElement.scrollTop;
    var docH   = document.documentElement.scrollHeight - window.innerHeight;
    var pct    = docH > 0 ? (y / docH) * 100 : 0;

    if (header)   header.classList.toggle('is-stuck', y > 40);
    if (progress) progress.style.width = pct + '%';
    if (toTop)    toTop.classList.toggle('is-visible', y > 600);

    // Active nav item = last section whose top has passed the header line.
    var line    = y + (parseInt(getComputedStyle(document.documentElement)
                    .getPropertyValue('--header-h'), 10) || 84) + 40;
    var current = null;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= line) current = sec.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ----------------------------------------------------------------------
     3. Mobile navigation drawer
     ---------------------------------------------------------------------- */
  (function drawer () {
    var burger = $('#burger');
    var nav    = $('#nav');
    var scrim  = $('#navScrim');
    if (!burger || !nav || !scrim) return;

    function setOpen (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      scrim.hidden = !open;
      // Let the element paint before transitioning opacity in.
      if (open) requestAnimationFrame(function () { scrim.classList.add('is-open'); });
      else scrim.classList.remove('is-open');
      document.body.classList.toggle('is-locked', open);
    }

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    scrim.addEventListener('click', function () { setOpen(false); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });
    // Drawer only exists under 900px — reset when we grow past it.
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) {
      if (e.matches) setOpen(false);
    });
  }());

  /* ----------------------------------------------------------------------
     4. Scroll reveals + timeline draw
     ---------------------------------------------------------------------- */
  (function reveals () {
    var items = $$('.reveal');
    var line  = $('.timeline');

    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      if (line) line.classList.add('is-drawn');
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });

    if (line) {
      var lineIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-drawn');
          lineIO.unobserve(entry.target);
        });
      }, { threshold: 0.15 });
      lineIO.observe(line);
    }
  }());

  /* ----------------------------------------------------------------------
     5. Animated statistics
     ---------------------------------------------------------------------- */
  (function counters () {
    var nums = $$('.stats__num[data-count]');
    if (!nums.length) return;

    function run (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      // Years such as "2015" read as a label, not a quantity — don't count them up.
      if (reduced || el.hasAttribute('data-plain')) {
        el.textContent = target + suffix;
        return;
      }
      var dur = 1500, t0 = null;
      function step (ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { io.observe(el); });
  }());

  /* ----------------------------------------------------------------------
     6. Hero parallax — scroll depth + pointer drift
        Layers declare their own factors via data-par / data-mouse. We write
        --px/--py, which CSS feeds into `translate`; keyframes own `rotate`
        and `scale`, so the two never overwrite each other.
     ---------------------------------------------------------------------- */
  (function heroParallax () {
    var hero = $('#hero');
    if (!hero || reduced) return;

    var layers = $$('[data-par]', hero);
    if (!layers.length) return;

    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var mxT = 0, myT = 0;   // pointer target, normalised -0.5…0.5
    var mx  = 0, my  = 0;   // eased actual
    var running = false, rafId = null;

    function frame () {
      var depth = Math.min(window.scrollY || 0, hero.offsetHeight);
      mx += (mxT - mx) * 0.06;
      my += (myT - my) * 0.06;

      for (var i = 0; i < layers.length; i++) {
        var el  = layers[i];
        var par = parseFloat(el.getAttribute('data-par'))   || 0;
        var mo  = parseFloat(el.getAttribute('data-mouse')) || 0;
        el.style.setProperty('--px', (mx * mo).toFixed(2) + 'px');
        el.style.setProperty('--py', (depth * par + my * mo).toFixed(2) + 'px');
      }
      rafId = requestAnimationFrame(frame);
    }

    function start () { if (!running) { running = true; frame(); } }
    function stop  () {
      if (!running) return;
      running = false;
      cancelAnimationFrame(rafId);
    }

    if (canHover) {
      window.addEventListener('mousemove', function (e) {
        mxT = (e.clientX / window.innerWidth  - 0.5) * 2;
        myT = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    // Only burn frames while the hero is actually on screen.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(hero);
    } else {
      start();
    }
  }());

  /* ----------------------------------------------------------------------
     7. Contact form
        No backend is wired up yet — the submission is composed into an email
        so the site is usable the moment it goes live. Swap the handler for a
        POST to your form endpoint when one exists.
     ---------------------------------------------------------------------- */
  (function contactForm () {
    var form = $('#contactForm');
    var note = $('#formNote');
    if (!form) return;

    var OFFICE_EMAIL = 'info@harbsilm.com'; // TODO: confirm the live address

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var required = $$('[required]', form);
      var bad = null;

      required.forEach(function (field) {
        var ok = field.value.trim() !== '' &&
                 (field.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()));
        field.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = field;
      });

      if (bad) {
        note.textContent = 'Please complete the highlighted fields.';
        note.className = 'form-note is-err';
        bad.focus();
        return;
      }

      var d = new FormData(form);
      var body = [
        'Name: '    + d.get('name'),
        'Email: '   + d.get('email'),
        'Phone: '   + (d.get('phone') || '—'),
        'Service: ' + d.get('service'),
        '',
        d.get('message')
      ].join('\n');

      window.location.href = 'mailto:' + OFFICE_EMAIL +
        '?subject=' + encodeURIComponent('Website enquiry — ' + d.get('service')) +
        '&body='    + encodeURIComponent(body);

      note.textContent = 'Opening your email app to send the enquiry…';
      note.className = 'form-note is-ok';
    });

    // Clear the invalid state as soon as the visitor starts fixing it.
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') {
        e.target.setAttribute('aria-invalid', 'false');
      }
    });
  }());

  /* ----------------------------------------------------------------------
     8. Demo preview notice
        DEMO BUILD ONLY — pops on every section change to route enquiries to
        NXT BRN Digital. Delete this block and its markup for the live site.
     ---------------------------------------------------------------------- */
  (function demoNotice () {
    var pop = $('#demoPop');
    if (!pop) return;

    var closeBtn = $('#demoPopClose');
    var HIDE_AFTER = 6500;   // auto-dismiss
    var MIN_GAP    = 1200;   // don't stack shows while scrolling fast
    var hideTimer  = null;
    var lastShown  = 0;
    var dismissed  = false;  // "close" silences it until the next section change

    function show () {
      if (Date.now() - lastShown < MIN_GAP) return;
      lastShown = Date.now();
      clearTimeout(hideTimer);

      pop.hidden = false;
      requestAnimationFrame(function () { pop.classList.add('is-in'); });
      hideTimer = setTimeout(hide, HIDE_AFTER);
    }

    function hide () {
      clearTimeout(hideTimer);
      pop.classList.remove('is-in');
      // Wait out the transition before removing it from the a11y tree.
      setTimeout(function () { if (!pop.classList.contains('is-in')) pop.hidden = true; }, 500);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { dismissed = true; hide(); });
    }

    // Fire whenever a different section takes over the viewport.
    var panels  = $$('section[id]');
    var current = null;

    function evaluate () {
      var mid = window.innerHeight / 2;
      var found = null;
      for (var i = 0; i < panels.length; i++) {
        var r = panels[i].getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) { found = panels[i].id; break; }
      }
      if (found && found !== current) {
        current = found;
        dismissed = false;   // a new screen re-arms the notice
        show();
      } else if (found && !dismissed && pop.hidden) {
        // still on the same screen — leave it alone
      }
    }

    var pending = false;
    window.addEventListener('scroll', function () {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; evaluate(); });
    }, { passive: true });

    // First impression once the preloader clears.
    setTimeout(function () { evaluate(); if (pop.hidden) show(); }, reduced ? 600 : 2600);
  }());

  /* ----------------------------------------------------------------------
     9. Footer year
     ---------------------------------------------------------------------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

}());
