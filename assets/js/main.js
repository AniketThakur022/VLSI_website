/**
 * Shared site behaviour:
 *  icons · sticky header · mobile navigation · reveal-on-scroll · scrollspy ·
 *  contact details & social links from SITE_CONFIG · WhatsApp button · enquiry form.
 */
(function () {
  'use strict';

  var CFG = window.SITE_CONFIG || {};
  var CAT = window.COURSE_CATALOG || { types: {}, courses: [] };
  var SP = window.SP = window.SP || {};

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) { return window.SPIcons ? window.SPIcons.svg(name, cls) : ''; }

  SP.$ = $; SP.$$ = $$; SP.esc = esc; SP.icon = icon;
  SP.brand = CFG.brandName || document.title.split('—').pop().trim();

  /* ------------------------------------------------------------ WhatsApp helper */
  var waDigits = String(CFG.whatsappNumber || '').replace(/\D/g, '');
  SP.waLink = waDigits ? function (text) {
    return 'https://wa.me/' + waDigits + (text ? '?text=' + encodeURIComponent(text) : '');
  } : null;

  /* ------------------------------------------------------------ reveal on scroll */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;

  SP.reveal = function (root) {
    $$('[data-reveal]', root).forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      if (io) io.observe(el); else el.classList.add('is-visible');
    });
  };

  /* ------------------------------------------------------------ header & nav */
  function setupHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var toggle = $('.nav-toggle', header), nav = $('#site-nav');
    if (!toggle || !nav) return;
    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      nav.classList.toggle('is-open', open);
      header.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    var desktop = window.matchMedia('(min-width: 1081px)');
    var onBp = function (e) { if (e.matches) setOpen(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onBp); else desktop.addListener(onBp);
  }

  /* ------------------------------------------------------------ light / dark theme */
  // The theme is applied before first paint by a small inline script in each page's <head>
  // (stored choice, default dark). This wires up the header button and keeps it in sync.
  function setupTheme() {
    var root = document.documentElement;
    var buttons = $$('[data-theme-toggle]');
    var meta = $('meta[name="theme-color"]');
    function apply(theme, persist) {
      root.setAttribute('data-theme', theme);
      if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7fc' : '#050b1a');
      var label = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
      buttons.forEach(function (b) { b.setAttribute('aria-label', label); b.setAttribute('title', label); });
      if (persist) {
        try { localStorage.setItem('sv-theme', theme); } catch (e) { /* storage blocked: theme lasts for this page only */ }
        window.dispatchEvent(new CustomEvent('sv-themechange', { detail: theme }));
      }
    }
    apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        apply(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
      });
    });
  }

  /* Highlight the nav link of the section currently in view (home page). */
  function setupScrollspy() {
    var links = $$('.site-nav ul a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = id && document.getElementById(id);
      if (sec) map[id] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('is-active'); });
          a.classList.add('is-active');
        } else {
          a.classList.remove('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ------------------------------------------------------------ contact details */
  function contactItems() {
    var items = [];
    if (CFG.contactEmail) items.push({ icon: 'mail', label: 'Email', value: CFG.contactEmail, href: 'mailto:' + CFG.contactEmail });
    if (CFG.phone) items.push({ icon: 'phone', label: 'Call', value: CFG.phone, href: 'tel:' + String(CFG.phone).replace(/[^\d+]/g, '') });
    if (SP.waLink) items.push({ icon: 'chat', label: 'WhatsApp', value: 'Chat with us', href: SP.waLink('Hi! I would like to know more about your VLSI programs.'), ext: true });
    if (CFG.address) items.push({ icon: 'pin', label: 'Visit', value: CFG.address });
    return items;
  }

  function renderContacts() {
    var items = contactItems();
    $$('[data-contact-list]').forEach(function (ul) {
      ul.innerHTML = items.map(function (it) {
        var inner = icon(it.icon) + '<span><small>' + esc(it.label) + '</small>' + esc(it.value) + '</span>';
        return '<li>' + (it.href
          ? '<a href="' + esc(it.href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + '>' + inner + '</a>'
          : '<span class="contact-item">' + inner + '</span>') + '</li>';
      }).join('');
    });
    $$('[data-footer-contact]').forEach(function (ul) {
      if (!items.length) {
        ul.innerHTML = '<li><a href="' + esc(ul.getAttribute('data-form-link') || '#contact') + '">Send us an enquiry</a></li>';
        return;
      }
      ul.innerHTML = items.map(function (it) {
        var label = icon(it.icon) + '<span>' + esc(it.label === 'WhatsApp' ? 'WhatsApp' : it.value) + '</span>';
        return '<li>' + (it.href ? '<a href="' + esc(it.href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>' : label) + '</li>';
      }).join('');
    });
    var social = CFG.social || {};
    $$('[data-social]').forEach(function (ul) {
      ul.innerHTML = ['linkedin', 'youtube', 'instagram'].filter(function (k) { return social[k]; }).map(function (k) {
        var name = { linkedin: 'LinkedIn', youtube: 'YouTube', instagram: 'Instagram' }[k];
        return '<li><a href="' + esc(social[k]) + '" target="_blank" rel="noopener" aria-label="' + name + '">' + icon(k) + '</a></li>';
      }).join('');
    });
    if (SP.waLink && !$('.float-chat')) {
      var a = document.createElement('a');
      a.className = 'float-chat';
      a.href = SP.waLink('Hi! I would like to know more about your VLSI programs.');
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = icon('chat') + '<span>WhatsApp</span>';
      document.body.appendChild(a);
    }
  }

  /* ------------------------------------------------------------ enquiry form */
  function setupForm(form) {
    var status = $('[data-form-status]', form);
    var submit = $('[type="submit"]', form);
    var interest = $('[name="interest"]', form);
    var role = $('[name="role"]', form);

    // Course options come from the catalog so they never go out of sync.
    if (interest && CAT.courses && CAT.types) {
      var anchor = $('option[value="corporate-training"]', interest);
      Object.keys(CAT.types).forEach(function (type) {
        var list = CAT.courses.filter(function (c) { return c.type === type; });
        if (!list.length) return;
        var og = document.createElement('optgroup');
        og.label = CAT.types[type].plural;
        list.forEach(function (c) {
          var o = document.createElement('option');
          o.value = c.slug;
          o.textContent = c.title;
          og.appendChild(o);
        });
        interest.insertBefore(og, anchor || null);
      });
    }

    // Pre-fill from links such as index.html?course=rtl-design#contact or ?interest=corporate
    var params = new URLSearchParams(window.location.search);
    var pre = params.get('course');
    if (pre && interest) {
      var match = $$('option', interest).filter(function (o) { return o.value === pre; })[0];
      if (match) interest.value = pre;
    }
    if (params.get('interest') === 'corporate') {
      if (role) role.value = 'company';
      if (interest) interest.value = 'corporate-training';
    }

    var rules = {
      name: function (v) { return v.trim().length >= 2 || 'Please enter your name.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.'; },
      phone: function (v) { var d = v.replace(/\D/g, ''); return (d.length >= 8 && d.length <= 15) || 'Please enter a valid phone number (with country code if outside India).'; },
      role: function (v) { return !!v || 'Please choose one option.'; },
      consent: function (v, el) { return el.checked || 'Please confirm so we can contact you about your enquiry.'; }
    };

    function check(el) {
      var rule = rules[el.name];
      if (!rule) return true;
      var res = rule(el.value || '', el);
      var err = $('[data-error-for="' + el.name + '"]', form);
      if (res === true) {
        el.removeAttribute('aria-invalid');
        if (err) err.textContent = '';
        return true;
      }
      el.setAttribute('aria-invalid', 'true');
      if (err) err.textContent = res;
      return false;
    }

    form.addEventListener('input', function (e) { if (e.target.hasAttribute('aria-invalid')) check(e.target); });
    form.addEventListener('change', function (e) { if (e.target.hasAttribute('aria-invalid')) check(e.target); });
    form.addEventListener('focusout', function (e) { if (e.target.name && e.target.value && rules[e.target.name] && e.target.type !== 'checkbox') check(e.target); });

    function setStatus(kind, html) {
      status.className = 'form-status form-status--' + kind;
      status.innerHTML = html;
    }
    function setBusy(busy) {
      submit.disabled = busy;
      submit.setAttribute('aria-busy', String(busy));
    }
    function directContact() {
      var parts = [];
      if (CFG.contactEmail) parts.push('email <a href="mailto:' + esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + '</a>');
      if (CFG.phone) parts.push('call <a href="tel:' + esc(String(CFG.phone).replace(/[^\d+]/g, '')) + '">' + esc(CFG.phone) + '</a>');
      if (SP.waLink) parts.push('<a href="' + esc(SP.waLink('Hi! I have a question about your VLSI programs.')) + '" target="_blank" rel="noopener">message us on WhatsApp</a>');
      return parts.length ? ' You can also ' + parts.join(', or ') + '.' : '';
    }

    function optionText(sel) {
      return sel && sel.selectedIndex >= 0 && sel.value ? sel.options[sel.selectedIndex].text : '';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('[name]', form).forEach(function (el) { if (!check(el) && !bad) bad = el; });
      if (bad) {
        setStatus('error', 'Please check the highlighted fields.');
        bad.focus();
        return;
      }

      var name = $('[name="name"]', form).value.trim();
      var data = {
        name: name,
        email: $('[name="email"]', form).value.trim(),
        phone: $('[name="phone"]', form).value.trim(),
        role: optionText(role),
        interest: optionText(interest) || 'Not specified',
        message: ($('[name="message"]', form).value || '').trim()
      };

      if (CFG.formEndpoint) {
        var fd = new FormData(form);
        fd.set('role', data.role);
        fd.set('interest', data.interest);
        fd.set('_subject', 'New enquiry: ' + data.interest + ' — ' + data.name);
        setBusy(true);
        setStatus('info', 'Sending your enquiry…');
        fetch(CFG.formEndpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } })
          .then(function (res) {
            if (!res.ok) throw new Error('the server responded with status ' + res.status);
            form.reset();
            setStatus('ok', 'Thank you, ' + esc(name.split(' ')[0]) + ' — your enquiry has been sent.');
          })
          .catch(function (err) {
            setStatus('error', 'Sorry, your enquiry could not be sent (' + esc(err.message || 'network error') + ').' + directContact());
          })
          .then(function () { setBusy(false); });
        return;
      }

      if (CFG.contactEmail) {
        var subject = 'Enquiry: ' + data.interest + ' — ' + data.name;
        var body = [
          'Name: ' + data.name,
          'Email: ' + data.email,
          'Phone: ' + data.phone,
          'I am a: ' + data.role,
          'Interested in: ' + data.interest,
          '',
          'Message:',
          data.message || '-'
        ].join('\n');
        window.location.href = 'mailto:' + CFG.contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        setStatus('info', 'Your email app should open with this enquiry filled in — please press <strong>Send</strong> there to deliver it. If nothing opened, email us at <a href="mailto:' +
          esc(CFG.contactEmail) + '">' + esc(CFG.contactEmail) + '</a>.');
        return;
      }

      setStatus('error', 'This form is not connected yet, so your enquiry was <strong>not</strong> sent.' + directContact() +
        ' <br><small>(Site owner: set <code>formEndpoint</code> or <code>contactEmail</code> in <code>assets/js/site-config.js</code>.)</small>');
    });
  }

  /* ------------------------------------------------------------ init */
  function init() {
    if (window.SPIcons) window.SPIcons.hydrate(document);
    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    setupTheme();
    setupHeader();
    setupScrollspy();
    renderContacts();
    $$('[data-enquiry-form]').forEach(setupForm);
    SP.reveal(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
