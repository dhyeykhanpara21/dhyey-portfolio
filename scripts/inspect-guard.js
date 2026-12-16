// Client-side Inspect & DevTools Deterrent
// Blurs page content and shows a protective overlay when DevTools or debugger inspection is detected.
// Note: Browsers do not allow web page scripts to blur or draw inside the native DevTools UI itself.

(function () {
  if (window.__inspectGuardActive) return;
  window.__inspectGuardActive = true;

  var HELP_MESSAGE = 'Brother, there is no code here — ask Dhyey to help.';
  var toastTimer = 0;

  function showNotice(text) {
    if (!document.body) return;
    var toast = document.getElementById('inspectGuardToast');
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
        'background:rgba(10,12,18,0.94)',
        'border:1px solid rgba(186,230,253,0.28)',
        'color:#f4f4f5',
        'font:12.5px/1.4 ui-sans-serif,system-ui,-apple-system,sans-serif',
        'box-shadow:0 12px 30px rgba(0,0,0,0.55)',
        'pointer-events:none',
        'opacity:0',
        'transition:opacity 0.2s ease',
      ].join(';');
      document.body.appendChild(toast);
    }
    toast.textContent = text || HELP_MESSAGE;
    toast.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.style.opacity = '0';
    }, 2200);
  }

  // Prevent non-form copy selection highlighting without blocking inputs
  var style = document.createElement('style');
  style.textContent = [
    'body, body * { -webkit-user-select: none; user-select: none; }',
    'input, textarea, select, [contenteditable="true"] { -webkit-user-select: text; user-select: text; }',
    'html.ig-blurred body > :not(#inspectGuardShield) { filter: blur(24px) saturate(0.6) !important; pointer-events: none !important; user-select: none !important; transition: filter 0.2s ease; }',
    '#inspectGuardShield { box-sizing: border-box; filter: none !important; }',
    '#inspectGuardShield * { box-sizing: border-box; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }',
  ].join('\n');
  (document.head || document.documentElement).appendChild(style);

  // Block right-click Inspect Element context menu
  document.addEventListener(
    'contextmenu',
    function (e) {
      e.preventDefault();
      showNotice(HELP_MESSAGE);
    },
    true
  );

  // Block DevTools, Element Picker, Save Page, and View Source shortcuts
  document.addEventListener(
    'keydown',
    function (e) {
      var key = (e.key || '').toUpperCase();
      var ctrl = e.ctrlKey;
      var shift = e.shiftKey;
      var meta = e.metaKey;
      var alt = e.altKey;

      var isDevShortcut =
        e.key === 'F12' ||
        e.keyCode === 123 ||
        (ctrl && shift && ['I', 'J', 'C', 'K'].indexOf(key) !== -1) ||
        (meta && alt && ['I', 'J', 'C', 'U', 'K'].indexOf(key) !== -1) ||
        ((ctrl || meta) && ['U', 'S'].indexOf(key) !== -1);

      if (isDevShortcut) {
        e.preventDefault();
        e.stopPropagation();
        showNotice(HELP_MESSAGE);
      }
    },
    true
  );

  // Block dragging images out to inspect/save
  document.addEventListener(
    'dragstart',
    function (e) {
      if (e.target && e.target.tagName === 'IMG') {
        e.preventDefault();
      }
    },
    true
  );

  function showDevToolsShield(active) {
    if (!document.body) return;
    var shield = document.getElementById('inspectGuardShield');
    if (active) {
      document.documentElement.classList.add('ig-blurred');
      if (!shield) {
        shield = document.createElement('div');
        shield.id = 'inspectGuardShield';
        shield.setAttribute('role', 'alert');
        shield.style.cssText = [
          'position:fixed',
          'inset:0',
          'width:100vw',
          'height:100dvh',
          'z-index:2147483647',
          'background:rgba(5,7,11,0.78)',
          '-webkit-backdrop-filter:blur(26px)',
          'backdrop-filter:blur(26px)',
          'color:#f4f4f5',
          'display:grid',
          'place-items:center',
          'text-align:center',
          'padding:clamp(16px,3vw,36px)',
          'font:500 clamp(13px,1.4vw,17px)/1.6 ui-sans-serif,system-ui,-apple-system,"Noto Sans Gujarati","Shruti",sans-serif',
        ].join(';');
        shield.innerHTML =
          '<div style="width:min(92vw,clamp(300px,46vw,680px));padding:clamp(20px,3vw,36px) clamp(18px,2.8vw,34px);border-radius:20px;background:rgba(12,14,20,0.92);border:1px solid rgba(186,230,253,0.28);box-shadow:0 24px 60px rgba(0,0,0,0.68);">' +
          '<p style="margin:0 0 10px;font-size:clamp(17px,2vw,26px);font-weight:700;line-height:1.35;color:#ffffff;letter-spacing:-0.02em;">Brother, there is no code here — ask Dhyey to help.</p>' +
          '<p style="margin:0 0 14px;font-size:clamp(14px,1.55vw,20px);font-weight:600;line-height:1.45;color:#bae6fd;">(ભાઈ અહિયા કાઈ જ નઈ મલે રેવા દે ગોતમા)</p>' +
          '<p style="margin:0 0 20px;font-size:clamp(12px,1.2vw,15px);color:#94a3b8;">Close Developer Tools to return to the portfolio, or reach out directly.</p>' +
          '<a href="/contact" style="display:inline-flex;align-items:center;justify-content:center;padding:clamp(8px,1vw,12px) clamp(16px,2vw,24px);border-radius:999px;background:linear-gradient(135deg,#ffffff,#e0f2fe);color:#09090b;font-size:clamp(12.5px,1.2vw,15px);font-weight:600;text-decoration:none;">Ask Dhyey → Contact Page</a>' +
          '</div>';
        document.body.appendChild(shield);
      }
      shield.style.display = 'grid';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.classList.remove('ig-blurred');
      if (shield) shield.style.display = 'none';
      if (document.body.style.overflow === 'hidden') {
        document.body.style.overflow = '';
      }
    }
  }

  var manualShield = false;
  var devToolsLatched = false;

  // Expose helper for verification or manual toggle
  window.__setInspectGuardShield = function (active) {
    manualShield = !!active;
    if (!manualShield) devToolsLatched = false;
    showDevToolsShield(manualShield);
  };

  function isDockedOrResizedDevTools() {
    if (manualShield) return true;
    if (navigator.webdriver) return false;
    if (window.outerWidth < 720) return false;
    var shrinkW = window.outerWidth - window.innerWidth;
    var shrinkH = window.outerHeight - window.innerHeight;
    var growW = window.innerWidth - window.outerWidth;
    var growH = window.innerHeight - window.outerHeight;

    // Catches both docked DevTools AND DevTools Device/Responsive resolution changes (larger or smaller)
    if (shrinkW > 180 || shrinkH > 200) {
      devToolsLatched = true;
      return true;
    }
    if (growW > 180 || growH > 180) {
      devToolsLatched = true;
      return true;
    }
    return false;
  }

  function checkDocked() {
    if (isDockedOrResizedDevTools()) {
      showDevToolsShield(true);
      return true;
    }
    return false;
  }

  window.addEventListener('resize', checkDocked, { passive: true });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkDocked);
  } else {
    checkDocked();
  }

  setInterval(function () {
    if (checkDocked()) return;
    var start = performance.now();
    // eslint-disable-next-line no-debugger
    debugger;
    var elapsed = performance.now() - start;
    if (elapsed > 140) {
      devToolsLatched = true;
      showDevToolsShield(true);
    } else if (!manualShield && !devToolsLatched) {
      showDevToolsShield(false);
    } else if (devToolsLatched && Math.abs(window.outerWidth - window.innerWidth) <= 120 && Math.abs(window.outerHeight - window.innerHeight) <= 160) {
      devToolsLatched = false;
      showDevToolsShield(false);
    }
  }, 1200);
})();
