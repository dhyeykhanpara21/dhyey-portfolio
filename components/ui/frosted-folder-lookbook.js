// Frosted Folder Lookbook Component
// Vanilla JavaScript implementation of the interactive translucent folder & lookbook spread

(function () {
  const DEFAULT_SHEETS = [
    {
      image: '/assets/services/fullstack.jpg',
      alt: 'Dark glass monolith and modular components representing Full-Stack Development',
      code: 'SVC 01',
      title: 'Full-Stack Dev',
      detail: 'React, Django & Node.js',
    },
    {
      image: '/assets/services/uiux.jpg',
      alt: 'Layered frosted glass interface cards representing UI/UX Design',
      code: 'SVC 02',
      title: 'UI/UX Design',
      detail: 'Design systems & flows',
    },
    {
      image: '/assets/services/cloud.jpg',
      alt: 'Interconnected translucent cloud cubes representing Cloud Solutions',
      code: 'SVC 03',
      title: 'Cloud Solutions',
      detail: 'AWS, GCP & scaling',
    },
    {
      image: '/assets/services/devsecops.jpg',
      alt: 'Server blades and pipeline rings representing DevSecOps Automation',
      code: 'SVC 04',
      title: 'DevSecOps',
      detail: 'Docker, CI/CD & Linux',
    },
    {
      image: '/assets/services/security.jpg',
      alt: 'Obsidian and glass shield prism representing App Security',
      code: 'SVC 05',
      title: 'App Security',
      detail: 'Audits, auth & ML defense',
    },
  ];

  const ASPECT = 0.75;
  const SPINE = 0.07;
  const HINT_H = 26;
  const PRINT_RATIO = 1.36;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  const PAPER = [
    { dx: 0.05, dy: -0.04, w: 0.9, h: 0.955, r: -1.6 },
    { dx: 0.062, dy: 0.004, w: 0.94, h: 0.93, r: 1.1 },
    { dx: 0.055, dy: 0.036, w: 0.86, h: 0.96, r: -0.5 },
  ];

  const STACK = [
    { dx: -0.025, r: -2.4 },
    { dx: 0.025, r: 1.4 },
    { dx: -0.01, r: -0.8 },
    { dx: 0.015, r: 0.7 },
    { dx: -0.005, r: 1.9 },
  ];

  const SPREAD_R = [-3, 1.6, -1.4, 2.8, -1.8];

  function layoutFor(W, H, n) {
    const compact = W < 700;
    const g = compact ? 12 : W < 1100 ? 40 : 56;
    const vp = compact ? 12 : 28;
    const cy = (H - vp - HINT_H) / 2;
    const areaH = cy * 2 - vp * 2;
    const fh = Math.max(
      120,
      Math.round(
        compact
          ? Math.min(areaH / 1.14, (W - g * 2) / 1.1 / ASPECT)
          : Math.min(areaH / 1.3, H * 0.66, (W / 2 - g) / 1.23 / ASPECT)
      )
    );
    const fw = Math.round(fh * ASPECT);
    const closed = { x: W / 2 - fw / 2, y: cy - fh / 2 };

    const cols = compact ? 2 : Math.max(1, n);
    const rows = Math.ceil(Math.max(1, n) / cols);
    const gap = compact ? 10 : Math.max(12, Math.round(fw * 0.06));
    const turn = Math.sin(((compact ? 1.5 : 3) * Math.PI) / 180) * (PRINT_RATIO / 2);
    const compactHBound = rows > 2
      ? (areaH * 0.96 - gap * (rows - 1)) / rows / PRINT_RATIO
      : (fh * 1.1 - gap * (rows - 1)) / rows / PRINT_RATIO;
    const pw = Math.floor(
      Math.min(
        (W - g * 2 - gap * (cols - 1)) / (cols + turn * 2),
        fw * 0.66,
        compact ? compactHBound : fw
      )
    );
    const ph = Math.round(pw * PRINT_RATIO);

    const cards = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const inRow = Math.min(cols, n - r * cols);
      cards.push({
        x: W / 2 + (c - (inRow - 1) / 2) * (pw + gap),
        y: cy + (r - (rows - 1) / 2) * (ph + gap),
        r: compact ? SPREAD_R[i % SPREAD_R.length] * 0.5 : SPREAD_R[i % SPREAD_R.length],
      });
    }

    const bcW = fw * (compact ? 0.24 : 0.27);
    const jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * 0.415 };
    const hintTop = H - vp - HINT_H;
    const rest = compact
      ? n > 4
        ? { x: W - g - bcW * 0.55, y: hintTop - bcW * 0.22, r: -16 }
        : { x: W / 2 + fw * 0.3, y: closed.y + fh + (hintTop - closed.y - fh) * 0.52, r: -16 }
      : { x: jaw.x + fw * 0.43 + bcW * 0.92, y: closed.y + fh * 0.97, r: 18 };
    const via = compact
      ? { x: jaw.x + bcW * 0.55, y: jaw.y + (rest.y - jaw.y) * 0.35 }
      : { x: jaw.x + (rest.x - jaw.x) * 0.85, y: jaw.y };

    return { W, H, compact, g, vp, cy, fw, fh, closed, pw, ph, gap, cards, n, bcW, jaw, rest, via };
  }

  function restState(n, open) {
    const v = open ? 1 : 0;
    return {
      cover: v,
      vc: 0,
      clip: v,
      vk: 0,
      prints: Array.from({ length: n }, () => v),
      vp: Array.from({ length: n }, () => 0),
    };
  }

  function step(S, open, ms) {
    const n = S.prints.length;
    let left = Math.min(ms, 100) / 1000;
    while (left > 1e-6) {
      const dt = Math.min(left, 0.008);
      left -= dt;

      const clipTo = open || S.cover > 0.02 ? 1 : 0;
      S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt;
      S.clip += S.vk * dt;

      let home = true;
      for (let i = 0; i < n; i++) {
        if (S.prints[i] > 0.06) home = false;
      }
      const coverTo = open ? (S.clip > 0.4 || S.cover > 0.001 ? 1.07 : -0.07) : home ? -0.07 : 1.07;
      S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt;
      S.cover += S.vc * dt;
      if (S.cover > 1) {
        S.cover = 1;
        S.vc = S.vc > 0.3 ? -S.vc * 0.3 : 0;
      } else if (S.cover < 0) {
        S.cover = 0;
        S.vc = S.vc < -0.3 ? -S.vc * 0.24 : 0;
      }

      for (let i = 0; i < n; i++) {
        const p = S.prints[i];
        const to = open
          ? (S.cover > 0.56 && (i === n - 1 || S.prints[i + 1] > 0.2)) || p > 0.02
            ? 1
            : 0
          : i === 0 || S.prints[i - 1] < 0.8 || p < 0.98
            ? 0
            : 1;
        S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt;
        S.prints[i] = p + S.vp[i] * dt;
      }
    }

    const goal = open ? 1 : 0;
    let still = Math.abs(S.clip - goal) < 0.002 && Math.abs(S.vk) < 0.02 && S.cover === goal && S.vc === 0;
    for (let i = 0; i < n; i++) {
      if (Math.abs(S.prints[i] - goal) > 0.002 || Math.abs(S.vp[i]) > 0.02) still = false;
    }
    if (still) {
      S.clip = goal;
      S.vk = 0;
      for (let i = 0; i < n; i++) {
        S.prints[i] = goal;
        S.vp[i] = 0;
      }
    }
    return still;
  }

  function pose(L, S, lift) {
    const angle = clamp01(S.cover) * 180;
    const cos = Math.cos((angle * Math.PI) / 180);
    const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos);
    const bx = L.W / 2 - (leftEdge + L.fw) / 2;
    const by = L.closed.y;

    const prints = [];
    for (let i = 0; i < L.n; i++) {
      const k = STACK[i % STACK.length];
      const p = S.prints[i];
      const pc = clamp01(p);
      const hx = bx + L.fw * (0.535 + k.dx);
      const hy = by + L.fh * (0.04 + i * 0.012) + L.ph / 2 - lift * (1 - clamp01(S.cover * 6)) * (0.06 + 0.012 * i) * L.fh;
      const c = L.cards[i];
      const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1);
      prints.push({
        x: hx + (c.x - hx) * p,
        y: hy + (c.y - hy) * p,
        r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI),
        p,
      });
    }

    const u = Math.max(0, Math.min(1.02, S.clip));
    const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x;
    const jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y;

    return {
      bx,
      by,
      angle,
      front: angle < 90,
      flash: Math.sin((angle * Math.PI) / 180) * 0.2,
      clip: { x: jx, y: jy, r: L.rest.r * u },
      prints,
    };
  }

  function svgEl(tag, attrs, children) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      }
    }
    if (children) {
      for (const ch of children) {
        if (typeof ch === 'string') el.appendChild(document.createTextNode(ch));
        else if (ch) el.appendChild(ch);
      }
    }
    return el;
  }

  let uidSeq = 0;

  function mount(container, options) {
    if (!container) return null;
    if (typeof container.__fflDestroy === 'function') {
      container.__fflDestroy();
    }

    const opts = options || {};
    const title = opts.title !== undefined ? opts.title : 'Services';
    const subtitle = opts.subtitle !== undefined ? opts.subtitle : 'Full-Stack \u00b7 Cloud \u00b7 Security';
    const line = opts.line !== undefined ? opts.line : 'Dhyey Khanpara \u00b7 2026';
    const footer = opts.footer !== undefined ? opts.footer : 'Available for work';
    const wordmark = opts.wordmark !== undefined ? opts.wordmark : 'Dhyey';
    const sheets = (opts.sheets || DEFAULT_SHEETS).slice(0, 5);
    const n = sheets.length;
    const openLabel = opts.openLabel || 'Scroll to open';
    const closeLabel = opts.closeLabel || 'Scroll to close';
    const tint = opts.tint || '#62c8d4';
    const paper = opts.paper || '#f3f7f9';
    const background = opts.background || '#000000';
    const defaultOpen = Boolean(opts.defaultOpen);
    const onOpenChange = typeof opts.onOpenChange === 'function' ? opts.onOpenChange : null;
    const height = opts.height || 'clamp(560px, 84svh, 760px)';
    const className = opts.className || '';
    const uid = 'ffl' + (++uidSeq);

    const root = document.createElement('div');
    root.className = 'ffl-root' + (defaultOpen ? ' ffl-open' : '') + (className ? ' ' + className : '');
    root.style.setProperty('--ffl-bg', background);
    root.style.setProperty('--ffl-tint', tint);
    root.style.setProperty('--ffl-paper', paper);
    root.style.setProperty('--ffl-t', '12px');
    root.style.setProperty('--ffl-s', '8px');
    root.style.setProperty('--ffl-c', '11px');
    root.style.setProperty('--ffl-m', '8px');
    root.style.setProperty('--ffl-lx', '50%');
    root.style.setProperty('--ffl-ly', '38%');
    root.style.setProperty('--ffl-fl', '0');
    root.style.height = height;
    root.style.minHeight = height;

    const glow = document.createElement('div');
    glow.className = 'ffl-glow';
    glow.setAttribute('aria-hidden', 'true');
    root.appendChild(glow);

    const rig = document.createElement('div');
    rig.className = 'ffl-rig';
    rig.style.visibility = 'hidden';
    root.appendChild(rig);

    const shell = document.createElement('div');
    shell.className = 'ffl-shell';
    rig.appendChild(shell);

    const back = document.createElement('div');
    back.className = 'ffl-back';
    back.setAttribute('aria-hidden', 'true');
    shell.appendChild(back);

    const tab = document.createElement('div');
    tab.className = 'ffl-tab';
    tab.setAttribute('aria-hidden', 'true');
    tab.style.display = 'none';
    shell.appendChild(tab);

    PAPER.forEach((k, i) => {
      const p = document.createElement('div');
      p.className = 'ffl-paper' + (i === PAPER.length - 1 ? ' ffl-ruled' : '');
      p.setAttribute('aria-hidden', 'true');
      p.style.left = ((0.5 + k.dx - k.w / 2) * 100).toFixed(2) + '%';
      p.style.top = ((0.5 + k.dy - k.h / 2) * 100).toFixed(2) + '%';
      p.style.width = (k.w * 100).toFixed(2) + '%';
      p.style.height = (k.h * 100).toFixed(2) + '%';
      p.style.transform = 'rotate(' + k.r + 'deg)';
      shell.appendChild(p);
    });

    const state = {
      L: null,
      S: restState(n, defaultOpen),
      open: defaultOpen,
      raf: 0,
      last: 0,
      reduced: false,
      mx: 0,
      my: 0,
      tx: 0,
      ty: 0,
      vx: 0,
      vy: 0,
      hover: 0,
      lift: 0,
      vl: 0,
    };

    const sheetEls = sheets.map((sh) => {
      const el = document.createElement('div');
      el.className = 'ffl-sheet';
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', (sh.code ? sh.code + ': ' : '') + sh.title);
      el.setAttribute('aria-hidden', String(!state.open));

      const inner = document.createElement('div');
      inner.className = 'ffl-in';

      const photo = document.createElement('div');
      photo.className = 'ffl-photo';
      const img = document.createElement('img');
      img.src = sh.image;
      img.alt = sh.alt || sh.title;
      img.width = 502;
      img.height = 759;
      img.decoding = 'async';
      img.draggable = false;
      img.style.maxWidth = 'none';
      photo.appendChild(img);
      inner.appendChild(photo);

      const cap = document.createElement('div');
      cap.className = 'ffl-cap';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'ffl-name';
      nameSpan.textContent = sh.title;
      cap.appendChild(nameSpan);

      if (sh.code) {
        const codeSpan = document.createElement('span');
        codeSpan.className = 'ffl-code';
        codeSpan.textContent = sh.code;
        cap.appendChild(codeSpan);
      } else {
        cap.appendChild(document.createElement('span'));
      }

      if (sh.detail) {
        const detSpan = document.createElement('span');
        detSpan.className = 'ffl-det';
        detSpan.textContent = sh.detail;
        cap.appendChild(detSpan);
      }

      inner.appendChild(cap);
      el.appendChild(inner);
      shell.appendChild(el);
      return el;
    });

    const cover = document.createElement('div');
    cover.className = 'ffl-cover';
    cover.style.left = SPINE * 100 + '%';
    cover.style.transformOrigin = '0 50%';
    shell.appendChild(cover);

    const sheen = document.createElement('div');
    sheen.className = 'ffl-sheen';
    sheen.setAttribute('aria-hidden', 'true');
    cover.appendChild(sheen);

    const face = document.createElement('div');
    face.className = 'ffl-face';
    cover.appendChild(face);

    const head = document.createElement('div');
    head.className = 'ffl-head';
    const h2 = document.createElement('h2');
    h2.className = 'ffl-title';
    h2.textContent = title;
    head.appendChild(h2);
    if (subtitle) {
      const subP = document.createElement('p');
      subP.textContent = subtitle;
      head.appendChild(subP);
    }
    if (line) {
      const lineP = document.createElement('p');
      lineP.textContent = line;
      head.appendChild(lineP);
    }
    face.appendChild(head);

    const foot = document.createElement('div');
    foot.className = 'ffl-foot';
    if (footer) {
      const footP = document.createElement('p');
      footP.textContent = footer;
      foot.appendChild(footP);
    } else {
      foot.appendChild(document.createElement('span'));
    }

    let lightEl = null;
    if (wordmark) {
      lightEl = svgEl('feDistantLight', { azimuth: '235', elevation: '44' });
      const markSvg = svgEl(
        'svg',
        { class: 'ffl-mark', viewBox: '0 0 300 84', role: 'img', 'aria-label': wordmark },
        [
          svgEl('defs', null, [
            svgEl(
              'linearGradient',
              { id: uid + 'c', x1: '0', y1: '0', x2: '0', y2: '1' },
              [
                svgEl('stop', { offset: '0', 'stop-color': '#ffffff' }),
                svgEl('stop', { offset: '.42', 'stop-color': '#a9c3ca' }),
                svgEl('stop', { offset: '.56', 'stop-color': '#f4fdff' }),
                svgEl('stop', { offset: '1', 'stop-color': '#7fa3ad' }),
              ]
            ),
            svgEl(
              'filter',
              { id: uid + 'f', x: '-8%', y: '-30%', width: '116%', height: '160%', colorInterpolationFilters: 'sRGB' },
              [
                svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.016 0.03', numOctaves: '2', seed: '4', result: 'n' }),
                svgEl('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '16', xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }),
                svgEl('feGaussianBlur', { in: 'd', stdDeviation: '1.5', result: 'b' }),
                svgEl('feColorMatrix', { in: 'b', type: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6', result: 'goo' }),
                svgEl('feGaussianBlur', { in: 'goo', stdDeviation: '1.6', result: 'h' }),
                svgEl(
                  'feSpecularLighting',
                  { in: 'h', surfaceScale: '4', specularConstant: '1.25', specularExponent: '18', lightingColor: '#ffffff', result: 's' },
                  [lightEl]
                ),
                svgEl('feComposite', { in: 's', in2: 'goo', operator: 'in', result: 'sp' }),
                svgEl('feComposite', { in: 'goo', in2: 'sp', operator: 'arithmetic', k1: '0', k2: '0.78', k3: '0.7', k4: '0' }),
              ]
            ),
          ]),
          svgEl(
            'text',
            {
              x: '150',
              y: '60',
              'text-anchor': 'middle',
              textLength: '220',
              lengthAdjust: 'spacingAndGlyphs',
              'font-family': "'Arial Black','Helvetica Neue',Impact,system-ui,sans-serif",
              'font-weight': '900',
              'font-style': 'italic',
              'font-size': '56',
              fill: 'none',
              stroke: 'url(#' + uid + 'c)',
              'stroke-width': '3.6',
              'stroke-linejoin': 'round',
              filter: 'url(#' + uid + 'f)',
            },
            [wordmark]
          ),
        ]
      );
      foot.appendChild(markSvg);
    }
    face.appendChild(foot);

    const gradEl = svgEl(
      'linearGradient',
      { id: uid + 'p', x1: '0', y1: '0', x2: '1', y2: '0', gradientTransform: 'rotate(18 .5 .5)' },
      [
        svgEl('stop', { offset: '0', 'stop-color': '#8fa1a6' }),
        svgEl('stop', { offset: '.3', 'stop-color': '#f6fbfc' }),
        svgEl('stop', { offset: '.5', 'stop-color': '#7c8d92' }),
        svgEl('stop', { offset: '.72', 'stop-color': '#eef6f7' }),
        svgEl('stop', { offset: '1', 'stop-color': '#6d7d82' }),
      ]
    );
    const pclipSvg = svgEl('svg', { class: 'ffl-pclip', viewBox: '0 0 24 94', 'aria-hidden': 'true' }, [
      svgEl('defs', null, [gradEl]),
      svgEl('path', {
        d: 'M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30',
        fill: 'none',
        stroke: 'url(#' + uid + 'p)',
        'stroke-width': '2.1',
        'stroke-linecap': 'round',
      }),
    ]);
    face.appendChild(pclipSvg);

    const spine = document.createElement('div');
    spine.className = 'ffl-spine';
    spine.style.width = SPINE * 100 + '%';
    spine.setAttribute('aria-hidden', 'true');
    shell.appendChild(spine);

    const glossEl = svgEl('rect', { x: '86', y: '5', width: '9', height: '54', fill: 'url(#' + uid + 'g)' });
    const bclipSvg = svgEl('svg', { class: 'ffl-bclip', viewBox: '0 0 120 64', 'aria-hidden': 'true' }, [
      svgEl('defs', null, [
        svgEl('linearGradient', { id: uid + 'w', x1: '0', y1: '0', x2: '0', y2: '1' }, [
          svgEl('stop', { offset: '0', 'stop-color': '#f3f8f9' }),
          svgEl('stop', { offset: '.5', 'stop-color': '#8b9a9f' }),
          svgEl('stop', { offset: '1', 'stop-color': '#dfe9eb' }),
        ]),
        svgEl('linearGradient', { id: uid + 'b', x1: '0', y1: '0', x2: '1', y2: '0' }, [
          svgEl('stop', { offset: '0', 'stop-color': '#2c3134' }),
          svgEl('stop', { offset: '.35', 'stop-color': '#0c0e0f' }),
          svgEl('stop', { offset: '1', 'stop-color': '#1b1f21' }),
        ]),
        svgEl('linearGradient', { id: uid + 'g', x1: '0', y1: '0', x2: '1', y2: '0' }, [
          svgEl('stop', { offset: '0', 'stop-color': '#ffffff', 'stop-opacity': '0' }),
          svgEl('stop', { offset: '.5', 'stop-color': '#ffffff', 'stop-opacity': '.5' }),
          svgEl('stop', { offset: '1', 'stop-color': '#ffffff', 'stop-opacity': '0' }),
        ]),
        svgEl('clipPath', { id: uid + 'k' }, [
          svgEl('path', { d: 'M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z' }),
        ]),
      ]),
      svgEl('path', {
        d: 'M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49',
        fill: 'none',
        stroke: 'url(#' + uid + 'w)',
        'stroke-width': '2.6',
        'stroke-linecap': 'round',
      }),
      svgEl('path', { d: 'M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z', fill: 'url(#' + uid + 'b)' }),
      svgEl('g', { 'clip-path': 'url(#' + uid + 'k)' }, [glossEl]),
      svgEl('path', { d: 'M76 5v54', stroke: '#3b4246', 'stroke-width': '1.4' }),
    ]);
    bclipSvg.style.transformOrigin = '80% 50%';
    shell.appendChild(bclipSvg);

    const hintEl = document.createElement('div');
    hintEl.className = 'ffl-hint';
    hintEl.style.bottom = '18px';
    hintEl.style.height = HINT_H + 'px';
    hintEl.setAttribute('aria-live', 'polite');
    const hintDot = document.createElement('i');
    hintDot.setAttribute('aria-hidden', 'true');
    const hintText = document.createTextNode(state.open ? closeLabel : openLabel);
    hintEl.appendChild(hintDot);
    hintEl.appendChild(hintText);
    root.appendChild(hintEl);

    container.innerHTML = '';
    container.appendChild(root);

    function paint() {
      const lay = state.L;
      if (!lay) return;
      const P = pose(lay, state.S, state.lift);
      const amp = 10 - 7.5 * (P.angle / 180);
      shell.style.transformOrigin = (lay.W / 2 - P.bx).toFixed(1) + 'px ' + (lay.cy - P.by).toFixed(1) + 'px';
      shell.style.transform =
        'translate3d(' +
        P.bx.toFixed(2) +
        'px,' +
        P.by.toFixed(2) +
        'px,0) rotateX(' +
        (-state.ty * amp).toFixed(3) +
        'deg) rotateY(' +
        (state.tx * amp).toFixed(3) +
        'deg)';
      shell.style.setProperty('--ffl-lx', (50 + state.tx * 40).toFixed(1) + '%');
      shell.style.setProperty('--ffl-ly', (38 + state.ty * 34).toFixed(1) + '%');
      shell.style.setProperty('--ffl-fl', P.flash.toFixed(3));
      cover.style.transform = 'rotateY(' + (-P.angle).toFixed(2) + 'deg)';
      face.style.opacity = P.front ? '1' : '0';

      for (let i = 0; i < P.prints.length; i++) {
        const el = sheetEls[i];
        if (!el) continue;
        const q = P.prints[i];
        const deep = (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + i * 0.2);
        el.style.transform =
          'translate3d(' +
          (q.x - lay.pw / 2 - P.bx - state.tx * deep).toFixed(2) +
          'px,' +
          (q.y - lay.ph / 2 - P.by - state.ty * deep).toFixed(2) +
          'px,0) rotate(' +
          q.r.toFixed(3) +
          'deg)';
        el.style.zIndex = P.front ? '2' : '6';
      }

      bclipSvg.style.transform =
        'translate3d(' +
        (P.clip.x - lay.jaw.x - (P.bx - lay.closed.x)).toFixed(2) +
        'px,' +
        (P.clip.y - lay.jaw.y).toFixed(2) +
        'px,0) rotate(' +
        P.clip.r.toFixed(2) +
        'deg)';

      gradEl.setAttribute('gradientTransform', 'rotate(' + (18 + state.tx * 50 + state.ty * 24).toFixed(1) + ' .5 .5)');
      if (lightEl) lightEl.setAttribute('azimuth', (235 + state.tx * 70).toFixed(1));
      glossEl.setAttribute('x', (86 + state.tx * 9).toFixed(1));
    }

    function applyLayout(lay) {
      state.L = lay;
      if (state.S.prints.length !== n) state.S = restState(n, state.open);

      const fw = lay.fw;
      const fh = lay.fh;
      const pw = lay.pw;
      const pcH = fh * 0.17;
      const bcW = lay.bcW;

      root.classList.toggle('ffl-compact', lay.compact);
      root.style.setProperty('--ffl-t', Math.max(11, Math.min(19, fw * 0.031)).toFixed(2) + 'px');
      root.style.setProperty('--ffl-s', Math.max(7, Math.min(10.5, fw * 0.0165)).toFixed(2) + 'px');
      root.style.setProperty('--ffl-c', (lay.compact ? Math.max(8, Math.min(11.5, pw * 0.068)) : Math.max(9.5, Math.min(13, pw * 0.056))).toFixed(2) + 'px');
      root.style.setProperty('--ffl-m', Math.max(5, Math.round(pw * 0.048)) + 'px');

      shell.style.width = fw + 'px';
      shell.style.height = fh + 'px';
      tab.style.display = !lay.compact ? 'block' : 'none';

      sheetEls.forEach((el) => {
        el.style.width = pw + 'px';
        el.style.height = lay.ph + 'px';
      });

      pclipSvg.setAttribute('width', String(pcH * (24 / 94)));
      pclipSvg.setAttribute('height', String(pcH));
      pclipSvg.style.top = (-pcH * 0.13) + 'px';

      bclipSvg.setAttribute('width', String(bcW));
      bclipSvg.setAttribute('height', String(bcW * (64 / 120)));
      bclipSvg.style.marginLeft = (fw - bcW * (104 / 120)) + 'px';
      bclipSvg.style.marginTop = (fh * 0.415 - bcW * (32 / 120)) + 'px';

      hintEl.style.bottom = lay.vp + 'px';
      rig.style.visibility = 'visible';
      paint();
      updateFromScroll();
    }

    function kick() {
      if (state.raf) return;
      state.last = 0;
      const tick = () => {
        const now = performance.now();
        const dt = state.last ? Math.min(100, now - state.last) : 16;
        state.last = now;
        let still = true;
        if (state.reduced) {
          state.S = restState(state.S.prints.length, state.open);
          state.tx = state.ty = state.vx = state.vy = state.lift = state.vl = 0;
        } else {
          still = step(state.S, state.open, dt);
          let left = dt / 1000;
          while (left > 1e-6) {
            const h = Math.min(left, 0.008);
            left -= h;
            state.vx += ((state.mx - state.tx) * 70 - state.vx * 11.5) * h;
            state.tx += state.vx * h;
            state.vy += ((state.my - state.ty) * 70 - state.vy * 11.5) * h;
            state.ty += state.vy * h;
            state.vl += ((state.hover - state.lift) * 150 - state.vl * 14) * h;
            state.lift += state.vl * h;
          }
          if (
            Math.abs(state.mx - state.tx) > 0.002 ||
            Math.abs(state.my - state.ty) > 0.002 ||
            Math.abs(state.vx) > 0.01 ||
            Math.abs(state.vy) > 0.01
          ) {
            still = false;
          }
          if (Math.abs(state.hover - state.lift) > 0.003 || Math.abs(state.vl) > 0.01) {
            still = false;
          }
        }
        paint();
        state.raf = still ? 0 : requestAnimationFrame(tick);
      };
      state.raf = requestAnimationFrame(tick);
    }

    function toggle(next) {
      const to = next === undefined ? !state.open : Boolean(next);
      if (to === state.open) return;
      state.open = to;
      if (to) state.hover = 0;
      root.classList.toggle('ffl-open', to);
      hintText.nodeValue = to ? closeLabel : openLabel;
      sheetEls.forEach((el) => el.setAttribute('aria-hidden', String(!to)));
      if (onOpenChange) onOpenChange(to);
      kick();
    }

    function updateFromScroll() {
      const track = container.closest('.frosted-folder-section') || container.parentElement || root;
      const r = track.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (!state.open) {
        if (r.top <= vh * 0.32 && r.bottom >= vh * 0.78) {
          toggle(true);
        }
      } else if (r.top > vh * 0.44 || r.bottom < vh * 0.66) {
        toggle(false);
      }
    }

    const onPointerMove = (e) => {
      if (e.pointerType !== 'mouse' || state.reduced) return;
      const r = root.getBoundingClientRect();
      state.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      state.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };

    const onPointerLeave = () => {
      state.mx = 0;
      state.my = 0;
      state.hover = 0;
      kick();
    };

    const onShellEnter = (e) => {
      if (e.pointerType !== 'mouse' || state.reduced) return;
      state.hover = state.open ? 0 : 1;
      kick();
    };

    const onShellLeave = (e) => {
      if (e.pointerType !== 'mouse' || state.reduced) return;
      state.hover = 0;
      kick();
    };

    const onScroll = () => updateFromScroll();

    root.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerleave', onPointerLeave);
    shell.addEventListener('pointerenter', onShellEnter);
    shell.addEventListener('pointerleave', onShellLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    state.reduced = mq.matches;
    const onMq = () => {
      state.reduced = mq.matches;
      kick();
    };
    mq.addEventListener('change', onMq);

    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      if (r.width < 10 || r.height < 10) return;
      applyLayout(layoutFor(r.width, r.height, n));
    });
    ro.observe(root);

    const destroy = () => {
      ro.disconnect();
      mq.removeEventListener('change', onMq);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
      shell.removeEventListener('pointerenter', onShellEnter);
      shell.removeEventListener('pointerleave', onShellLeave);
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    };

    container.__fflDestroy = destroy;
    return { toggle, destroy };
  }

  window.FrostedFolderLookbook = {
    mount,
    DEFAULT_SHEETS,
    layoutFor,
    step,
    pose,
    restState,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const autoTarget = document.getElementById('frosted-folder-lookbook');
    if (autoTarget) {
      mount(autoTarget);
    }
  });
})();
