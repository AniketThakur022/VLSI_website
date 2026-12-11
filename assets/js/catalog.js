/**
 * Course rendering:
 *  - Home page: program tabs (career programs / master classes / projects)
 *  - courses.html: search + filters, synced to the URL (?type=&audience=&domain=&q=)
 *  - course.html?c=<slug>: course detail page
 * Data comes from window.COURSE_CATALOG (assets/js/data/courses.js).
 */
(function () {
  'use strict';

  var CAT = window.COURSE_CATALOG;
  if (!CAT || !CAT.courses) return;
  var CFG = window.SITE_CONFIG || {};
  var SP = window.SP || {};
  var esc = SP.esc || function (s) { return String(s); };
  function icon(n, c) { return window.SPIcons ? window.SPIcons.svg(n, c) : ''; }
  function reveal(root) { if (SP.reveal) SP.reveal(root); }

  var LEVEL_N = { Beginner: 1, Intermediate: 2, Advanced: 3 };
  var BRAND = CFG.brandName || 'Spectrum VLSI';
  var LEGAL = CFG.legalName || BRAND;

  function accent(c) { var d = CAT.domains[c.domains[0]]; return d ? d.color : '#22d3ee'; }
  function domainText(c) {
    return c.domains.map(function (d) { return CAT.domains[d] ? CAT.domains[d].label : d; }).join(' · ');
  }
  function audienceText(c) {
    return c.audience.map(function (a) { return CAT.audiences[a] || a; }).join(' · ');
  }
  function courseUrl(c) { return 'course.html?c=' + encodeURIComponent(c.slug); }
  function levelHtml(level) {
    return '<span class="level level--' + (LEVEL_N[level] || 1) + '"><span class="level-bars" aria-hidden="true"><i></i><i></i><i></i></span>' +
      esc(level) + '</span>';
  }
  function addHead(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    document.head.appendChild(el);
  }
  function topicCount(c) { return c.modules.reduce(function (n, m) { return n + m.topics.length; }, 0); }

  function cardHtml(c, i) {
    return '<article class="course-card" data-reveal style="--accent:' + accent(c) + ';--delay:' + ((i % 4) * 0.07).toFixed(2) + 's">' +
      '<div class="course-card-top"><span class="course-icon">' + icon(c.icon) + '</span>' +
      '<span class="course-type">' + esc(CAT.types[c.type] ? CAT.types[c.type].label : c.type) + '</span></div>' +
      '<h3 class="course-title"><a href="' + courseUrl(c) + '">' + esc(c.title) + '</a></h3>' +
      '<p class="course-tagline">' + esc(c.tagline) + '</p>' +
      '<div class="course-meta">' + levelHtml(c.level) + '<span class="sep" aria-hidden="true"></span><span>' + esc(domainText(c)) + '</span></div>' +
      '<ul class="tag-list" aria-label="Key skills">' + c.skills.slice(0, 4).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<span class="course-cta" aria-hidden="true">View program ' + icon('arrow-right') + '</span>' +
      '</article>';
  }
  SP.courseCard = cardHtml;

  /* ================================================================ Home: program tabs */
  function initTabs() {
    var list = document.querySelector('[data-program-tabs]');
    if (!list) return;
    var grid = document.querySelector('[data-program-grid]');
    var desc = document.querySelector('[data-tab-desc]');
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));

    tabs.forEach(function (t) {
      var n = CAT.courses.filter(function (c) { return c.type === t.dataset.type; }).length;
      var count = t.querySelector('.count');
      if (count) count.textContent = String(n);
    });

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      var type = tab.dataset.type;
      grid.setAttribute('aria-labelledby', tab.id);
      if (desc && CAT.types[type]) desc.textContent = CAT.types[type].blurb;
      grid.innerHTML = CAT.courses.filter(function (c) { return c.type === type; }).map(cardHtml).join('');
      reveal(grid);
      if (focus) tab.focus();
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    select(tabs[0], false);
  }

  /* ================================================================ Catalog page */
  function initCatalog() {
    var root = document.querySelector('[data-catalog]');
    if (!root) return;
    var grid = root.querySelector('[data-catalog-grid]');
    var count = root.querySelector('[data-catalog-count]');
    var search = root.querySelector('[data-catalog-search]');
    var reset = root.querySelector('[data-catalog-reset]');
    var domainGroup = root.querySelector('[data-filter="domain"]');

    // Domain chips are generated from the domains actually used by the catalog.
    var used = {};
    CAT.courses.forEach(function (c) { c.domains.forEach(function (d) { used[d] = true; }); });
    Object.keys(CAT.domains).forEach(function (d) {
      if (!used[d]) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.value = d;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = CAT.domains[d].label;
      domainGroup.appendChild(b);
    });

    var state = { q: '', type: 'all', audience: 'all', domain: 'all' };
    var params = new URLSearchParams(window.location.search);
    state.q = params.get('q') || '';
    if (CAT.types[params.get('type')]) state.type = params.get('type');
    if (CAT.audiences[params.get('audience')]) state.audience = params.get('audience');
    if (used[params.get('domain')]) state.domain = params.get('domain');
    search.value = state.q;

    function haystack(c) {
      return [c.title, c.tagline, c.summary, c.skills.join(' '), c.roles.join(' '), domainText(c),
        c.modules.map(function (m) { return m.title + ' ' + m.topics.join(' '); }).join(' ')].join(' ').toLowerCase();
    }
    var index = CAT.courses.map(function (c) { return { c: c, text: haystack(c) }; });

    function matches(entry) {
      var c = entry.c;
      if (state.type !== 'all' && c.type !== state.type) return false;
      if (state.audience !== 'all' && c.audience.indexOf(state.audience) < 0) return false;
      if (state.domain !== 'all' && c.domains.indexOf(state.domain) < 0) return false;
      if (state.q) {
        var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i++) if (entry.text.indexOf(words[i]) < 0) return false;
      }
      return true;
    }
    function filtered() { return state.q || state.type !== 'all' || state.audience !== 'all' || state.domain !== 'all'; }

    function syncChips() {
      Array.prototype.forEach.call(root.querySelectorAll('[data-filter]'), function (group) {
        var key = group.getAttribute('data-filter');
        Array.prototype.forEach.call(group.querySelectorAll('.chip'), function (chip) {
          var on = chip.dataset.value === state[key];
          chip.setAttribute('aria-pressed', String(on));
          // On narrow screens the chip rows scroll sideways: keep the selected chip visible.
          if (on && group.scrollWidth > group.clientWidth) {
            var left = chip.offsetLeft, right = left + chip.offsetWidth; // group is the offsetParent
            if (left < group.scrollLeft || right > group.scrollLeft + group.clientWidth) {
              group.scrollLeft = Math.max(0, left - 72);
            }
          }
        });
      });
    }

    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set('q', state.q);
      ['type', 'audience', 'domain'].forEach(function (k) { if (state[k] !== 'all') p.set(k, state[k]); });
      var qs = p.toString();
      try { window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '')); } catch (e) { /* file:// may refuse */ }
    }

    function render() {
      var list = index.filter(matches).map(function (e) { return e.c; });
      grid.innerHTML = list.length
        ? list.map(cardHtml).join('')
        : '<div class="grid-empty"><p>No programs match these filters.</p><button type="button" class="btn btn-ghost btn-sm" data-reset-inline>Clear all filters</button></div>';
      count.textContent = 'Showing ' + list.length + ' of ' + CAT.courses.length + ' programs';
      reset.hidden = !filtered();
      syncChips();
      syncUrl();
      reveal(grid);
    }

    root.addEventListener('click', function (e) {
      var chip = e.target.closest('.chip');
      if (chip && chip.closest('[data-filter]')) {
        state[chip.closest('[data-filter]').getAttribute('data-filter')] = chip.dataset.value;
        render();
        return;
      }
      if (e.target.closest('[data-reset-inline]') || e.target.closest('[data-catalog-reset]')) {
        state = { q: '', type: 'all', audience: 'all', domain: 'all' };
        search.value = '';
        render();
        search.focus();
      }
    });
    var t = 0;
    search.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () { state.q = search.value.trim(); render(); }, 120);
    });
    search.form && search.form.addEventListener('submit', function (e) { e.preventDefault(); });

    render();
  }

  /* ================================================================ Course detail */
  function initDetail() {
    var root = document.querySelector('[data-course-root]');
    if (!root) return;
    var slug = new URLSearchParams(window.location.search).get('c');
    var c = null;
    for (var i = 0; i < CAT.courses.length; i++) if (CAT.courses[i].slug === slug) c = CAT.courses[i];

    if (!c) {
      document.title = 'Program not found — ' + BRAND;
      // Static hosting returns HTTP 200 for any query string, so tell search engines not to index this.
      addHead('meta', { name: 'robots', content: 'noindex' });
      root.innerHTML =
        '<section class="not-found container">' +
        '<p class="eyebrow">404 · program not found</p>' +
        '<h1>We couldn’t find that program.</h1>' +
        '<p class="section-lead">The link may be outdated or mistyped. Browse the full catalog instead.</p>' +
        '<a class="btn btn-primary btn-lg" href="courses.html">Browse all programs ' + icon('arrow-right') + '</a>' +
        '</section>';
      return;
    }

    var type = CAT.types[c.type] || { label: c.type };
    document.title = c.title + ' — ' + BRAND;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', c.tagline);
    if (CFG.siteUrl) {
      var canonical = CFG.siteUrl + 'course.html?c=' + encodeURIComponent(c.slug);
      addHead('link', { rel: 'canonical', href: canonical });
      addHead('meta', { property: 'og:url', content: canonical });
      addHead('meta', { property: 'og:title', content: c.title + ' — ' + BRAND });
      addHead('meta', { property: 'og:description', content: c.tagline });
    }

    var facts = [['Level', c.level], ['Program type', type.label], ['Domain', domainText(c)]];
    if (c.format) facts.push(['Format', c.format]);
    if (c.duration) facts.push(['Duration', c.duration]);
    if (c.nextBatch) facts.push(['Next batch', c.nextBatch]);
    if (c.fee) facts.push(['Fee', c.fee]);
    var missing = !c.fee || !c.nextBatch || !c.duration;

    var enquire = 'index.html?course=' + encodeURIComponent(c.slug) + '#contact';
    var wa = SP.waLink ? SP.waLink('Hi! I would like details about the "' + c.title + '" program.') : null;
    var nTopics = topicCount(c);
    var projectsTitle = c.type === 'project' ? 'What you’ll deliver' : 'Hands-on projects';

    var related = CAT.courses.filter(function (o) {
      return o !== c && o.domains.some(function (d) { return c.domains.indexOf(d) >= 0; });
    });
    if (related.length < 3) {
      related = related.concat(CAT.courses.filter(function (o) { return o !== c && related.indexOf(o) < 0 && o.type === c.type; }));
    }
    related = related.slice(0, 3);

    root.style.setProperty('--accent', accent(c));
    root.innerHTML =
      '<section class="course-hero">' +
        '<div class="container">' +
          '<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="index.html">Home</a></li><li><a href="courses.html">Courses</a></li>' +
          '<li aria-current="page">' + esc(c.title) + '</li></ol></nav>' +
          '<div class="course-hero-top" data-reveal><span class="course-hero-icon">' + icon(c.icon) + '</span>' +
            '<span class="badge">' + esc(type.label) + '</span>' +
            '<span class="badge" style="--accent:#a78bfa">' + esc(domainText(c)) + '</span></div>' +
          '<h1 data-reveal>' + esc(c.title) + '</h1>' +
          '<p class="section-lead" data-reveal>' + esc(c.tagline) + '</p>' +
          '<div class="course-quick" data-reveal>' +
            '<span>' + icon('signal') + esc(c.level) + '</span>' +
            '<span>' + icon('users') + esc(audienceText(c)) + '</span>' +
            '<span>' + icon('book') + c.modules.length + ' modules · ' + nTopics + ' topics</span>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="container course-layout">' +
        '<div class="course-main">' +
          '<section class="course-block" data-reveal><h2>Overview</h2><p>' + esc(c.summary) + '</p></section>' +
          '<section class="course-block" data-reveal><h2>What you’ll learn</h2><ul class="outcomes">' +
            c.outcomes.map(function (o) { return '<li>' + icon('check') + '<span>' + esc(o) + '</span></li>'; }).join('') +
          '</ul></section>' +
          '<section class="course-block" data-reveal>' +
            '<div class="curriculum-head"><h2>Curriculum</h2><p>' + c.modules.length + ' modules · ' + nTopics + ' topics' +
            '<span class="no-print"> · <button type="button" class="link-button" data-expand-all>Expand all</button></span></p></div>' +
            c.modules.map(function (m, j) {
              return '<details class="module"' + (j === 0 ? ' open' : '') + '><summary>' +
                '<span class="module-num">M' + (j + 1 < 10 ? '0' : '') + (j + 1) + '</span>' +
                '<span class="module-title">' + esc(m.title) + '</span>' +
                '<span class="module-count">' + m.topics.length + ' topics</span></summary>' +
                '<ul class="module-topics">' + m.topics.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></details>';
            }).join('') +
          '</section>' +
          '<section class="course-block" data-reveal><h2>' + projectsTitle + '</h2><ul class="project-list">' +
            c.projects.map(function (p) { return '<li>' + icon('folder') + '<span>' + esc(p) + '</span></li>'; }).join('') +
          '</ul></section>' +
          '<div class="two-col">' +
            '<section class="course-block" data-reveal><h2>Skills & technologies</h2><ul class="tag-list">' +
              c.skills.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>' +
            '<section class="course-block" data-reveal><h2>Career roles</h2><ul class="role-list">' +
              c.roles.map(function (r) { return '<li>' + icon('briefcase') + '<span>' + esc(r) + '</span></li>'; }).join('') + '</ul></section>' +
          '</div>' +
          '<section class="course-block" data-reveal><h2>Who it’s for</h2><p><strong>Best suited for:</strong> ' + esc(audienceText(c)) + '.</p>' +
            '<p><strong>Prerequisites:</strong> ' + esc(c.prerequisites) + '</p></section>' +
        '</div>' +
        '<aside class="course-aside" aria-label="Program facts">' +
          '<div class="facts-card">' +
            '<h2>Program facts</h2>' +
            '<dl class="facts">' + facts.map(function (f) { return '<div class="fact"><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
            (missing ? '<p class="facts-note">Fees, schedule and upcoming batch details are shared on request.</p>' : '') +
            '<div class="facts-actions">' +
              '<a class="btn btn-primary btn-block" href="' + enquire + '">Enquire about this program ' + icon('arrow-right') + '</a>' +
              (wa ? '<a class="btn btn-ghost btn-block" href="' + esc(wa) + '" target="_blank" rel="noopener">' + icon('chat') + ' Ask on WhatsApp</a>' : '') +
              '<button type="button" class="btn btn-ghost btn-block" data-print>' + icon('printer') + ' Save syllabus as PDF</button>' +
            '</div>' +
          '</div>' +
        '</aside>' +
      '</div>' +
      (related.length ?
        '<section class="related container" aria-labelledby="related-title">' +
          '<div class="section-head section-head--split"><div><p class="eyebrow">Keep exploring</p><h2 id="related-title">Related programs</h2></div>' +
          '<a class="btn btn-ghost" href="courses.html">All programs ' + icon('arrow-right') + '</a></div>' +
          '<div class="course-grid">' + related.map(cardHtml).join('') + '</div>' +
        '</section>' : '');

    // Structured data for search engines
    var ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: c.title,
      description: c.summary,
      provider: { '@type': 'Organization', name: LEGAL }
    });
    document.head.appendChild(ld);

    var modules = root.querySelectorAll('.module');
    var expand = root.querySelector('[data-expand-all]');
    expand.addEventListener('click', function () {
      var allOpen = Array.prototype.every.call(modules, function (m) { return m.open; });
      Array.prototype.forEach.call(modules, function (m) { m.open = !allOpen; });
      expand.textContent = allOpen ? 'Expand all' : 'Collapse all';
    });
    root.querySelector('[data-print]').addEventListener('click', function () {
      Array.prototype.forEach.call(modules, function (m) { m.open = true; });
      expand.textContent = 'Collapse all';
      window.print();
    });
    reveal(root);
  }

  initTabs();
  initCatalog();
  initDetail();
})();
