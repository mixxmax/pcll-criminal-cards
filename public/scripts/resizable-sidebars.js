/* Resizable sidebars for the PCLL criminal Starlight site.
 * Drag the thin strips at the inner edges of the left nav / right TOC
 * to adjust widths. Widths persist in localStorage; double-click resets.
 * Desktop only (handles are hidden below 72rem by CSS). */
(function () {
  var LKEY = 'pcll-sb-left-rem';
  var RKEY = 'pcll-sb-right-rem';
  var MIN = 12, MAX = 34;
  var root = document.documentElement;

  function rem() {
    return parseFloat(getComputedStyle(root).fontSize) || 16;
  }

  function applyStored() {
    var l = parseFloat(localStorage.getItem(LKEY));
    var r = parseFloat(localStorage.getItem(RKEY));
    if (l) root.style.setProperty('--sl-sidebar-width', l + 'rem');
    if (r) root.style.setProperty('--sl-toc-width', r + 'rem');
  }

  function sidebarEl(side) {
    return side === 'left'
      ? document.querySelector('.sidebar-pane')
      : document.querySelector('.right-sidebar .sl-container') ||
        document.querySelector('.right-sidebar-panel');
  }

  function makeHandle(side) {
    var h = document.createElement('div');
    h.className = 'sidebar-drag-handle sidebar-drag-' + side;
    h.setAttribute('role', 'separator');
    h.setAttribute('aria-orientation', 'vertical');
    h.title = side === 'left'
      ? '拖拽调整左侧导航宽度 · 双击恢复默认'
      : '拖拽调整右侧目录宽度 · 双击恢复默认';

    h.addEventListener('pointerdown', function (e) {
      if (window.innerWidth < 1152) return; /* 72rem */
      e.preventDefault();
      var el = sidebarEl(side);
      if (!el) return;
      var startX = e.clientX;
      var startW = el.getBoundingClientRect().width;
      h.classList.add('dragging');
      document.body.classList.add('sidebar-dragging');
      h.setPointerCapture(e.pointerId);

      function onMove(ev) {
        var delta = ev.clientX - startX;
        var w = side === 'left' ? startW + delta : startW - delta;
        var clamped = Math.min(MAX * rem(), Math.max(MIN * rem(), w));
        var prop = side === 'left' ? '--sl-sidebar-width' : '--sl-toc-width';
        root.style.setProperty(prop, (clamped / rem()) + 'rem');
      }

      function onUp(ev) {
        h.removeEventListener('pointermove', onMove);
        h.removeEventListener('pointerup', onUp);
        h.removeEventListener('pointercancel', onUp);
        h.classList.remove('dragging');
        document.body.classList.remove('sidebar-dragging');
        var prop = side === 'left' ? '--sl-sidebar-width' : '--sl-toc-width';
        var val = parseFloat(root.style.getPropertyValue(prop));
        if (val) localStorage.setItem(side === 'left' ? LKEY : RKEY, String(val));
      }

      h.addEventListener('pointermove', onMove);
      h.addEventListener('pointerup', onUp);
      h.addEventListener('pointercancel', onUp);
    });

    h.addEventListener('dblclick', function () {
      var prop = side === 'left' ? '--sl-sidebar-width' : '--sl-toc-width';
      root.style.removeProperty(prop);
      localStorage.removeItem(side === 'left' ? LKEY : RKEY);
    });

    document.body.appendChild(h);
  }

  applyStored();
  if (document.body) {
    makeHandle('left');
    makeHandle('right');
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      makeHandle('left');
      makeHandle('right');
    });
  }
})();
