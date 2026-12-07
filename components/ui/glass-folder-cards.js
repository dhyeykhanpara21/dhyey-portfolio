// Glass Folder Cards Component
// Vanilla JS procedural liquid-art generator + interactive frosted folder cards

(function () {
  const ART_PRESETS = {
    aurora: {
      style: 'streak',
      colors: ['#f4efe9', '#e9c2b8', '#c2433f', '#2a1e2a', '#22395e', '#6f97c2', '#e5edf4'],
      scale: 0.7,
      warp: 1.4,
      angle: -0.62,
      gloss: 0.18,
      veins: 0,
    },
    ember: {
      style: 'marble',
      colors: ['#07090c', '#16252c', '#3d5f68', '#1a1416', '#a3201a', '#ef4a2b', '#ff8a5c'],
      scale: 0.62,
      warp: 3.2,
      angle: -0.5,
      gloss: 0.55,
      veins: 0.6,
    },
    dusk: {
      style: 'marble',
      colors: ['#120c18', '#3e2850', '#8f6c9c', '#2b1a24', '#b3502f', '#eab08a', '#fbe7d2'],
      scale: 0.75,
      warp: 3.6,
      angle: 0.8,
      gloss: 0.5,
      veins: 0.5,
    },
    glacier: {
      style: 'streak',
      colors: ['#f7f8fa', '#d9e2ea', '#9fb4c7', '#e8edf2', '#bccbd8', '#ffffff'],
      scale: 0.7,
      warp: 1.6,
      angle: 0.35,
      gloss: 0.25,
      veins: 0,
    },
    verdant: {
      style: 'marble',
      colors: ['#070b08', '#173024', '#4f7a5a', '#141812', '#a7843a', '#e9cf87', '#fbf3d6'],
      scale: 0.7,
      warp: 3.4,
      angle: 2.1,
      gloss: 0.5,
      veins: 0.5,
    },
  };

  function hexToRgb(hex) {
    let h = String(hex).trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function makeFbm(seed) {
    const r = rng(seed);
    const perm = new Uint8Array(512);
    const grad = new Float32Array(512);
    const p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = p[i];
      p[i] = p[j];
      p[j] = t;
    }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    for (let i = 0; i < 256; i++) {
      const a = r() * Math.PI * 2;
      grad[i * 2] = Math.cos(a);
      grad[i * 2 + 1] = Math.sin(a);
    }

    const noise = (x, y) => {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const xf = x - xi;
      const yf = y - yi;
      const X = xi & 255;
      const Y = yi & 255;
      const h00 = perm[X + perm[Y]] * 2;
      const h10 = perm[X + 1 + perm[Y]] * 2;
      const h01 = perm[X + perm[Y + 1]] * 2;
      const h11 = perm[X + 1 + perm[Y + 1]] * 2;
      const d00 = grad[h00] * xf + grad[h00 + 1] * yf;
      const d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
      const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1);
      const d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
      const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    };

    return (x, y, octaves) => {
      let sum = 0;
      let amp = 0.5;
      for (let i = 0; i < octaves; i++) {
        sum += amp * noise(x, y);
        const nx = 1.6 * x + 1.2 * y + 7.1;
        y = -1.2 * x + 1.6 * y + 3.3;
        x = nx;
        amp *= 0.5;
      }
      return sum;
    };
  }

  function createArtJob(width, height, recipe, seed) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const colors = recipe.colors && recipe.colors.length >= 2 ? recipe.colors : ['#111111', '#eeeeee'];
    const stops = colors.map((c, i) => ({ t: i / (colors.length - 1), c: hexToRgb(c) }));
    const scale = recipe.scale ?? 0.7;
    const warp = recipe.warp ?? 3;
    const gloss = recipe.gloss ?? 0.4;
    const veins = recipe.veins ?? 0;
    const streak = recipe.style === 'streak';
    const fbm = makeFbm(seed * 977 + 13);
    const r = rng(seed + 1);
    const ox = r() * 50;
    const oy = r() * 50;
    const angle = (recipe.angle ?? 0) + (r() - 0.5) * 0.5;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const m = Math.min(w, h);
    const gw = Math.ceil(w / 2) + 3;
    const gh = Math.ceil(h / 2) + 3;
    const G = new Float32Array(gw * gh);
    const GQ = new Float32Array(gw * gh);
    const F = new Float32Array(w * h);
    const Q = new Float32Array(w * h);
    const pixels = new Uint8ClampedArray(w * h * 4);
    let row = 0;

    const field = (gy) => {
      for (let gx = 0; gx < gw; gx++) {
        const u = ((gx - 1) * 2 - w / 2) / m;
        const v = ((gy - 1) * 2 - h / 2) / m;
        let px = (u * ca - v * sa) * scale;
        let py = (u * sa + v * ca) * scale;
        if (streak) {
          px *= 0.14;
          py *= 2.2;
        }
        px += ox;
        py += oy;
        const qx = fbm(px, py, 3);
        const qy = fbm(px + 5.2, py + 1.3, 3);
        const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3);
        const ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
        G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
        GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
      }
    };

    const upsample = () => {
      const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16;
      const T = new Float32Array(w * gh);
      for (let gy = 0; gy < gh; gy++) {
        const rOff = gy * gw;
        for (let x = 0; x < w; x++) {
          const c = (x >> 1) + 1;
          T[gy * w + x] = x & 1 ? cr(G[rOff + c - 1], G[rOff + c], G[rOff + c + 1], G[rOff + c + 2]) : G[rOff + c];
        }
      }
      for (let y = 0; y < h; y++) {
        const c = (y >> 1) + 1;
        for (let x = 0; x < w; x++) {
          F[y * w + x] =
            y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
          const gx = (x >> 1) + 1;
          const q0 = GQ[c * gw + gx];
          const qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0;
          const q1 = y & 1 ? (x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx]) : qx;
          Q[y * w + x] = (qx + q1) / 2;
        }
      }
    };

    const colorize = () => {
      const sample = [];
      const stride = Math.max(1, Math.floor(F.length / 4096));
      for (let i = 0; i < F.length; i += stride) sample.push(F[i]);
      sample.sort((a, b) => a - b);
      const lo = sample[Math.floor(sample.length * 0.02)];
      const hi = sample[Math.floor(sample.length * 0.98)];
      const k = 1 / (hi - lo || 1);
      const lx = -0.55;
      const ly = -0.65;
      const lz = 0.52;
      const slope = k * m * 0.012;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          let t = (F[i] - lo) * k;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          let j = 1;
          while (j < stops.length - 1 && stops[j].t < t) j++;
          const a = stops[j - 1];
          const b = stops[j];
          let f = (t - a.t) / (b.t - a.t || 1);
          f = f < 0 ? 0 : f > 1 ? 1 : f;
          f = f * f * (3 - 2 * f);
          const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope;
          const gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
          const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
          const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255;
          const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24);
          const vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
          const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
          pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec;
          pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec;
          pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec;
          pixels[i * 4 + 3] = 255;
        }
      }
    };

    const step = (rows) => {
      if (row >= gh) return true;
      const end = Math.min(gh, row + Math.max(1, rows));
      while (row < end) field(row++);
      if (row < gh) return false;
      upsample();
      colorize();
      return true;
    };

    return { width: w, height: h, pixels, step };
  }

  function fanSlot(index, count) {
    return count <= 1 ? 0 : (index / (count - 1)) * 2 - 1;
  }

  const artCache = new Map();
  const queue = [];
  let pumping = false;

  function pump() {
    if (pumping) return;
    pumping = true;
    const tick = () => {
      const until = performance.now() + 7;
      while (queue.length && performance.now() < until) {
        const head = queue[0];
        if (head.job.step(4)) {
          queue.shift();
          const c = document.createElement('canvas');
          c.width = head.job.width;
          c.height = head.job.height;
          const ctx = c.getContext('2d');
          if (ctx) ctx.putImageData(new ImageData(head.job.pixels, c.width, c.height), 0, 0);
          head.done(c);
        }
      }
      if (queue.length) requestAnimationFrame(tick);
      else pumping = false;
    };
    requestAnimationFrame(tick);
  }

  function paint(recipe, seed, w, h, priority) {
    const key = JSON.stringify([recipe, seed, w, h]);
    let p = artCache.get(key);
    if (!p) {
      p = new Promise((done) => {
        let at = queue.length;
        while (at > 1 && queue[at - 1].priority > priority) at--;
        queue.splice(at, 0, { job: createArtJob(w, h, recipe, seed), priority, done });
        pump();
      });
      artCache.set(key, p);
    }
    return p;
  }

  const W = 340;
  const H = 272;
  const HEADROOM = 54;
  const FRONT_TOP = 74;
  const FRONT_H = H - FRONT_TOP;
  const SHEET_W = 272;
  const SHEET_H = 184;
  const MAX_VISIBLE = 4;

  const BACK_PATH =
    'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
  const FRONT_PATH =
    'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 ' +
    (FRONT_H - 22) +
    'A22 22 0 0 1 318 ' +
    FRONT_H +
    'L22 ' +
    FRONT_H +
    'A22 22 0 0 1 0 ' +
    (FRONT_H - 22) +
    'Z';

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

  let uidSeq = 0;

  function createFolder(options) {
    const opts = options || {};
    const uid = 'gf' + (++uidSeq);
    const label = opts.label || 'Certificates';
    const files = Array.isArray(opts.files) ? opts.files : [];
    const totalCount = opts.totalCount !== undefined ? opts.totalCount : files.length;
    const metaLine = opts.meta !== undefined ? opts.meta : totalCount + (totalCount === 1 ? ' badge' : ' badges');
    const tone = opts.tone || 'dark';
    const art = opts.art || 'aurora';
    const seed = opts.seed !== undefined ? opts.seed : 3;
    const labelPlacement = opts.labelPlacement || 'bottom-left';
    const width = opts.width || 300;
    const appear = opts.appear !== false;
    const appearDelay = opts.appearDelay || 0;
    const action = opts.action || 'more';
    const menuList = opts.menu || [];
    const onOpenChange = typeof opts.onOpenChange === 'function' ? opts.onOpenChange : null;
    const onFileSelect = typeof opts.onFileSelect === 'function' ? opts.onFileSelect : null;

    let isOpen = Boolean(opts.defaultOpen);
    let menuOpen = false;
    const k = width / W;
    const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    const density = Math.min(1.5, Math.max(1, dpr)) * k;

    const root = document.createElement('div');
    root.className = 'gf-root' + (opts.className ? ' ' + opts.className : '');
    root.dataset.tone = tone;
    root.dataset.place = labelPlacement;
    if (isOpen) root.dataset.open = '';
    if (!appear) root.dataset.entered = '';
    root.style.width = width + 'px';
    root.style.height = (H + HEADROOM) * k + 'px';

    const stage = document.createElement('div');
    stage.className = 'gf-stage';
    stage.style.transform = `translateY(${HEADROOM * k}px) scale(${k})`;
    root.appendChild(stage);

    const tilt = document.createElement('div');
    tilt.className = 'gf-tilt';
    stage.appendChild(tilt);

    const shadow = document.createElement('div');
    shadow.className = 'gf-shadow';
    shadow.setAttribute('aria-hidden', 'true');
    tilt.appendChild(shadow);

    // Back panel + generated art canvas
    const back = document.createElement('div');
    back.className = 'gf-back';
    back.style.clipPath = `path('${BACK_PATH}')`;
    back.setAttribute('aria-hidden', 'true');

    if (art !== 'none') {
      const recipe = typeof art === 'string' ? ART_PRESETS[art] || ART_PRESETS.aurora : art;
      const canvas = document.createElement('canvas');
      canvas.className = 'gf-art';
      canvas.width = Math.round((W + 24) * density);
      canvas.height = Math.round((H + 24) * density);
      canvas.style.width = W + 24 + 'px';
      canvas.style.height = H + 24 + 'px';
      back.appendChild(canvas);
      paint(recipe, seed, canvas.width, canvas.height, 0).then((src) => {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.drawImage(src, 0, 0);
        canvas.dataset.ready = '';
      });
    }

    const backSheen = document.createElement('div');
    backSheen.className = 'gf-back-sheen';
    back.appendChild(backSheen);
    tilt.appendChild(back);

    const backRim = svgEl('svg', { class: 'gf-rim gf-back-rim', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, [
      svgEl('path', { d: BACK_PATH }),
    ]);
    tilt.appendChild(backRim);

    // Front frosted panel
    const front = document.createElement('div');
    front.className = 'gf-front';
    front.style.clipPath = `path('${FRONT_PATH}')`;

    const tint = document.createElement('div');
    tint.className = 'gf-tint';
    tint.setAttribute('aria-hidden', 'true');
    front.appendChild(tint);

    const spec = document.createElement('div');
    spec.className = 'gf-spec';
    spec.setAttribute('aria-hidden', 'true');
    front.appendChild(spec);

    const frontRim = svgEl(
      'svg',
      { class: 'gf-rim gf-front-rim', viewBox: `0 0 ${W} ${FRONT_H}`, 'aria-hidden': 'true' },
      [
        svgEl('defs', null, [
          svgEl('linearGradient', { id: 'gf-rim-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' }, [
            svgEl('stop', { offset: '0', 'stop-color': '#fff', 'stop-opacity': '0.95' }),
            svgEl('stop', { offset: '0.35', 'stop-color': '#fff', 'stop-opacity': '0.35' }),
            svgEl('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '0.12' }),
          ]),
        ]),
        svgEl('path', { d: FRONT_PATH, stroke: `url(#gf-rim-${uid})` }),
      ]
    );
    front.appendChild(frontRim);

    const hitBtn = document.createElement('button');
    hitBtn.type = 'button';
    hitBtn.className = 'gf-hit';
    hitBtn.setAttribute('aria-expanded', String(isOpen));
    hitBtn.setAttribute('aria-label', (isOpen ? 'Close ' : 'Open ') + label + ', ' + metaLine);
    front.appendChild(hitBtn);

    const labelBox = document.createElement('div');
    labelBox.className = 'gf-label';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'gf-title';
    titleSpan.textContent = label;
    const metaSpan = document.createElement('span');
    metaSpan.className = 'gf-meta';
    metaSpan.textContent = metaLine;
    labelBox.appendChild(titleSpan);
    labelBox.appendChild(metaSpan);
    front.appendChild(labelBox);
    tilt.appendChild(front);

    // Certificate sheets inside the pocket
    const filesWrap = document.createElement('div');
    filesWrap.className = 'gf-files';
    filesWrap.setAttribute('role', 'list');
    filesWrap.setAttribute('aria-label', label + ' certificates');
    if (!isOpen) filesWrap.toggleAttribute('inert', true);

    const visible = files.slice(0, MAX_VISIBLE);
    visible.forEach((file, v) => {
      const slot = fanSlot(v, visible.length);
      const jitter = rng(hashString(file.name) + v);

      const slotDiv = document.createElement('div');
      slotDiv.setAttribute('role', 'listitem');
      slotDiv.className = 'gf-sheet-slot';

      const el = document.createElement(file.href ? 'a' : 'button');
      el.className = 'gf-sheet' + (file.image ? ' gf-sheet--art gf-sheet--badge' : '');
      if (file.href) {
        el.href = file.href;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      } else {
        el.type = 'button';
      }
      el.style.setProperty('--gf-slot', String(slot));
      el.style.setProperty('--gf-depth', String(visible.length - 1 - v));
      el.style.setProperty('--gf-jx', ((jitter() - 0.5) * 10).toFixed(2) + 'px');
      el.style.setProperty('--gf-jr', ((jitter() - 0.5) * 3.2).toFixed(2) + 'deg');
      el.style.zIndex = String(v + 1);

      if (file.image) {
        const img = document.createElement('img');
        img.className = 'gf-sheet-art';
        img.src = file.image;
        img.alt = file.name;
        img.width = SHEET_W;
        img.height = SHEET_H;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        el.appendChild(img);
      } else {
        const lines = document.createElement('span');
        lines.className = 'gf-lines';
        lines.setAttribute('aria-hidden', 'true');
        lines.innerHTML =
          '<i style="width:86%"></i><i style="width:92%"></i><i style="width:64%"></i><i style="width:88%"></i><i style="width:42%"></i>';
        el.appendChild(lines);
      }

      const head = document.createElement('span');
      head.className = 'gf-sheet-head';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'gf-sheet-name';
      nameSpan.textContent = file.name;
      head.appendChild(nameSpan);
      if (file.meta) {
        const mSpan = document.createElement('span');
        mSpan.className = 'gf-sheet-meta';
        mSpan.textContent = file.meta;
        head.appendChild(mSpan);
      }
      el.appendChild(head);

      el.addEventListener('click', (e) => {
        if (onFileSelect) onFileSelect(file, v, e);
      });

      slotDiv.appendChild(el);
      filesWrap.appendChild(slotDiv);
    });
    tilt.appendChild(filesWrap);

    let keyBtn = null;
    let menuDiv = null;
    if (action !== 'none') {
      keyBtn = document.createElement('button');
      keyBtn.type = 'button';
      keyBtn.className = 'gf-key gf-key--more';
      keyBtn.setAttribute('aria-label', 'Options for ' + label);
      keyBtn.setAttribute('aria-haspopup', 'menu');
      keyBtn.setAttribute('aria-expanded', 'false');
      keyBtn.setAttribute('aria-controls', 'gf-menu-' + uid);
      keyBtn.innerHTML =
        '<svg class="gf-glyph gf-glyph--more" viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1.5" width="8" height="9" rx="3.4" /><rect x="11" y="1.5" width="8" height="9" rx="3.4" /><rect x="21" y="1.5" width="8" height="9" rx="3.4" /></svg>';
      tilt.appendChild(keyBtn);

      menuDiv = document.createElement('div');
      menuDiv.id = 'gf-menu-' + uid;
      menuDiv.className = 'gf-menu';
      menuDiv.setAttribute('role', 'menu');
      menuDiv.setAttribute('aria-label', label + ' options');

      const allMenuItems = [
        { label: () => (isOpen ? 'Close folder' : 'Open folder'), onSelect: () => setOpen(!isOpen) },
        ...menuList,
      ];

      allMenuItems.forEach((m) => {
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.setAttribute('role', 'menuitem');
        mBtn.className = 'gf-menu-item';
        mBtn.disabled = true;
        mBtn.textContent = typeof m.label === 'function' ? m.label() : m.label;
        mBtn._dynLabel = typeof m.label === 'function' ? m.label : null;
        mBtn.addEventListener('click', () => {
          setMenuOpen(false);
          if (m.onSelect) m.onSelect();
        });
        menuDiv.appendChild(mBtn);
      });
      tilt.appendChild(menuDiv);
    }

    function setMenuOpen(next) {
      menuOpen = next;
      if (!menuDiv || !keyBtn) return;
      keyBtn.setAttribute('aria-expanded', String(menuOpen));
      if (menuOpen) {
        menuDiv.dataset.open = '';
      } else {
        delete menuDiv.dataset.open;
      }
      menuDiv.querySelectorAll('[role=menuitem]').forEach((b) => {
        b.disabled = !menuOpen;
        if (b._dynLabel) b.textContent = b._dynLabel();
      });
    }

    function setOpen(next, silent) {
      if (next === isOpen) return;
      isOpen = next;
      if (isOpen) root.dataset.open = '';
      else delete root.dataset.open;
      hitBtn.setAttribute('aria-expanded', String(isOpen));
      hitBtn.setAttribute('aria-label', (isOpen ? 'Close ' : 'Open ') + label + ', ' + metaLine);
      filesWrap.toggleAttribute('inert', !isOpen);
      if (menuDiv) {
        menuDiv.querySelectorAll('[role=menuitem]').forEach((b) => {
          if (b._dynLabel) b.textContent = b._dynLabel();
        });
      }
      if (!silent && onOpenChange) onOpenChange(isOpen);
    }

    hitBtn.addEventListener('click', () => {
      setMenuOpen(false);
      setOpen(!isOpen);
    });

    if (keyBtn) {
      keyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!menuOpen);
      });
    }

    // Mouse parallax sheen
    let raf = 0;
    let px = 0;
    let py = 0;
    const writePointer = () => {
      raf = 0;
      root.style.setProperty('--gf-px', px.toFixed(3));
      root.style.setProperty('--gf-py', py.toFixed(3));
    };
    root.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      filesWrap.toggleAttribute('inert', false);
    });
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = root.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(writePointer);
    });
    root.addEventListener('pointerleave', () => {
      px = 0;
      py = 0;
      if (!raf) raf = requestAnimationFrame(writePointer);
      filesWrap.toggleAttribute('inert', !isOpen);
    });

    // Outside click & Escape for open menu
    document.addEventListener('pointerdown', (e) => {
      if (menuOpen && !menuDiv.contains(e.target) && !keyBtn.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    // Assemble entrance
    if (appear && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((en) => en.isIntersecting)) return;
          io.disconnect();
          setTimeout(() => {
            root.dataset.entered = '';
          }, appearDelay);
        },
        { threshold: 0.15 }
      );
      io.observe(root);
    } else {
      root.dataset.entered = '';
    }

    return {
      el: root,
      setOpen,
      isOpen: () => isOpen,
    };
  }

  window.GlassFolderCards = {
    createFolder,
    ART_PRESETS,
  };
})();
