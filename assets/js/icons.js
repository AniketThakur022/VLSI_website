/**
 * Inline SVG icon set (24×24, stroke-based, inherits currentColor).
 * Usage in HTML:  <i data-icon="arrow-right"></i>   (replaced at load by main.js)
 * Usage in JS:    SPIcons.svg('chip')
 */
(function () {
  'use strict';

  var P = {
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up-right': '<path d="M7 17L17 7M8.5 7H17v8.5"/>',
    'check': '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    'x': '<path d="M6 6l12 12M18 6L6 18"/>',
    'search': '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    'mail': '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.8 7.2L12 13l8.2-5.8"/>',
    'phone': '<path d="M6.6 3.5h2.6l1.5 4-2 1.3a11 11 0 0 0 6.5 6.5l1.3-2 4 1.5v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
    'chat': '<path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.4A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
    'pin': '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    'cap': '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6v4.1c0 1.3 2.5 2.8 5.5 2.8s5.5-1.5 5.5-2.8v-4.1"/><path d="M21.5 9.5v5"/>',
    'briefcase': '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V7"/><path d="M3 12.5h18"/>',
    'users': '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.6-3 3-4.8 6-4.8s5.4 1.8 6 4.8"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8"/><path d="M17.6 14.9c1.8.6 3 2.2 3.4 4.6"/>',
    'user': '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
    'chip': '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".8"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    'gate': '<path d="M5.5 6h5.5a6 6 0 0 1 0 12H5.5z"/><path d="M2 9.5h3.5M2 14.5h3.5M17 12h5"/>',
    'rtl': '<path d="M8 7.5L3.5 12 8 16.5M16 7.5l4.5 4.5-4.5 4.5M13.6 5l-3.2 14"/>',
    'verify': '<path d="M2.5 15.5h3v-7h3.5v7h3.5v-7h2"/><path d="M15 15.8l2.6 2.6 4.4-5"/>',
    'layout': '<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6" y="6" width="6" height="5" rx=".6"/><rect x="14.5" y="6" width="3.5" height="8" rx=".6"/><path d="M6 14.5h5.5M6 18h12M11.5 14.5V18"/>',
    'dft': '<rect x="2.5" y="8" width="5" height="8" rx="1"/><rect x="9.5" y="8" width="5" height="8" rx="1"/><rect x="16.5" y="8" width="5" height="8" rx="1"/><path d="M7.5 12h2M14.5 12h2M5 8V4.5h14V8"/><path d="M17 3l2 1.5L17 6"/>',
    'layers': '<path d="M12 3.5l9 4.8-9 4.8-9-4.8z"/><path d="M3 12.3l9 4.8 9-4.8"/><path d="M3 16.2l9 4.8 9-4.8"/>',
    'analog': '<path d="M2 12c1.7-5.5 3.8-5.5 5 0s3.3 5.5 5 0 3.3-5.5 5 0 3.3 5.5 5 0"/>',
    'fpga': '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><path d="M12 12h.01"/>',
    'clock': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
    'power': '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    'cdc': '<path d="M2 10.5h2.5v-4h3v4H10"/><path d="M14 17.5h2.5v-4h3v4H22"/><path d="M10.5 12.5l3 2.5"/><path d="M13.6 12.7l-.1 2.3-2.3.1"/>',
    'terminal': '<rect x="3" y="4" width="18" height="16" rx="2.2"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5"/>',
    'bus': '<path d="M3 6.5h18M3 12h18M3 17.5h18"/><path d="M7 6.5v11M17 6.5v11"/><circle cx="7" cy="6.5" r="1.4"/><circle cx="17" cy="12" r="1.4"/><circle cx="7" cy="17.5" r="1.4"/>',
    'fifo': '<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M7 7.5h10M7 12h10M7 16.5h10"/><path d="M2 5.2h3M3.6 3.8L5 5.2 3.6 6.6M19 18.8h3M20.6 17.4l1.4 1.4-1.4 1.4"/>',
    'hierarchy': '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2.5" y="16" width="6" height="5" rx="1"/><rect x="15.5" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5.5 16v-4h13v4"/>',
    'book': '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19.5a2 2 0 0 0 2 2h14"/><path d="M8.5 7.5h7M8.5 11h4.5"/>',
    'lab': '<path d="M9 3h6M10 3v6.2L4.6 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.5L14 9.2V3"/><path d="M7.2 15h9.6"/>',
    'folder': '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13.5l2 2 4-4"/>',
    'message': '<path d="M20 15.5a2 2 0 0 1-2 2H8l-4.5 4V5.5a2 2 0 0 1 2-2H18a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 12.5h5"/>',
    'target': '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    'compass': '<circle cx="12" cy="12" r="8.5"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z"/>',
    'calendar': '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    'printer': '<path d="M6.5 9V3.5h11V9"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6.5 14h11v6.5h-11z"/>',
    'signal': '<path d="M4 20v-4M9.3 20v-8M14.6 20V8M20 20V4"/>',
    'spark': '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z"/>',
    'sun': '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    'moon': '<path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z"/>',
    'rocket':'<path d="M5 15c-1 1-1.5 3.5-1.5 5.5 2 0 4.5-.5 5.5-1.5"/><path d="M9.5 18.5l-4-4c1.5-6 6-10.5 14-11-.5 8-5 12.5-11 14z"/><circle cx="14.5" cy="9.5" r="1.8"/>',
    'linkedin': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V16M8 7.6v.01M11.5 16v-5.5M11.5 13a2.5 2.5 0 0 1 5 0v3"/>',
    'youtube': '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z"/>',
    'instagram': '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7v.01"/>'
  };

  function svg(name, extraClass) {
    var body = P[name];
    if (!body) return '';
    return '<svg class="icon icon--' + name + (extraClass ? ' ' + extraClass : '') +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /** Replace every <i data-icon="name"> inside root with the inline SVG. */
  function hydrate(root) {
    var nodes = (root || document).querySelectorAll('i[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var markup = svg(el.getAttribute('data-icon'), el.className);
      if (!markup) continue;
      var tpl = document.createElement('template');
      tpl.innerHTML = markup;
      el.replaceWith(tpl.content.firstChild);
    }
  }

  window.SPIcons = { svg: svg, hydrate: hydrate, has: function (n) { return !!P[n]; } };
})();
