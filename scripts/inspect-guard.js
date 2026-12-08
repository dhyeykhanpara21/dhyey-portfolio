// Client-side Inspect & DevTools Deterrent
// Note: No browser script can guarantee 100% prevention against OS/browser menus,
// disabled JavaScript, or external HTTP clients, so keep secrets strictly server-side.

(function () {
  if (window.__inspectGuardActive) return;
  window.__inspectGuardActive = true;

  let toastTimer = 0;

  function showNotice(text) {
    if (!document.body) return;
    let toast = document.getElementById('inspectGuardToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'inspectGuardToast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.style.cssText = [
        'position:fixed',
        'right:18px',
        'bottom:18px',
        'z-index:2147483647',
        'padding:10px 14px',
        'border-radius:10px',
        'background:rgba(15,18,24,0.92)',
        'border:1px solid rgba(255,255,255,0.16)',
        'color:#f4f4f5',
        'font:12.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif',
        'box-shadow:0 12px 30px rgba(0,0,0,0.45)',
        'pointer-events:none',
        'opacity:0',
        'transition:opacity 0.2s ease',
      ].join(';');
      document.body.appendChild(toast);
    }
    toast.textContent = text || 'Inspect Element is disabled.';
    toast.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.style.opacity = '0';
    }, 1800);
  }

  // Prevent non-form copy selection highlighting without blocking inputs
  const style = document.createElement('style');
  style.textContent = [
    'body, body * { -webkit-user-select: none; user-select: none; }',
    'input, textarea, select, [contenteditable="true"] { -webkit-user-select: text; user-select: text; }',
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);

  // Block right-click Inspect Element context menu
  document.addEventListener(
    'contextmenu',
    (e) => {
      e.preventDefault();
      showNotice('Inspect Element is disabled.');
    },
    true
  );

  // Block DevTools, Element Picker, Save Page, and View Source shortcuts
  document.addEventListener(
    'keydown',
    (e) => {
      const key = (e.key || '').toUpperCase();
      const ctrl = e.ctrlKey;
      const shift = e.shiftKey;
      const meta = e.metaKey;
      const alt = e.altKey;

      const isDevShortcut =
        e.key === 'F12' ||
        e.keyCode === 123 ||
        (ctrl && shift && ['I', 'J', 'C', 'K'].includes(key)) ||
        (meta && alt && ['I', 'J', 'C', 'U', 'K'].includes(key)) ||
        ((ctrl || meta) && ['U', 'S'].includes(key));

      if (isDevShortcut) {
        e.preventDefault();
        e.stopPropagation();
        showNotice('Developer Tools shortcut is disabled.');
      }
    },
    true
  );

  // Block dragging images out to inspect/save
  document.addEventListener(
    'dragstart',
    (e) => {
      if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    },
    true
  );

  // Deterrent overlay if DevTools debugger pauses execution
  function showDevToolsShield(active) {
    if (!document.body) return;
    let shield = document.getElementById('inspectGuardShield');
    if (active) {
      if (!shield) {
        shield = document.createElement('div');
        shield.id = 'inspectGuardShield';
        shield.style.cssText = [
          'position:fixed',
          'inset:0',
          'z-index:2147483647',
          'background:#05070b',
          'color:#f4f4f5',
          'display:grid',
          'place-items:center',
          'text-align:center',
          'padding:24px',
          'font:500 15px/1.6 ui-sans-serif,system-ui,-apple-system,sans-serif',
        ].join(';');
        shield.innerHTML =
          '<div><p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#fff;">Developer Tools Disabled</p><p style="margin:0;color:#9aa5b8;">Please close Developer Tools to continue viewing this portfolio.</p></div>';
        document.body.appendChild(shield);
      }
      shield.style.display = 'grid';
    } else if (shield) {
      shield.style.display = 'none';
    }
  }

  // Only triggers when an active debugger session actually breaks on debugger statement
  setInterval(() => {
    const start = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    const elapsed = performance.now() - start;
    if (elapsed > 140) {
      showDevToolsShield(true);
    } else {
      showDevToolsShield(false);
    }
  }, 1500);
})();
