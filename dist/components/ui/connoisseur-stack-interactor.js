// Connoisseur Stack Interactor Component
// Vanilla JS + GSAP SVG clip-path animation replacing the homepage Work grid

(function () {
  const DEFAULT_ITEMS = [
    {
      num: '01',
      name: 'Suchi Tracker',
      clipId: 'csi-clip-original',
      image: '/assets/suchitracker.png',
      bg: '#f4f7f9',
      href: '/projects.html',
    },
    {
      num: '02',
      name: 'NixKart Commerce',
      clipId: 'csi-clip-hexagons',
      image: '/assets/nixkart.png',
      bg: '#050810',
      href: '/projects.html',
    },
    {
      num: '03',
      name: 'Cyber Security',
      clipId: 'csi-clip-pixels',
      image: '/assets/cybersecurity.png',
      bg: '#050918',
      href: '/projects.html',
    },
  ];

  function svgEl(tag, attrs, children) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const ch of children) {
        if (ch) el.appendChild(ch);
      }
    }
    return el;
  }

  function mount(container, options) {
    if (!container) return null;
    if (typeof container.__csiDestroy === 'function') {
      container.__csiDestroy();
    }

    const opts = options || {};
    const items = opts.items || DEFAULT_ITEMS;
    let activeIndex = Math.max(0, Math.min(items.length - 1, opts.defaultIndex || 0));
    let masterTl = null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const root = document.createElement('div');
    root.className = 'csi-root';

    // Left menu column
    const menuCol = document.createElement('div');
    menuCol.className = 'csi-menu-col';

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Featured projects showcase');
    const ul = document.createElement('ul');
    ul.className = 'csi-list';

    const itemEls = items.map((item, index) => {
      const li = document.createElement('li');
      li.className = 'csi-item' + (index === activeIndex ? ' is-active' : '');
      li.setAttribute('tabindex', '0');
      li.setAttribute('role', 'button');
      li.setAttribute('aria-pressed', String(index === activeIndex));

      const row = document.createElement('div');
      row.className = 'csi-row';

      const numSpan = document.createElement('span');
      numSpan.className = 'csi-num';
      numSpan.textContent = item.num;

      const words = String(item.name || '').trim().split(/\s+/);
      const h2 = document.createElement('h2');
      h2.className = 'csi-title';
      h2.appendChild(document.createTextNode(words[0] || ''));
      if (words.length > 1) {
        h2.appendChild(document.createElement('br'));
        h2.appendChild(document.createTextNode(words.slice(1).join(' ')));
      }

      row.appendChild(numSpan);
      row.appendChild(h2);
      li.appendChild(row);
      ul.appendChild(li);
      return li;
    });

    nav.appendChild(ul);
    menuCol.appendChild(nav);

    const moreLink = document.createElement('a');
    moreLink.className = 'csi-more';
    moreLink.href = '/projects.html';
    moreLink.textContent = 'View All Projects \u2192';
    menuCol.appendChild(moreLink);

    root.appendChild(menuCol);

    // Right clipped SVG column
    const visualCol = document.createElement('div');
    visualCol.className = 'csi-visual-col';

    const glow = document.createElement('div');
    glow.className = 'csi-glow';
    glow.setAttribute('aria-hidden', 'true');
    visualCol.appendChild(glow);

    const originalPaths = [
      'M480.6,235H19.4c-6,0-10.8-4.9-10.8-10.8v-9.5c0-6,4.9-10.8,10.8-10.8h461.1c6,0,10.8,4.9,10.8,10.8v9.5C491.4,230.2,486.6,235,480.6,235z',
      'M483.1,362.4H16.9c-4.6,0-8.3-3.7-8.3-8.3v-1.8c0-4.6,3.7-8.3,8.3-8.3h466.1c4.6,0,8.3,3.7,8.3,8.3v1.8C491.4,358.7,487.7,362.4,483.1,362.4z',
      'M460.3,336.3H39.7c-17.2,0-31.1-13.9-31.1-31.1v-31.5c0-17.2,13.9-31.1,31.1-31.1h420.7c17.2,0,31.1,13.9,31.1,31.1v31.5C491.4,322.4,477.5,336.3,460.3,336.3z',
      'M459.2,196.2H40.8v-35c0-47.5,38.5-86,86-86h246.5c47.5,0,86,38.5,86,86V196.2z',
      'M441.9,424.9H58.1c-9.6,0-17.3-7.8-17.3-17.3v-37.4h418.5v37.4C459.2,417.1,451.5,424.9,441.9,424.9z',
    ].map((d) => svgEl('path', { class: 'path', d }));

    const hexRects = [
      { x: 20, y: 20, width: 200, height: 280, rx: 12 },
      { x: 20, y: 320, width: 200, height: 160, rx: 12 },
      { x: 240, y: 20, width: 240, height: 140, rx: 12 },
      { x: 240, y: 180, width: 110, height: 160, rx: 12 },
      { x: 370, y: 180, width: 110, height: 160, rx: 12 },
      { x: 240, y: 360, width: 240, height: 120, rx: 12 },
    ].map((r) => svgEl('rect', { class: 'path', ...r }));

    const pixelRects = Array.from({ length: 9 }, (_, i) =>
      svgEl('rect', {
        class: 'path',
        x: (i % 3) * 160 + 20,
        y: Math.floor(i / 3) * 160 + 20,
        width: 140,
        height: 140,
        rx: 4,
      })
    );

    const backingRect = svgEl('rect', {
      x: 0,
      y: 0,
      width: 500,
      height: 500,
      fill: items[activeIndex].bg || '#0a0a0a',
    });

    const imageEl = svgEl('image', {
      href: items[activeIndex].image,
      width: 500,
      height: 500,
      preserveAspectRatio: 'xMidYMid slice',
    });

    const mainGroup = svgEl(
      'g',
      { 'clip-path': `url(#${items[activeIndex].clipId})` },
      [backingRect, imageEl]
    );

    const svg = svgEl('svg', { viewBox: '0 0 500 500', class: 'csi-svg' }, [
      svgEl('defs', null, [
        svgEl('clipPath', { id: 'csi-clip-original' }, originalPaths),
        svgEl('clipPath', { id: 'csi-clip-hexagons' }, hexRects),
        svgEl('clipPath', { id: 'csi-clip-pixels' }, pixelRects),
      ]),
      mainGroup,
    ]);

    visualCol.appendChild(svg);
    root.appendChild(visualCol);

    container.innerHTML = '';
    container.appendChild(root);

    function createLoop(index) {
      const item = items[index];
      const selector = root.querySelectorAll(`#${item.clipId} .path`);

      if (masterTl) {
        masterTl.kill();
        masterTl = null;
      }

      backingRect.setAttribute('fill', item.bg || '#0a0a0a');
      imageEl.setAttribute('href', item.image);
      mainGroup.setAttribute('clip-path', `url(#${item.clipId})`);

      if (typeof window.gsap === 'undefined' || !selector.length) return;

      if (reduceMotion) {
        window.gsap.set(selector, { scale: 1, transformOrigin: '50% 50%' });
        return;
      }

      window.gsap.set(selector, { scale: 0, transformOrigin: '50% 50%' });

      const tl = window.gsap.timeline({ repeat: -1, repeatDelay: 1 });
      tl.to(selector, {
        scale: 1,
        duration: 0.8,
        stagger: { amount: 0.4, from: 'random' },
        ease: 'expo.out',
      })
        .to(selector, {
          scale: 1.05,
          duration: 1.5,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
          stagger: { amount: 0.2, from: 'center' },
        })
        .to(selector, {
          scale: 0,
          duration: 0.6,
          stagger: { amount: 0.3, from: 'edges' },
          ease: 'expo.in',
        });

      masterTl = tl;
    }

    function activate(index) {
      if (index === activeIndex) return;
      activeIndex = index;
      itemEls.forEach((el, i) => {
        el.classList.toggle('is-active', i === activeIndex);
        el.setAttribute('aria-pressed', String(i === activeIndex));
      });
      createLoop(activeIndex);
    }

    const listeners = [];
    itemEls.forEach((el, index) => {
      const onEnter = () => activate(index);
      const onClick = () => activate(index);
      const onKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(index);
        }
      };
      el.addEventListener('mouseenter', onEnter);
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKeyDown);
      listeners.push(() => {
        el.removeEventListener('mouseenter', onEnter);
        el.removeEventListener('click', onClick);
        el.removeEventListener('keydown', onKeyDown);
      });
    });

    createLoop(activeIndex);

    const destroy = () => {
      if (masterTl) {
        masterTl.kill();
        masterTl = null;
      }
      listeners.forEach((fn) => fn());
    };

    container.__csiDestroy = destroy;
    return { activate, destroy };
  }

  window.ConnoisseurStackInteractor = {
    mount,
    DEFAULT_ITEMS,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const target = document.getElementById('connoisseur-stack-interactor');
    if (target) mount(target);
  });
})();
