// Reading Morph Card Component — Vanilla JavaScript Port
// Critically damped spring morphing between a dark full-bleed cover face
// and a light inset showcase face with carousel & dual-ink clip splitting.

(function () {
  const R_OUT = 22;
  const INSET = 7;
  const R_IN = R_OUT - INSET;
  const OMEGA = 6;
  const TITLE_REST_SIZE = 21;
  const TITLE_OPEN_SIZE = 25;

  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, t) => a + (b - a) * t;

  function seg(x, a, b) {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function springStep(x, v, target, omega, dt) {
    const d = x - target;
    const c = v + omega * d;
    const e = Math.exp(-omega * dt);
    return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
  }

  function ringOffset(j, s, n) {
    const k = j + n * Math.round((s - j) / n);
    return k - s;
  }

  const lead = (p, k) => 1 - Math.pow(1 - clamp01(p), k);

  function inkCut(y, h, fb) {
    const cut = Math.min(Math.max(fb - y, 0), h);
    return [h - cut, cut];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Shared quick-view modal when a project has demo/source === '#'
  function ensureProjectModal() {
    let modal = document.getElementById('rmcProjectModal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'rmcProjectModal';
    modal.className = 'rmc-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'rmcModalTitle');
    modal.hidden = true;
    modal.innerHTML = `
      <div class="rmc-modal-backdrop" data-rmc-close></div>
      <div class="rmc-modal-dialog">
        <img id="rmcModalImg" class="rmc-modal-cover" alt="" />
        <div class="rmc-modal-body">
          <div class="rmc-modal-top">
            <h3 id="rmcModalTitle"></h3>
            <button type="button" class="rmc-modal-close" data-rmc-close aria-label="Close project details">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p id="rmcModalDesc" class="rmc-modal-desc"></p>
          <div id="rmcModalTags" class="rmc-modal-tags"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
    };
    modal.querySelectorAll('[data-rmc-close]').forEach((el) => el.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
    return modal;
  }

  function openProjectModal(project) {
    const modal = ensureProjectModal();
    const img = modal.querySelector('#rmcModalImg');
    const title = modal.querySelector('#rmcModalTitle');
    const desc = modal.querySelector('#rmcModalDesc');
    const tags = modal.querySelector('#rmcModalTags');

    if (img) {
      img.src = (project.scenes && project.scenes[0] && project.scenes[0].src) || '';
      img.alt = project.title || '';
    }
    if (title) title.textContent = project.title || 'Project';
    if (desc) desc.textContent = project.synopsis || '';
    if (tags) {
      tags.innerHTML = (project.tags || [])
        .map((t) => `<span class="rmc-modal-tag">${escapeHtml(t)}</span>`)
        .join('');
    }
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function createStatBlock(s) {
    return `<span class="rmc-sv">${escapeHtml(s.value)}</span><span class="rmc-sl">${escapeHtml(s.label)}</span>`;
  }

  function createCard(options) {
    const opts = options || {};
    const title = opts.title || 'Project';
    const author = opts.author || 'Full-Stack Project';
    const synopsis = opts.synopsis || '';
    const stats = Array.isArray(opts.stats) ? opts.stats : [];
    const shownStats = stats.filter((s) => !s.restOnly);
    const scenes =
      Array.isArray(opts.scenes) && opts.scenes.length
        ? opts.scenes
        : [{ src: '/assets/suchitracker.png', alt: title }];
    const resumeLabel = opts.resumeLabel || 'Explore Project';
    const n = Math.max(scenes.length, 1);

    const card = document.createElement('div');
    card.className = 'rmc-card' + (opts.className ? ' ' + opts.className : '');
    if (opts.width) card.style.width = opts.width;
    if (opts.height) card.style.height = opts.height;
    card.tabIndex = 0;
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'project card');
    card.setAttribute('aria-label', `${title}, ${author}`);
    card.dataset.open = opts.open ? 'true' : 'false';

    // Build Ghost Face A (Rest dark layout) & Ghost Face B (Open light layout)
    const ghostA = document.createElement('div');
    ghostA.className = 'rmc-ghost rmc-ghost-a';
    ghostA.setAttribute('aria-hidden', 'true');
    ghostA.innerHTML = `
      <div class="rmc-head">
        <div class="rmc-headtxt">
          <span class="rmc-t" style="font-size: ${TITLE_REST_SIZE}px;">${escapeHtml(title)}</span>
          <span class="rmc-a">${escapeHtml(author)}</span>
        </div>
        <span class="rmc-gbtn">${escapeHtml(resumeLabel)}</span>
      </div>
      <div class="rmc-gstats">
        ${stats
          .map(
            (s, i) => `
          <div style="position: relative;">
            ${i > 0 ? '<span class="rmc-gdiv" style="position: absolute; left: 0; top: 2px; bottom: 2px; width: 1px;"></span>' : ''}
            <div class="rmc-gstat"><span class="rmc-gs">${createStatBlock(s)}</span></div>
          </div>`
          )
          .join('')}
      </div>
    `;

    const ghostB = document.createElement('div');
    ghostB.className = 'rmc-ghost rmc-ghost-b';
    ghostB.setAttribute('aria-hidden', 'true');
    ghostB.innerHTML = `
      <div class="rmc-gframe"></div>
      <div class="rmc-body">
        <span class="rmc-t" style="font-size: ${TITLE_OPEN_SIZE}px;">${escapeHtml(title)}</span>
        <span class="rmc-a">${escapeHtml(author)}</span>
        <p class="rmc-syn">${escapeHtml(synopsis)}</p>
        <div class="rmc-foot">
          <div class="rmc-gstats">
            ${shownStats.map((s) => `<div class="rmc-gstat"><span class="rmc-gs">${createStatBlock(s)}</span></div>`).join('')}
          </div>
          <span class="rmc-gbtn">${escapeHtml(resumeLabel)}</span>
        </div>
      </div>
    `;

    card.appendChild(ghostA);
    card.appendChild(ghostB);

    // Build Live Frame + Carousel Slides + Scrim + Controls
    const frameEl = document.createElement('div');
    frameEl.className = 'rmc-frame';

    const slides = scenes.map((sc, j) => {
      const img = document.createElement('img');
      img.className = 'rmc-slide';
      img.src = sc.src;
      img.alt = j === 0 ? sc.alt || title : '';
      if (j !== 0) img.setAttribute('aria-hidden', 'true');
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      frameEl.appendChild(img);
      return img;
    });

    const scrimEl = document.createElement('div');
    scrimEl.className = 'rmc-scrim';
    frameEl.appendChild(scrimEl);

    let ctlEl = null;
    let dotBtns = [];
    if (n > 1) {
      ctlEl = document.createElement('div');
      ctlEl.className = 'rmc-ctl';
      ctlEl.style.opacity = '0';

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'rmc-arrow';
      prevBtn.style.left = '10px';
      prevBtn.setAttribute('aria-label', 'Previous preview');
      prevBtn.innerHTML =
        '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'rmc-arrow';
      nextBtn.style.right = '10px';
      nextBtn.setAttribute('aria-label', 'Next preview');
      nextBtn.innerHTML =
        '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5" /></svg>';

      const dotsWrap = document.createElement('div');
      dotsWrap.className = 'rmc-dots';
      dotBtns = scenes.map((_, j) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'rmc-dot';
        dot.setAttribute('aria-label', `Show scene ${j + 1} of ${n}`);
        dot.setAttribute('aria-current', j === 0 ? 'true' : 'false');
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          goTo(j);
        });
        dotsWrap.appendChild(dot);
        return dot;
      });

      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        go(-1);
      });
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        go(1);
      });

      ctlEl.appendChild(prevBtn);
      ctlEl.appendChild(nextBtn);
      ctlEl.appendChild(dotsWrap);
      frameEl.appendChild(ctlEl);
    }

    card.appendChild(frameEl);

    // Live Text Layers (dual ink for crisp clipping across frame boundary)
    const titleEl = document.createElement('div');
    titleEl.className = 'rmc-live rmc-ink';
    titleEl.style.zIndex = '2';
    titleEl.innerHTML = `<span class="rmc-inkl"><span class="rmc-t" style="font-size:inherit;">${escapeHtml(title)}</span></span><span class="rmc-inkd" aria-hidden="true"><span class="rmc-t" style="font-size:inherit;">${escapeHtml(title)}</span></span>`;

    const authorEl = document.createElement('div');
    authorEl.className = 'rmc-live rmc-ink';
    authorEl.style.zIndex = '2';
    authorEl.innerHTML = `<span class="rmc-inkl"><span class="rmc-a" style="margin-top:0;">${escapeHtml(author)}</span></span><span class="rmc-inkd" aria-hidden="true"><span class="rmc-a" style="margin-top:0;">${escapeHtml(author)}</span></span>`;

    const synEl = document.createElement('p');
    synEl.className = 'rmc-live rmc-syn';
    synEl.style.margin = '0';
    synEl.style.opacity = '0';
    synEl.style.zIndex = '1';
    synEl.textContent = synopsis;

    card.appendChild(titleEl);
    card.appendChild(authorEl);
    card.appendChild(synEl);

    const statEls = stats.map((s) => {
      const el = document.createElement('div');
      el.className = 'rmc-live rmc-ink';
      el.style.zIndex = '2';
      el.innerHTML = `<span class="rmc-inkl">${createStatBlock(s)}</span><span class="rmc-inkd" aria-hidden="true">${createStatBlock(s)}</span>`;
      card.appendChild(el);
      return el;
    });

    const dividerEls = stats.slice(1).map(() => {
      const el = document.createElement('div');
      el.className = 'rmc-live rmc-div';
      el.style.width = '1px';
      el.style.zIndex = '2';
      el.setAttribute('aria-hidden', 'true');
      card.appendChild(el);
      return el;
    });

    const btnShadowEl = document.createElement('div');
    btnShadowEl.className = 'rmc-btnshadow';
    btnShadowEl.setAttribute('aria-hidden', 'true');

    const btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.className = 'rmc-btn';
    btnEl.innerHTML = `
      <span class="rmc-glass"></span>
      <span class="rmc-solid"></span>
      <span class="rmc-bl rmc-bl-l">${escapeHtml(resumeLabel)}</span>
      <span class="rmc-bl rmc-bl-d" aria-hidden="true">${escapeHtml(resumeLabel)}</span>
    `;
    const glassEl = btnEl.querySelector('.rmc-glass');
    const solidEl = btnEl.querySelector('.rmc-solid');
    const labelLEl = btnEl.querySelector('.rmc-bl-l');
    const labelDEl = btnEl.querySelector('.rmc-bl-d');

    card.appendChild(btnShadowEl);
    card.appendChild(btnEl);

    // State + Animation engine
    let geo = null;
    const anim = { m: opts.open ? 1 : 0, mv: 0, s: 0, sv: 0, raf: 0, last: 0, reduced: false };
    const target = { m: opts.open ? 1 : 0, s: 0 };
    let hovered = false;
    let focusOpen = false;
    let tapped = false;
    let index = 0;

    function syncOpen() {
      const isOpen = opts.open !== undefined ? opts.open : hovered || focusOpen || tapped;
      card.dataset.open = isOpen ? 'true' : 'false';
      target.m = isOpen ? 1 : 0;
      kick();
    }

    function go(d) {
      index += d;
      target.s = index;
      updateSlideA11y();
      kick();
    }

    function goTo(j) {
      const cur = ((index % n) + n) % n;
      let d = j - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      index += d;
      target.s = index;
      updateSlideA11y();
      kick();
    }

    function updateSlideA11y() {
      const cur = ((index % n) + n) % n;
      slides.forEach((img, j) => {
        img.alt = j === cur ? scenes[j].alt || title : '';
        if (j === cur) img.removeAttribute('aria-hidden');
        else img.setAttribute('aria-hidden', 'true');
      });
      dotBtns.forEach((dot, j) => dot.setAttribute('aria-current', j === cur ? 'true' : 'false'));
    }

    function draw() {
      if (!geo) return;
      const m = seg(anim.m, 0, 1);
      const mf = lead(m, 1.5);
      const mt = lead(m, 2.4);
      const mb = lead(m, 3);

      const at = (p, k) => ({
        x: lerp(p[0].x, p[1].x, k),
        y: lerp(p[0].y, p[1].y, k),
        w: lerp(p[0].w, p[1].w, k),
        h: lerp(p[0].h, p[1].h, k),
      });
      const place = (el, b) => {
        el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
      };
      const ink = (el, b, fb) => {
        const c = inkCut(b.y, b.h, fb);
        const l = el.children[0];
        const d = el.children[1];
        if (l) l.style.clipPath = `inset(0 -40px ${c[0]}px -40px)`;
        if (d) d.style.clipPath = `inset(${c[1]}px -40px 0 -40px)`;
      };

      const f = at(geo.frame, mf);
      const fb = f.y + f.h;
      place(frameEl, f);
      frameEl.style.width = f.w + 'px';
      frameEl.style.height = f.h + 'px';
      frameEl.style.borderRadius = lerp(R_OUT + 1, R_IN, mf) + 'px';

      scrimEl.style.opacity = String(1 - seg(m, 0, 0.5));
      if (ctlEl) {
        const ctl = seg(m, 0.9, 1);
        ctlEl.style.opacity = String(ctl);
        ctlEl.style.pointerEvents = ctl > 0.6 ? 'auto' : 'none';
      }

      slides.forEach((img, j) => {
        const o = ringOffset(j, anim.s, n);
        const near = Math.abs(o) < 0.999;
        img.style.transform = `translate3d(${near ? o * f.w : 2 * f.w}px, 0, 0)`;
        img.style.visibility = near ? 'visible' : 'hidden';
      });

      const t = at(geo.title, mt);
      place(titleEl, t);
      titleEl.style.width = t.w + 1 + 'px';
      titleEl.style.fontSize = lerp(TITLE_REST_SIZE, TITLE_OPEN_SIZE, mt) + 'px';
      ink(titleEl, t, fb);

      const a = at(geo.author, mt);
      place(authorEl, a);
      authorEl.style.width = a.w + 1 + 'px';
      ink(authorEl, a, fb);

      const b = at(geo.btn, mb);
      const cut = inkCut(b.y, b.h, fb);
      place(btnEl, b);
      btnEl.style.width = b.w + 'px';
      btnEl.style.height = b.h + 'px';

      place(btnShadowEl, b);
      btnShadowEl.style.width = b.w + 'px';
      btnShadowEl.style.height = b.h + 'px';
      btnShadowEl.style.opacity = String(cut[1] / Math.max(b.h, 1));

      const topClip = `inset(0 0 ${cut[0]}px 0)`;
      const bottomClip = `inset(${cut[1]}px 0 0 0)`;
      if (glassEl) glassEl.style.clipPath = topClip;
      if (labelLEl) labelLEl.style.clipPath = topClip;
      if (solidEl) solidEl.style.clipPath = bottomClip;
      if (labelDEl) labelDEl.style.clipPath = bottomClip;

      geo.stats.forEach((p, i) => {
        const el = statEls[i];
        if (!el) return;
        const r = at(p, m);
        place(el, r);
        el.style.opacity = String(stats[i] && stats[i].restOnly ? 1 - seg(m, 0, 0.25) : 1);
        ink(el, r, fb);
      });

      geo.dividers.forEach((d, i) => {
        const el = dividerEls[i];
        if (!el) return;
        place(el, d);
        el.style.height = d.h + 'px';
        el.style.opacity = String(1 - seg(m, 0, 0.2));
      });

      const syn = seg(m, 0.84, 1);
      synEl.style.transform = `translate3d(${geo.synopsis.x}px, ${geo.synopsis.y + (1 - syn) * 8}px, 0)`;
      synEl.style.width = geo.synopsis.w + 'px';
      synEl.style.opacity = String(syn);
    }

    function measure() {
      const cr = card.getBoundingClientRect();
      if (!cr.width || !cr.height) return;
      const boxOf = (el) => {
        if (!el) return { x: 0, y: 0, w: 0, h: 0 };
        const q = el.getBoundingClientRect();
        return { x: q.left - cr.left, y: q.top - cr.top, w: q.width, h: q.height };
      };
      const statsA = [...ghostA.querySelectorAll('.rmc-gs')].map(boxOf);
      const statsB = [...ghostB.querySelectorAll('.rmc-gs')].map(boxOf);
      let bi = 0;
      const pairs = statsA.map((sa, i) => {
        if (stats[i] && stats[i].restOnly) {
          const prev = statsB[Math.max(bi - 1, 0)] || sa;
          const prevA = statsA[Math.max(i - 1, 0)];
          return [sa, { x: prev.x + (sa.x - prevA.x), y: prev.y, w: sa.w, h: sa.h }];
        }
        const sb = statsB[bi++] || sa;
        return [sa, sb];
      });
      const dividers = [...ghostA.querySelectorAll('.rmc-gdiv')].map(boxOf);

      geo = {
        frame: [{ x: -1, y: -1, w: cr.width + 2, h: cr.height + 2 }, boxOf(ghostB.querySelector('.rmc-gframe'))],
        title: [boxOf(ghostA.querySelector('.rmc-t')), boxOf(ghostB.querySelector('.rmc-t'))],
        author: [boxOf(ghostA.querySelector('.rmc-a')), boxOf(ghostB.querySelector('.rmc-a'))],
        btn: [boxOf(ghostA.querySelector('.rmc-gbtn')), boxOf(ghostB.querySelector('.rmc-gbtn'))],
        stats: pairs,
        dividers,
        synopsis: boxOf(ghostB.querySelector('.rmc-syn')),
      };
      draw();
    }

    function kick() {
      if (anim.raf) return;
      anim.last = 0;
      const step = (now) => {
        const dt = anim.last ? Math.min((now - anim.last) / 1000, 1 / 30) : 1 / 60;
        anim.last = now;
        if (anim.reduced) {
          anim.m = target.m;
          anim.mv = 0;
          anim.s = target.s;
          anim.sv = 0;
        } else {
          const mm = springStep(anim.m, anim.mv, target.m, OMEGA, dt);
          anim.m = mm[0];
          anim.mv = mm[1];
          const ss = springStep(anim.s, anim.sv, target.s, 7.5, dt);
          anim.s = ss[0];
          anim.sv = ss[1];
        }
        const settled =
          Math.abs(anim.m - target.m) < 5e-4 &&
          Math.abs(anim.mv) < 5e-3 &&
          Math.abs(anim.s - target.s) < 5e-4 &&
          Math.abs(anim.sv) < 5e-3;
        if (settled) {
          anim.m = target.m;
          anim.mv = 0;
          anim.s = target.s;
          anim.sv = 0;
        }
        draw();
        anim.raf = settled ? 0 : requestAnimationFrame(step);
      };
      anim.raf = requestAnimationFrame(step);
    }

    // Event wiring matching ReadingMorphCard
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') {
        hovered = true;
        syncOpen();
      }
    });
    card.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') {
        hovered = false;
        syncOpen();
      }
    });
    card.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      if (e.target.closest('button')) return;
      tapped = !tapped;
      syncOpen();
    });
    card.addEventListener('focusin', (e) => {
      let visible = false;
      try {
        visible = e.target.matches(':focus-visible');
      } catch {
        visible = true;
      }
      if (visible) {
        focusOpen = true;
        syncOpen();
      }
    });
    card.addEventListener('focusout', (e) => {
      if (!card.contains(e.relatedTarget)) {
        focusOpen = false;
        syncOpen();
      }
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        focusOpen = false;
        tapped = false;
        syncOpen();
        return;
      }
      const isOpenNow = card.dataset.open === 'true';
      if (!isOpenNow) return;
      if (e.key === 'ArrowRight' && n > 1) {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft' && n > 1) {
        e.preventDefault();
        go(-1);
      }
    });

    btnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof opts.onResume === 'function') {
        opts.onResume();
      } else if (opts.link && opts.link !== '#') {
        window.open(opts.link, '_blank', 'noopener,noreferrer');
      } else {
        openProjectModal(opts);
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (tapped && !card.contains(e.target)) {
        tapped = false;
        syncOpen();
      }
    });

    if (typeof window.matchMedia === 'function') {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      anim.reduced = mq.matches;
      mq.addEventListener('change', () => {
        anim.reduced = mq.matches;
      });
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => measure());
      ro.observe(card);
      [ghostA, ghostB].forEach((gh) => {
        gh.querySelectorAll('.rmc-t,.rmc-a,.rmc-gbtn,.rmc-gs,.rmc-syn,.rmc-gframe').forEach((el) => ro.observe(el));
      });
    } else {
      window.addEventListener('resize', measure);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure);
    }
    requestAnimationFrame(measure);

    return card;
  }

  function createProjectGrid(container, projects) {
    if (!container) return;
    const grid = document.createElement('div');
    grid.className = 'rmc-projects-grid';
    (projects || []).forEach((p) => {
      grid.appendChild(createCard(p));
    });
    container.innerHTML = '';
    container.appendChild(grid);
  }

  window.ReadingMorphCard = {
    createCard,
    createProjectGrid,
  };
})();
