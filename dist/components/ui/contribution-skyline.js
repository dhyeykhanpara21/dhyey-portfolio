// Contribution Skyline Component
// Vanilla JavaScript implementation of the interactive 2D heat map / 3D isometric skyline

(function () {
  const DAY_MS = 86400000;
  const WAVE = 0.42;
  const YAW_3D = Math.PI / 4;
  const ELEV_3D = (34 * Math.PI) / 180;
  const YAW_RANGE = [(8 * Math.PI) / 180, (82 * Math.PI) / 180];
  const ELEV_RANGE = [(18 * Math.PI) / 180, (62 * Math.PI) / 180];
  const FG_FALLBACK = [255, 255, 255];
  const BG_FALLBACK = [10, 10, 10];

  const PALETTES = {
    github: { light: ['#c6e48b', '#7bc96f', '#239a3b', '#196127'], dark: ['#0e4429', '#006d32', '#26a641', '#39d353'] },
    halloween: { light: ['#ffee4a', '#ffc501', '#fe9600', '#b33c00'], dark: ['#631c03', '#bd561d', '#fa7a18', '#fddf68'] },
    ocean: { light: ['#b8e3f5', '#6ec3eb', '#2a8fd1', '#0b4f8a'], dark: ['#0c2d4a', '#12508a', '#2a88d8', '#7cc7ff'] },
    ember: { light: ['#fde2c4', '#fbad6e', '#f06b3a', '#b3261e'], dark: ['#4a1a10', '#8f2f16', '#e0572a', '#ffa46b'] },
    grape: { light: ['#e4d4fb', '#b794f4', '#805ad5', '#44337a'], dark: ['#2d1f4f', '#553c9a', '#8b5cf6', '#c4b5fd'] },
    mono: { light: ['#d4d4d4', '#a3a3a3', '#525252', '#171717'], dark: ['#333333', '#5c5c5c', '#a3a3a3', '#fafafa'] },
  };

  const clamp01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = (x) => {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const smoothstep = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  const toKey = (ms) => new Date(ms).toISOString().slice(0, 10);

  const dayMs = (v) => {
    if (typeof v === 'number') return Math.floor(v / DAY_MS) * DAY_MS;
    if (typeof v === 'string') {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
      if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
      v = new Date(v);
    }
    return Date.UTC(v.getFullYear(), v.getMonth(), v.getDate());
  };

  const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Deterministic calendar-day contribution generator: past days stay fixed by date,
  // and each new day from Dec 4, 2026 onward adds positive contributions so total and streak grow daily.
  const dateHash = (dayNum, seed) => {
    let a = (dayNum * 374761393 + seed * 668265263) >>> 0;
    a = Math.imul(a ^ (a >>> 13), 1274126177) >>> 0;
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  };

  const countForDay = (ms, seed, streakAnchorMs) => {
    const dayNum = Math.floor(ms / DAY_MS);
    const r1 = dateHash(dayNum, seed);
    const r2 = dateHash(dayNum + 997, seed);
    const r3 = dateHash(dayNum + 4999, seed);
    const dow = new Date(ms).getUTCDay();
    const weekend = dow === 0 || dow === 6;

    // Ongoing daily streak window: always active & large enough that daily total grows day by day
    if (ms >= streakAnchorMs) {
      return 8 + Math.floor(r1 * 7) + (r2 > 0.75 ? Math.floor(r3 * 6) : 0);
    }

    // Light baseline in early Dec 2025 so rolling week transitions stay monotonic
    if (ms < Date.UTC(2025, 11, 21)) {
      return r1 < 0.25 ? 1 : 0;
    }

    // Seasonal waves across the year
    const yearPhase = ((dayNum % 365) / 365) * Math.PI * 2;
    const wave = 0.5 + 0.5 * Math.sin(yearPhase * 3 + seed);
    const pActive = Math.min(0.9, (weekend ? 0.28 : 0.58) + wave * 0.25);
    if (r1 >= pActive) return 0;

    let count = 1 + Math.floor(-Math.log(Math.max(0.01, 1 - r2)) * (1.5 + wave * 5.5) * (weekend ? 0.55 : 1));
    if (r3 < 0.015) count += 14 + Math.floor(r2 * 20);
    return count;
  };

  const generateContributions = (endMs, seed = 7, days = 371) => {
    const startMs = endMs - (days - 1) * DAY_MS;
    const streakAnchorMs = Date.UTC(2026, 11, 4);
    const out = [];
    for (let i = 0; i < days; i++) {
      const ms = startMs + i * DAY_MS;
      out.push({ date: toKey(ms), count: countForDay(ms, seed, streakAnchorMs) });
    }
    return out;
  };

  const levelOf = (count, busy) => (count <= 0 ? 0 : busy <= 0 ? 4 : 1 + Math.min(3, Math.floor((count / busy) * 4)));

  const buildGrid = (data, endMs, weekStart = 0) => {
    const counts = new Map();
    for (const d of data) {
      if (!d || typeof d.date !== 'string') continue;
      const ms = dayMs(d.date);
      const c = Number(d.count);
      if (!Number.isFinite(ms) || !(c > 0) || !Number.isFinite(c)) continue;
      const k = toKey(ms);
      counts.set(k, (counts.get(k) || 0) + c);
    }
    let start = endMs - 364 * DAY_MS;
    start -= ((new Date(start).getUTCDay() - weekStart + 7) % 7) * DAY_MS;
    const cells = [];
    for (let ms = start, i = 0; ms <= endMs; ms += DAY_MS, i++) {
      const date = toKey(ms);
      cells.push({ date, count: counts.get(date) || 0, level: 0, week: Math.floor(i / 7), day: i % 7 });
    }
    const nz = cells.map((c) => c.count).filter((c) => c > 0).sort((a, b) => a - b);
    const busy = nz.length ? nz[Math.floor(0.95 * (nz.length - 1))] : 0;
    for (const c of cells) c.level = levelOf(c.count, busy);
    return { cells, weeks: cells.length ? cells[cells.length - 1].week + 1 : 0, max: nz.length ? nz[nz.length - 1] : 0 };
  };

  const computeStats = (cells) => {
    let total = 0;
    let best = 0;
    let bestDate = null;
    let run = 0;
    let runStart = null;
    let longest = { days: 0, start: null, end: null };
    for (const c of cells) {
      total += c.count;
      if (c.count > best) {
        best = c.count;
        bestDate = c.date;
      }
      if (c.count > 0) {
        if (run === 0) runStart = c.date;
        run++;
        if (run > longest.days) longest = { days: run, start: runStart, end: c.date };
      } else {
        run = 0;
      }
    }
    let j = cells.length - 1;
    if (j >= 0 && cells[j].count === 0) j--;
    const endAt = j;
    while (j >= 0 && cells[j].count > 0) j--;
    const days = endAt - j;
    const current = days > 0 ? { days, start: cells[j + 1].date, end: cells[endAt].date } : { days: 0, start: null, end: null };
    return {
      total,
      first: cells.length ? cells[0].date : null,
      last: cells.length ? cells[cells.length - 1].date : null,
      busiest: { count: best, date: bestDate },
      longest,
      current,
    };
  };

  const monthLabels = (cells, weeks, locale = 'en-US') => {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
    const out = [];
    let prev = -1;
    for (let w = 0; w < weeks; w++) {
      const c = cells[w * 7];
      if (!c) break;
      const m = +c.date.slice(5, 7);
      if (m !== prev) out.push({ week: w, label: fmt.format(dayMs(c.date)) });
      prev = m;
    }
    if (out.length > 1 && out[1].week - out[0].week < 3) out.shift();
    return out;
  };

  const barHeight = (count, max, scale = 1) =>
    count > 0 && max > 0 ? 0.4 + Math.pow(count / max, 0.85) * 7.2 * scale : 0.2;

  const riseAt = (t, week, weeks, day) => {
    const d = (weeks > 1 ? week / (weeks - 1) : 0) * 0.36 + (day / 6) * 0.06;
    return easeOutCubic((t - d) / (1 - WAVE));
  };

  const camera = (e, dYaw = 0, dElev = 0) => {
    const yaw = Math.min(YAW_RANGE[1], Math.max(0, lerp(0, YAW_3D + dYaw, e)));
    const elev = lerp(Math.PI / 2, Math.min(ELEV_RANGE[1], Math.max(ELEV_RANGE[0], ELEV_3D + dElev)), e);
    return { cs: Math.cos(yaw), sn: Math.sin(yaw), se: Math.sin(elev), ce: Math.cos(elev) };
  };

  const project = (c, x, y, z) => [x * c.cs - y * c.sn, (x * c.sn + y * c.cs) * c.se - z * c.ce];
  const mixRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const luminance = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

  const resolvePalette = (p, dark) => {
    const mode = dark ? 'dark' : 'light';
    let pick;
    if (Array.isArray(p)) pick = p;
    else if (typeof p === 'object' && p) pick = dark ? p.dark : p.light;
    else if (PALETTES[p]) pick = PALETTES[p][mode];
    else pick = PALETTES.github[mode];
    const base = PALETTES.github[mode];
    return [0, 1, 2, 3].map((i) => pick[i] || pick[pick.length - 1] || base[i]);
  };

  let probe = null;
  const toRGB = (color, fallback) => {
    if (!probe) {
      const c = document.createElement('canvas');
      c.width = c.height = 1;
      probe = c.getContext('2d', { willReadFrequently: true });
    }
    if (!probe) return fallback;
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = 'rgba(0,0,0,0)';
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    if (d[3] < 8) return fallback;
    return [d[0], d[1], d[2]];
  };

  const rgbString = (r, g, b) => 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';

  const pointInQuad = (p, o, x, y) => {
    let sign = 0;
    for (let k = 0; k < 4; k++) {
      const ax = p[o + k * 2];
      const ay = p[o + k * 2 + 1];
      const bx = p[o + ((k + 1) % 4) * 2];
      const by = p[o + ((k + 1) % 4) * 2 + 1];
      const cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      if (Math.abs(cross) < 1e-9) continue;
      const s = cross > 0 ? 1 : -1;
      if (sign === 0) sign = s;
      else if (s !== sign) return false;
    }
    return sign !== 0;
  };

  const quadPath = (ctx, p, o, r) => {
    if (r < 0.3) {
      ctx.moveTo(p[o], p[o + 1]);
      ctx.lineTo(p[o + 2], p[o + 3]);
      ctx.lineTo(p[o + 4], p[o + 5]);
      ctx.lineTo(p[o + 6], p[o + 7]);
      ctx.closePath();
      return;
    }
    ctx.moveTo((p[o + 6] + p[o]) / 2, (p[o + 7] + p[o + 1]) / 2);
    for (let k = 0; k < 4; k++) {
      const b = (k + 1) % 4;
      ctx.arcTo(p[o + k * 2], p[o + k * 2 + 1], p[o + b * 2], p[o + b * 2 + 1], r);
    }
    ctx.closePath();
  };

  const GRID_ICON =
    '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
    '<rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" fill="currentColor" />' +
    '<rect x="9" y="1.5" width="5.5" height="5.5" rx="1" fill="currentColor" />' +
    '<rect x="1.5" y="9" width="5.5" height="5.5" rx="1" fill="currentColor" />' +
    '<rect x="9" y="9" width="5.5" height="5.5" rx="1" fill="currentColor" />' +
    '</svg>';

  const CUBE_ICON =
    '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
    '<path d="M8 1.2 14.2 4.6v6.8L8 14.8 1.8 11.4V4.6Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />' +
    '<path d="M1.8 4.6 8 8l6.2-3.4M8 8v6.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />' +
    '</svg>';

  class ContributionSkyline {
    constructor(container, options = {}) {
      this.container = container;
      this.opts = {
        data: options.data || null,
        endDate: options.endDate || null,
        defaultView: options.defaultView || '3d',
        palette: options.palette || 'github',
        unit: options.unit || 'contribution',
        unitPlural: options.unitPlural || null,
        heightScale: options.heightScale ?? 1,
        duration: options.duration ?? 1300,
        weekStart: options.weekStart ?? 0,
        orbit: options.orbit !== false,
        showStats: options.showStats !== false,
        showLegend: options.showLegend !== false,
        showToggle: options.showToggle !== false,
        locale: options.locale || 'en-US',
        seed: options.seed ?? 7,
        onCellClick: options.onCellClick || null,
      };

      this.view = this.opts.defaultView;
      this.legendLevel = -1;
      this.activeIdx = -1;
      this.width = 0;
      this.plural = this.opts.unitPlural || this.opts.unit + 's';
      this.nf = new Intl.NumberFormat(this.opts.locale);
      this.df = new Intl.DateTimeFormat(this.opts.locale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
      this.dfy = new Intl.DateTimeFormat(this.opts.locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
      this.dfl = new Intl.DateTimeFormat(this.opts.locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

      this.buildModel();
      this.render();
      this.mountEngine();
    }

    noun(n) {
      return n === 1 ? this.opts.unit : this.plural;
    }

    range(a, b, withYear = false) {
      if (!a || !b) return '—';
      const f = withYear ? this.dfy : this.df;
      return f.format(dayMs(a)) + ' — ' + f.format(dayMs(b));
    }

    buildModel() {
      const endKey = this.opts.endDate == null ? null : dayMs(this.opts.endDate);
      const dates = (this.opts.data || []).map((d) => dayMs(d.date)).filter(Number.isFinite);
      const end = endKey ?? (dates.length ? Math.max(...dates) : dayMs(new Date()));
      const days = this.opts.data || generateContributions(end, this.opts.seed);
      const grid = buildGrid(days, end, this.opts.weekStart);
      this.model = {
        ...grid,
        stats: computeStats(grid.cells),
        months: monthLabels(grid.cells, grid.weeks, this.opts.locale),
      };
    }

    statCornerHTML(stat, align) {
      if (align === 'end') {
        return `
          <div class="cs-stat-grid align-end">
            <div class="cs-stat-label align-end">${stat.label}</div>
            <div></div>
            <div class="cs-stat-value" data-stat-accent>${stat.value}</div>
            <div class="cs-stat-meta">
              <div class="cs-stat-unit">${stat.unit}</div>
              <div class="cs-stat-sub">${stat.sub}</div>
            </div>
          </div>`;
      }
      return `
        <div class="cs-stat-grid align-start">
          <div class="cs-stat-label span-2">${stat.label}</div>
          <div class="cs-stat-value" data-stat-accent>${stat.value}</div>
          <div class="cs-stat-meta">
            <div class="cs-stat-unit">${stat.unit}</div>
            <div class="cs-stat-sub">${stat.sub}</div>
          </div>
        </div>`;
    }

    statStackHTML(stat) {
      return `
        <div class="cs-stat-stack">
          <div class="cs-stat-label">${stat.label}</div>
          <div class="cs-stat-stack-row">
            <span class="cs-stat-stack-val" data-stat-accent>${stat.value}</span>
            <span class="cs-stat-stack-unit">${stat.unit}</span>
          </div>
          <div class="cs-stat-stack-sub">${stat.sub}</div>
        </div>`;
    }

    render() {
      const { stats } = this.model;
      const statBlocks = [
        { label: '1 year total', value: this.nf.format(stats.total), unit: this.noun(stats.total), sub: this.range(stats.first, stats.last, true) },
        { label: 'Busiest day', value: this.nf.format(stats.busiest.count), unit: this.noun(stats.busiest.count), sub: stats.busiest.date ? this.df.format(dayMs(stats.busiest.date)) : '—' },
        { label: 'Longest streak', value: this.nf.format(stats.longest.days), unit: stats.longest.days === 1 ? 'day' : 'days', sub: this.range(stats.longest.start, stats.longest.end) },
        { label: 'Current streak', value: this.nf.format(stats.current.days), unit: stats.current.days === 1 ? 'day' : 'days', sub: this.range(stats.current.start, stats.current.end) },
      ];
      const levelNames = ['No ' + this.plural, 'Light', 'Moderate', 'Heavy', 'Heaviest'];

      this.container.innerHTML = `
        <section class="cs-root">
          <header class="cs-header">
            <h3 class="cs-title">
              <span class="cs-title-num">${this.nf.format(stats.total)}</span> ${this.noun(stats.total)} in the last year
            </h3>
            ${
              this.opts.showToggle
                ? `<div role="group" aria-label="Chart view" class="cs-toggle">
                    <span aria-hidden="true" class="cs-toggle-thumb"></span>
                    <button type="button" class="cs-toggle-btn" data-view="2d" aria-label="Flat heat map" title="Flat heat map">${GRID_ICON}</button>
                    <button type="button" class="cs-toggle-btn" data-view="3d" aria-label="3D skyline" title="3D skyline">${CUBE_ICON}</button>
                  </div>`
                : ''
            }
          </header>

          <div class="cs-frame">
            <div class="cs-stage-wrap">
              <div class="cs-stage">
                <canvas class="cs-canvas" tabindex="0" role="img" aria-label="${this.nf.format(stats.total)} ${this.noun(stats.total)} between ${this.range(stats.first, stats.last, true)}. Use arrow keys to explore days."></canvas>
                ${
                  this.opts.showStats
                    ? `<div class="cs-corners-tr">
                        ${this.statCornerHTML(statBlocks[0], 'end')}
                        ${this.statCornerHTML(statBlocks[1], 'end')}
                      </div>
                      <div class="cs-corners-bl">
                        ${this.statCornerHTML(statBlocks[2], 'start')}
                        ${this.statCornerHTML(statBlocks[3], 'start')}
                      </div>`
                    : ''
                }
              </div>

              <div role="tooltip" aria-hidden="true" class="cs-tip">
                <span class="cs-tip-text">&nbsp;</span>
                <span aria-hidden="true" class="cs-tip-arrow"></span>
              </div>
            </div>

            ${
              this.opts.showStats
                ? `<div class="cs-stats-collapse" style="transition-duration: ${this.opts.duration}ms;">
                    <div class="cs-stats-collapse-inner">
                      <div class="cs-stats-row">
                        ${statBlocks.map((b) => this.statStackHTML(b)).join('')}
                      </div>
                    </div>
                  </div>`
                : ''
            }

            <div class="cs-footer">
              <span class="cs-hints">
                <span class="cs-hint-text" data-hint="0">Hover a day for details · arrow keys to explore</span>
                <span class="cs-hint-text" data-hint="1">Drag to orbit · double-click to reset</span>
              </span>
              ${
                this.opts.showLegend
                  ? `<div class="cs-legend">
                      <span class="cs-legend-label-l">Less</span>
                      ${levelNames
                        .map(
                          (name, i) =>
                            `<button type="button" class="cs-swatch" data-level="${i}" aria-label="Highlight ${name.toLowerCase()} days" aria-pressed="false" title="${name}"></button>`
                        )
                        .join('')}
                      <span class="cs-legend-label-r">More</span>
                    </div>`
                  : ''
              }
            </div>
          </div>

          <p aria-live="polite" class="cs-sr-only"></p>
        </section>
      `;

      this.els = {
        root: this.container.querySelector('.cs-root'),
        stage: this.container.querySelector('.cs-stage'),
        canvas: this.container.querySelector('.cs-canvas'),
        tip: this.container.querySelector('.cs-tip'),
        tipText: this.container.querySelector('.cs-tip-text'),
        thumb: this.container.querySelector('.cs-toggle-thumb'),
        toggleBtns: [...this.container.querySelectorAll('.cs-toggle-btn')],
        cornersTr: this.container.querySelector('.cs-corners-tr'),
        cornersBl: this.container.querySelector('.cs-corners-bl'),
        statsCollapse: this.container.querySelector('.cs-stats-collapse'),
        hint0: this.container.querySelector('[data-hint="0"]'),
        hint1: this.container.querySelector('[data-hint="1"]'),
        legend: this.container.querySelector('.cs-legend'),
        swatches: [...this.container.querySelectorAll('.cs-swatch')],
        announce: this.container.querySelector('.cs-sr-only'),
        accents: [...this.container.querySelectorAll('[data-stat-accent]')],
      };

      this.syncUI();
    }

    syncUI() {
      const is3d = this.view === '3d';
      const corners = this.opts.showStats && this.width >= 560;
      const showRow = this.opts.showStats && !(is3d && corners);
      const dur = this.opts.duration;

      if (this.els.thumb) this.els.thumb.classList.toggle('is-3d', is3d);
      this.els.toggleBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.view === this.view));
      });

      if (this.els.cornersTr && this.els.cornersBl) {
        const showCorners = is3d && corners;
        this.els.cornersTr.style.display = corners ? 'flex' : 'none';
        this.els.cornersBl.style.display = corners ? 'flex' : 'none';
        this.els.cornersTr.setAttribute('aria-hidden', String(!showCorners));
        this.els.cornersBl.setAttribute('aria-hidden', String(!showCorners));
        this.els.cornersTr.style.transitionDuration = showCorners ? '600ms' : '300ms';
        this.els.cornersBl.style.transitionDuration = showCorners ? '600ms' : '300ms';
        this.els.cornersTr.style.transitionDelay = showCorners ? Math.round(dur * 0.55) + 'ms' : '0ms';
        this.els.cornersBl.style.transitionDelay = showCorners ? Math.round(dur * 0.65) + 'ms' : '0ms';
        this.els.cornersTr.classList.toggle('is-visible', showCorners);
        this.els.cornersBl.classList.toggle('is-visible', showCorners);

        const bigSize = Math.round(Math.max(30, Math.min(56, this.width * 0.058)));
        this.els.cornersTr.querySelectorAll('[data-stat-accent]').forEach((el) => (el.style.fontSize = bigSize + 'px'));
        this.els.cornersBl.querySelectorAll('[data-stat-accent]').forEach((el) => (el.style.fontSize = bigSize + 'px'));
      }

      if (this.els.statsCollapse) {
        this.els.statsCollapse.setAttribute('aria-hidden', String(!showRow));
        this.els.statsCollapse.classList.toggle('is-open', showRow);
      }

      const showOrbitHint = is3d && this.opts.orbit;
      if (this.els.hint0 && this.els.hint1) {
        this.els.hint0.style.opacity = showOrbitHint ? '0' : '1';
        this.els.hint1.style.opacity = showOrbitHint ? '1' : '0';
      }

      this.els.swatches.forEach((btn, i) => {
        btn.setAttribute('aria-pressed', String(this.legendLevel === i));
      });
    }

    mountEngine() {
      const { root, stage, canvas, tip, tipText } = this.els;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
      let reduced = reduceMq.matches;

      let t = 0;
      let target = 0;
      let entered = false;
      let yaw = 0;
      let elev = 0;
      let yawGoal = 0;
      let elevGoal = 0;

      let W = 0;
      let H2 = 0;
      let H3 = 0;
      let Hmax = 0;
      let lastH = -1;
      let dpr = 1;
      let gutter = 30;
      let labelW = 30;
      let font = '10px sans-serif';

      const col = new Float32Array(15);
      const colGoal = new Float32Array(15);
      let colReady = false;
      let fg = FG_FALLBACK;
      let bg = BG_FALLBACK;

      const m = this.model;
      const n = m.cells.length;
      const weeks = m.weeks;
      const wk = new Float32Array(n);
      const dy = new Float32Array(n);
      const lv = new Uint8Array(n);
      const hgt = new Float32Array(n);
      const zs = new Float32Array(n);
      const hover = new Float32Array(n);
      const dim = new Float32Array(n);
      const polys = new Float32Array(n * 24);
      const faces = new Uint8Array(n);
      const order = Array.from({ length: n }, (_, i) => i);

      for (let i = 0; i < n; i++) {
        const c = m.cells[i];
        wk[i] = c.week;
        dy[i] = c.day;
        lv[i] = c.level;
        hgt[i] = barHeight(c.count, m.max, this.opts.heightScale);
      }

      const wf = new Intl.DateTimeFormat(this.opts.locale, { weekday: 'short', timeZone: 'UTC' });
      const weekdayRows = [];
      for (let d = 0; d < 7 && d < n; d++) {
        const dow = new Date(dayMs(m.cells[d].date)).getUTCDay();
        if (dow === 1 || dow === 3 || dow === 5) weekdayRows.push({ day: d, label: wf.format(dayMs(m.cells[d].date)) });
      }

      let hovered = -1;
      let pinned = -1;
      let activeIdx = -1;
      let tipW = 0;
      let raf = 0;
      let last = 0;

      const retheme = () => {
        const cs = getComputedStyle(root);
        fg = toRGB(cs.color, FG_FALLBACK) || FG_FALLBACK;
        const b = toRGB(cs.backgroundColor, null);
        bg = b || (luminance(fg) > 0.5 ? [10, 10, 10] : BG_FALLBACK);
        const isDark = luminance(bg) < 0.45;
        font = '400 10px ' + (cs.fontFamily || 'sans-serif');
        const pal = resolvePalette(this.opts.palette, isDark);
        const empty = mixRGB(bg, fg, isDark ? 0.11 : 0.075);
        const all = [empty, ...pal.map((c) => toRGB(c, FG_FALLBACK) || FG_FALLBACK)];
        for (let k = 0; k < 5; k++) for (let ch = 0; ch < 3; ch++) colGoal[k * 3 + ch] = all[k][ch];
        if (!colReady || reduced) {
          col.set(colGoal);
          colReady = true;
        }
        ctx.font = font;
        labelW = Math.ceil(Math.max(20, ...weekdayRows.map((r) => ctx.measureText(r.label).width))) + 8;
        const sw = all.map((c) => rgbString(c[0], c[1], c[2]));
        this.els.swatches.forEach((btn, i) => (btn.style.background = sw[i]));
        this.els.accents.forEach((el) => (el.style.color = sw[4]));
      };

      const extent = (cam, e, full) => {
        const w = lerp(0.78, 0.9, e);
        const off = (1 - w) / 2;
        let minx = Infinity;
        let maxx = -Infinity;
        let miny = Infinity;
        let maxy = -Infinity;
        const add = (x, y, z) => {
          const p = project(cam, x, y, z);
          if (p[0] < minx) minx = p[0];
          if (p[0] > maxx) maxx = p[0];
          if (p[1] < miny) miny = p[1];
          if (p[1] > maxy) maxy = p[1];
        };
        for (let i = 0; i < n; i++) {
          const x0 = wk[i] + off;
          const y0 = dy[i] + off;
          const z = full ? hgt[i] * e : zs[i];
          add(x0, y0, z);
          add(x0 + w, y0, z);
          add(x0, y0 + w, z);
          add(x0 + w, y0 + w, 0);
          add(x0, y0 + w, 0);
          add(x0 + w, y0, 0);
        }
        add(0, 7 + 1.5 * e, 0);
        add(weeks, 7 + 1.5 * e, 0);
        return { minx, maxx, miny, maxy };
      };

      const draw = () => {
        if (!W || !n) return;
        const e = easeInOutCubic(t);
        const cam = camera(e, yaw, elev);
        const Hc = lerp(H2, H3, e);
        if (Math.abs(Hc - lastH) > 0.2) {
          stage.style.height = Hc.toFixed(1) + 'px';
          lastH = Hc;
        }
        for (let i = 0; i < n; i++) zs[i] = riseAt(t, wk[i], weeks, dy[i]) * hgt[i];
        const b = extent(cam, e, false);
        const pad = lerp(2, 20, e);
        const left = pad + gutter * (1 - e);
        const top = pad + 20 * (1 - e);
        const aw = W - left - pad;
        const ah = Hc - top - pad;
        const bw = Math.max(1e-6, b.maxx - b.minx);
        const bh = Math.max(1e-6, b.maxy - b.miny);
        const s = Math.min(aw / bw, ah / bh);
        const ox = left + (aw - bw * s) / 2 - b.minx * s;
        const oy = top + (ah - bh * s) / 2 - b.miny * s;
        const { cs, sn, se, ce } = cam;
        const px = (x, y) => ox + (x * cs - y * sn) * s;
        const py = (x, y, z) => oy + ((x * sn + y * cs) * se - z * ce) * s;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, Hmax);

        order.sort((a, c) => (wk[a] + 0.5) * sn + (dy[a] + 0.5) * cs - ((wk[c] + 0.5) * sn + (dy[c] + 0.5) * cs));

        const w = lerp(0.78, 0.9, e);
        const off = (1 - w) / 2;
        const radius = lerp(0.17, 0.03, e) * s;
        const outline = (1 - e) * 0.07;
        const lift = 0.7 * e;
        const ex = col[0];
        const ey = col[1];
        const ez = col[2];

        for (let k = 0; k < n; k++) {
          const i = order[k];
          const x0 = wk[i] + off;
          const y0 = dy[i] + off;
          const x1 = x0 + w;
          const y1 = y0 + w;
          const z = zs[i] + hover[i] * lift;
          const o = i * 24;

          polys[o] = px(x0, y0); polys[o + 1] = py(x0, y0, z);
          polys[o + 2] = px(x1, y0); polys[o + 3] = py(x1, y0, z);
          polys[o + 4] = px(x1, y1); polys[o + 5] = py(x1, y1, z);
          polys[o + 6] = px(x0, y1); polys[o + 7] = py(x0, y1, z);

          polys[o + 8] = px(x0, y1); polys[o + 9] = py(x0, y1, 0);
          polys[o + 10] = px(x1, y1); polys[o + 11] = py(x1, y1, 0);
          polys[o + 12] = polys[o + 4]; polys[o + 13] = polys[o + 5];
          polys[o + 14] = polys[o + 6]; polys[o + 15] = polys[o + 7];

          polys[o + 16] = px(x1, y0); polys[o + 17] = py(x1, y0, 0);
          polys[o + 18] = polys[o + 10]; polys[o + 19] = polys[o + 11];
          polys[o + 20] = polys[o + 4]; polys[o + 21] = polys[o + 5];
          polys[o + 22] = polys[o + 2]; polys[o + 23] = polys[o + 3];

          const tall = z * ce * s;
          let f = 0;
          if (tall > 0.35 && w * cs * s > 0.35) f |= 1;
          if (tall > 0.35 && w * sn * s > 0.35) f |= 2;
          faces[i] = f;

          const L = lv[i] * 3;
          let r = col[L];
          let g = col[L + 1];
          let bl = col[L + 2];
          const d = dim[i];
          if (d > 0.002) {
            r += (ex - r) * 0.72 * d;
            g += (ey - g) * 0.72 * d;
            bl += (ez - bl) * 0.72 * d;
          }
          const hv = hover[i];
          if (hv > 0.002) {
            const mx = 0.16 * hv;
            r += (fg[0] - r) * mx;
            g += (fg[1] - g) * mx;
            bl += (fg[2] - bl) * mx;
          }
          if (f & 1) {
            ctx.beginPath();
            quadPath(ctx, polys, o + 8, 0);
            ctx.fillStyle = rgbString(r * 0.84, g * 0.84, bl * 0.84);
            ctx.fill();
          }
          if (f & 2) {
            ctx.beginPath();
            quadPath(ctx, polys, o + 16, 0);
            ctx.fillStyle = rgbString(r * 0.68, g * 0.68, bl * 0.68);
            ctx.fill();
          }
          ctx.beginPath();
          quadPath(ctx, polys, o, radius);
          ctx.fillStyle = rgbString(r, g, bl);
          ctx.fill();
          if (outline > 0.004) {
            ctx.strokeStyle = 'rgba(' + fg[0] + ',' + fg[1] + ',' + fg[2] + ',' + outline.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
          if (hv > 0.02) {
            ctx.strokeStyle = 'rgba(' + fg[0] + ',' + fg[1] + ',' + fg[2] + ',' + (0.85 * hv).toFixed(3) + ')';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }

        const muted = mixRGB(bg, fg, 0.55);
        ctx.font = font;
        const a2 = 1 - smoothstep(0, 0.4, e);
        const a3 = smoothstep(0.62, 1, e);
        if (a2 > 0.004) {
          ctx.fillStyle = 'rgba(' + Math.round(muted[0]) + ',' + Math.round(muted[1]) + ',' + Math.round(muted[2]) + ',' + a2.toFixed(3) + ')';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          let edge = -Infinity;
          for (const mo of m.months) {
            const x = px(mo.week + off, -0.3);
            const tw = ctx.measureText(mo.label).width;
            if (x < edge || x + tw > W) continue;
            ctx.fillText(mo.label, x, py(mo.week + off, -0.3, 0) - 3);
            edge = x + tw + 6;
          }
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          if (gutter > 0) for (const r of weekdayRows) ctx.fillText(r.label, px(0, r.day + 0.5) - 6, py(0, r.day + 0.5, 0));
        }
        if (a3 > 0.004) {
          ctx.fillStyle = 'rgba(' + Math.round(muted[0]) + ',' + Math.round(muted[1]) + ',' + Math.round(muted[2]) + ',' + a3.toFixed(3) + ')';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          let edge = -Infinity;
          for (const mo of m.months) {
            const x = px(mo.week + 0.5, 7.3);
            const tw = ctx.measureText(mo.label).width;
            if (x < edge || x + tw > W) continue;
            ctx.fillText(mo.label, x, py(mo.week + 0.5, 7.3, 0) + 2);
            edge = x + tw + 10;
          }
        }

        if (activeIdx >= 0 && activeIdx < n) {
          const i = activeIdx;
          const z = zs[i] + hover[i] * lift;
          const tx = px(wk[i] + 0.5, dy[i] + 0.5);
          const ty = Math.min(py(wk[i] + off, dy[i] + off, z), py(wk[i] + off + w, dy[i] + off, z), py(wk[i] + off, dy[i] + off + w, z));
          const half = tipW / 2;
          const cx = Math.min(W - half - 2, Math.max(half + 2, tx));
          tip.style.transform = 'translate(' + (cx - half).toFixed(1) + 'px,' + (ty - 8).toFixed(1) + 'px) translateY(-100%)';
          tip.style.setProperty('--arrow', (tx - cx + half).toFixed(1) + 'px');
        }
      };

      const relayout = () => {
        const w = Math.round(stage.clientWidth);
        if (!w || !n) return;
        W = w;
        gutter = W < 520 ? 0 : labelW;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        const b2 = extent(camera(0), 0, true);
        H2 = 20 + 4 + ((b2.maxy - b2.miny) / (b2.maxx - b2.minx)) * (W - gutter - 4);
        const b3 = extent(camera(1), 1, true);
        const natural = ((b3.maxy - b3.miny) / (b3.maxx - b3.minx)) * (W - 40) + 40;
        H3 = Math.max(Math.min(natural, W * 0.72, 620), Math.min(natural, 240));
        Hmax = Math.ceil(Math.max(H2, H3));
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(Hmax * dpr);
        canvas.style.width = W + 'px';
        canvas.style.height = Hmax + 'px';
        lastH = -1;
        this.width = W;
        this.syncUI();
        draw();
      };

      const tick = (now) => {
        raf = 0;
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        let moving = false;

        if (t !== target) {
          const step = reduced ? 1 : (dt * 1000) / Math.max(1, this.opts.duration);
          t = target > t ? Math.min(target, t + step) : Math.max(target, t - step);
          moving = true;
        }

        const ko = reduced ? 1 : 1 - Math.exp(-dt * 12);
        yaw += (yawGoal - yaw) * ko;
        elev += (elevGoal - elev) * ko;
        if (Math.abs(yawGoal - yaw) > 1e-4 || Math.abs(elevGoal - elev) > 1e-4) moving = true;
        else {
          yaw = yawGoal;
          elev = elevGoal;
        }

        const kc = reduced ? 1 : 1 - Math.exp(-dt * 7);
        for (let k = 0; k < 15; k++) {
          const d = colGoal[k] - col[k];
          if (Math.abs(d) > 0.4) {
            col[k] += d * kc;
            moving = true;
          } else col[k] = colGoal[k];
        }

        const kh = reduced ? 1 : 1 - Math.exp(-dt * 16);
        const kd = reduced ? 1 : 1 - Math.exp(-dt * 10);
        const leg = this.legendLevel;
        for (let i = 0; i < n; i++) {
          const hg = i === activeIdx ? 1 : 0;
          const dg = leg >= 0 && lv[i] !== leg ? 1 : 0;
          const h = hover[i];
          const d = dim[i];
          if (h !== hg) {
            hover[i] = Math.abs(hg - h) < 0.003 ? hg : h + (hg - h) * kh;
            moving = true;
          }
          if (d !== dg) {
            dim[i] = Math.abs(dg - d) < 0.003 ? dg : d + (dg - d) * kd;
            moving = true;
          }
        }

        draw();
        if (moving) raf = requestAnimationFrame(tick);
      };

      const kick = () => {
        if (raf) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };

      const refreshActive = () => {
        const next = hovered >= 0 ? hovered : pinned;
        if (next === activeIdx) return;
        activeIdx = next;
        this.activeIdx = next;

        if (next >= 0 && m.cells[next]) {
          const c = m.cells[next];
          tipText.innerHTML =
            '<strong>' +
            (c.count ? this.nf.format(c.count) + ' ' + this.noun(c.count) : 'No ' + this.plural) +
            '</strong><span class="cs-tip-date"> on ' +
            this.dfy.format(dayMs(c.date)) +
            '</span>';
          tip.setAttribute('aria-hidden', 'false');
          tip.classList.add('is-visible');
          tipW = tip.offsetWidth;
        } else {
          tip.setAttribute('aria-hidden', 'true');
          tip.classList.remove('is-visible');
        }
        kick();
      };

      const hit = (x, y) => {
        for (let k = n - 1; k >= 0; k--) {
          const i = order[k];
          const o = i * 24;
          if (pointInQuad(polys, o, x, y)) return i;
          if (faces[i] & 1 && pointInQuad(polys, o + 8, x, y)) return i;
          if (faces[i] & 2 && pointInQuad(polys, o + 16, x, y)) return i;
        }
        return -1;
      };

      const local = (ev) => {
        const r = canvas.getBoundingClientRect();
        return [ev.clientX - r.left, ev.clientY - r.top];
      };

      let drag = null;

      canvas.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        const can = this.opts.orbit && target === 1;
        drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, yaw: yawGoal, elev: elevGoal, moved: false, orbit: can, mouse: ev.pointerType === 'mouse' };
        if (can) {
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {}
        }
      });

      canvas.addEventListener('pointermove', (ev) => {
        if (drag && drag.orbit && ev.pointerId === drag.id) {
          const dx = ev.clientX - drag.x;
          const dyy = ev.clientY - drag.y;
          if (drag.moved || Math.hypot(dx, dyy) > 4) {
            drag.moved = true;
            yawGoal = Math.min(YAW_RANGE[1] - YAW_3D, Math.max(YAW_RANGE[0] - YAW_3D, drag.yaw + dx * 0.006));
            if (drag.mouse) elevGoal = Math.min(ELEV_RANGE[1] - ELEV_3D, Math.max(ELEV_RANGE[0] - ELEV_3D, drag.elev + dyy * 0.004));
            canvas.style.cursor = 'grabbing';
            hovered = -1;
            refreshActive();
            kick();
            return;
          }
        }
        if (ev.pointerType !== 'mouse') return;
        const [x, y] = local(ev);
        const i = hit(x, y);
        if (i !== hovered) {
          hovered = i;
          refreshActive();
        }
        canvas.style.cursor = this.opts.orbit && target === 1 ? 'grab' : i >= 0 ? 'pointer' : 'default';
      });

      canvas.addEventListener('pointerup', (ev) => {
        if (!drag || ev.pointerId !== drag.id) return;
        const wasMoved = drag.moved;
        drag = null;
        if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId);
        canvas.style.cursor = this.opts.orbit && target === 1 ? 'grab' : 'default';
        if (wasMoved) return;
        const [x, y] = local(ev);
        const i = hit(x, y);
        pinned = i === pinned ? -1 : i;
        if (ev.pointerType !== 'mouse') hovered = -1;
        refreshActive();
        if (i >= 0 && this.opts.onCellClick) {
          const c = m.cells[i];
          this.opts.onCellClick({ date: c.date, count: c.count });
        }
      });

      canvas.addEventListener('pointercancel', () => {
        drag = null;
      });

      canvas.addEventListener('pointerleave', () => {
        if (drag) return;
        hovered = -1;
        refreshActive();
      });

      canvas.addEventListener('dblclick', () => {
        yawGoal = 0;
        elevGoal = 0;
        kick();
      });

      canvas.addEventListener('keydown', (ev) => {
        const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Escape', 'Enter', ' '];
        if (!keys.includes(ev.key) || !n) return;
        ev.preventDefault();
        if (ev.key === 'Escape') {
          pinned = -1;
          hovered = -1;
          refreshActive();
          return;
        }
        let i = pinned >= 0 ? pinned : activeIdx >= 0 ? activeIdx : n - 1;
        if (ev.key === 'Enter' || ev.key === ' ') {
          if (this.opts.onCellClick) {
            const c = m.cells[i];
            this.opts.onCellClick({ date: c.date, count: c.count });
          }
          return;
        }
        if (pinned >= 0 || activeIdx >= 0) {
          if (ev.key === 'ArrowLeft') i -= 7;
          if (ev.key === 'ArrowRight') i += 7;
          if (ev.key === 'ArrowUp') i -= 1;
          if (ev.key === 'ArrowDown') i += 1;
          if (ev.key === 'Home') i = 0;
          if (ev.key === 'End') i = n - 1;
        }
        i = Math.max(0, Math.min(n - 1, i));
        pinned = i;
        hovered = -1;
        refreshActive();
        const c = m.cells[i];
        if (c && this.els.announce) {
          this.els.announce.textContent =
            (c.count ? this.nf.format(c.count) + ' ' + this.noun(c.count) : 'No ' + this.plural) + ' on ' + this.dfl.format(dayMs(c.date));
        }
      });

      canvas.addEventListener('blur', () => {
        pinned = -1;
        refreshActive();
      });

      const setTarget = () => {
        const goal = this.view === '3d' ? 1 : 0;
        if (!entered) return;
        if (goal !== target) {
          target = goal;
          if (goal === 0) {
            yawGoal = 0;
            elevGoal = 0;
          }
          canvas.style.cursor = this.opts.orbit && target === 1 ? 'grab' : 'default';
          kick();
        }
      };

      this.els.toggleBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.view = btn.dataset.view;
          this.syncUI();
          setTarget();
        });
      });

      if (this.els.legend) {
        this.els.legend.addEventListener('mouseleave', () => {
          this.legendLevel = -1;
          this.syncUI();
          kick();
        });
      }

      this.els.swatches.forEach((btn) => {
        const lvl = Number(btn.dataset.level);
        btn.addEventListener('mouseenter', () => {
          this.legendLevel = lvl;
          this.syncUI();
          kick();
        });
        btn.addEventListener('focus', () => {
          this.legendLevel = lvl;
          this.syncUI();
          kick();
        });
        btn.addEventListener('blur', () => {
          this.legendLevel = -1;
          this.syncUI();
          kick();
        });
        btn.addEventListener('click', () => {
          this.legendLevel = this.legendLevel === lvl ? -1 : lvl;
          this.syncUI();
          kick();
        });
      });

      retheme();
      relayout();

      const enter = () => {
        if (entered) return;
        entered = true;
        if (reduced) t = this.view === '3d' ? 1 : 0;
        setTarget();
      };

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((en) => en.isIntersecting)) {
              enter();
              io.disconnect();
            }
          },
          { threshold: 0.25 }
        );
        io.observe(stage);
      } else {
        enter();
      }

      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => {
          if (Math.round(stage.clientWidth) !== W) relayout();
        });
        ro.observe(stage);
      }

      reduceMq.addEventListener('change', () => {
        reduced = reduceMq.matches;
        kick();
      });
    }
  }

  window.ContributionSkyline = ContributionSkyline;
})();
