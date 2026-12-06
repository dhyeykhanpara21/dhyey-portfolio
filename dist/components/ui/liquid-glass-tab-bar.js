// Liquid Glass Tab Bar Component
// Enhances the existing floating .sidebar navigation with damped-spring Liquid Glass lens physics

(function () {
  // Damped spring curve: ~14% overshoot, peak at 0.33 s (matches liquid-glass-tab-bar.tsx)
  const z = 0.53;
  const wn = 11.1;
  const wd = wn * Math.sqrt(1 - z * z);
  const k = z / Math.sqrt(1 - z * z);
  const springCurve = (t) =>
    t <= 0 ? 0 : 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + k * Math.sin(wd * t));

  function enhanceSidebar(sidebar) {
    if (!sidebar || sidebar.__lgtInit) return null;
    sidebar.__lgtInit = true;
    sidebar.classList.add('lgt-sidebar');

    const items = [...sidebar.querySelectorAll('.sidebar-item')];
    if (!items.length) return null;

    const lens = document.createElement('div');
    lens.className = 'lgt-lens';
    lens.setAttribute('aria-hidden', 'true');

    const clip = document.createElement('div');
    clip.className = 'lgt-lens-clip';

    const fringe = document.createElement('div');
    fringe.className = 'lgt-lens-fringe';

    const glow = document.createElement('div');
    glow.className = 'lgt-lens-glow';

    const rim = document.createElement('div');
    rim.className = 'lgt-lens-rim';

    clip.appendChild(fringe);
    clip.appendChild(glow);
    clip.appendChild(rim);
    lens.appendChild(clip);
    sidebar.insertBefore(lens, sidebar.firstChild);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeItem = items.find((el) => el.classList.contains('active')) || items[0];
    let targetItem = activeItem;
    let curY = activeItem.offsetTop;
    let curH = activeItem.offsetHeight || 42;
    let raf = 0;

    function applyGeometry(y, h) {
      lens.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      lens.style.height = `${h.toFixed(2)}px`;
    }

    function setFocusedClass(item) {
      items.forEach((el) => el.classList.toggle('lgt-focused', el === item));
    }

    function springTo(item, immediate) {
      if (!item) return;
      targetItem = item;
      setFocusedClass(item);

      const toY = item.offsetTop;
      const toH = item.offsetHeight || 42;

      cancelAnimationFrame(raf);
      raf = 0;

      if (immediate || reduceMotion.matches) {
        curY = toY;
        curH = toH;
        applyGeometry(curY, curH);
        lens.classList.add('lgt-ready');
        return;
      }

      const fromY = curY;
      const fromH = curH;
      const t0 = performance.now();

      const tick = (now) => {
        const t = (now - t0) / 1000;
        const p = t > 1.2 ? 1 : springCurve(t);
        curY = fromY + (toY - fromY) * p;
        curH = fromH + (toH - fromH) * p;
        applyGeometry(curY, curH);
        if (p !== 1) {
          raf = requestAnimationFrame(tick);
        } else {
          raf = 0;
        }
      };

      lens.classList.add('lgt-ready');
      raf = requestAnimationFrame(tick);
    }

    items.forEach((item) => {
      item.addEventListener('pointerenter', () => {
        sidebar.classList.add('lgt-hovering');
        springTo(item, false);
      });
      item.addEventListener('focus', () => {
        sidebar.classList.add('lgt-hovering');
        springTo(item, false);
      });
    });

    sidebar.addEventListener('pointerleave', () => {
      sidebar.classList.remove('lgt-hovering');
      activeItem = items.find((el) => el.classList.contains('active')) || activeItem;
      springTo(activeItem, false);
    });

    const ro = new ResizeObserver(() => {
      activeItem = items.find((el) => el.classList.contains('active')) || activeItem;
      const focusTarget = sidebar.classList.contains('lgt-hovering') ? targetItem : activeItem;
      springTo(focusTarget, true);
    });
    ro.observe(sidebar);

    requestAnimationFrame(() => springTo(activeItem, true));

    return {
      select: (index) => {
        const next = items[Math.max(0, Math.min(items.length - 1, index))];
        if (next) springTo(next, false);
      },
      destroy: () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      },
    };
  }

  window.LiquidGlassTabBar = {
    enhanceSidebar,
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('aside.sidebar').forEach(enhanceSidebar);
  });
})();
