// How It Works Component — Interactive Pinned Journey Timeline with Deep Details Modal

(function () {
  const PIN_SVG =
    '<svg class="hiw-pin" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path stroke="none" d="M0 0h24v24H0z" fill="none" />' +
    '<path d="M16 3a1 1 0 0 1 .117 1.993l-.117 .007v4.764l1.894 3.789a1 1 0 0 1 .1 .331l.006 .116v2a1 1 0 0 1 -.883 .993l-.117 .007h-4v4a1 1 0 0 1 -1.993 .117l-.007 -.117v-4h-4a1 1 0 0 1 -.993 -.883l-.007 -.117v-2a1 1 0 0 1 .06 -.34l.046 -.107l1.894 -3.791v-4.762a1 1 0 0 1 -.117 -1.993l.117 -.007h8z" />' +
    '</svg>';

  const DEFAULT_JOURNEY = [
    {
      title: 'Genius International School',
      subtitle: '10th Standard · Foundation Stage',
      badge: '80.33%',
      colorTheme: 'orange',
      description:
        'Built strong academic discipline, logical thinking, and early problem-solving fundamentals.',
      images: [
        { src: '/assets/genius 2.png', alt: 'Genius International School memory 1' },
        { src: '/assets/genius.jpeg', alt: 'Genius International School memory 2' },
      ],
      story: [
        'I completed my 10th standard from Genius International School, securing 80.33%. This stage of my education played a key role in strengthening my core academic foundation and developing a disciplined approach toward learning.',
        'It shaped my curiosity in logical reasoning, mathematics, and structured problem-solving—habits that later became essential throughout my higher studies and software engineering journey.',
      ],
      highlights: [
        'Secured 80.33% in 10th standard board examinations',
        'Developed structured study habits and logical problem-solving fundamentals',
        'Sparked sustained interest in computing and analytical thinking',
      ],
    },
    {
      title: 'Dev International School',
      subtitle: '11th & 12th Science (A Group) · Junagadh',
      badge: '87.53%',
      colorTheme: 'blue',
      description:
        'Completed Science stream with 87.53%, sharpening mathematics, physics, and analytical execution.',
      images: [
        { src: '/assets/dev.jpg', alt: 'Dev International School memory 1' },
        { src: '/assets/dev2.jpg', alt: 'Dev International School memory 2' },
      ],
      story: [
        'During 11th and 12th standard in the Science stream (A Group) at Dev International School, Junagadh, I secured 87.53% while honing deep analytical thinking and quantitative problem-solving.',
        'That foundation carried straight into college, where I applied mechanics and systems thinking to build a hands-on reverse-clutch mechanism—turning classroom theory into a practical working prototype.',
      ],
      highlights: [
        'Scored 87.53% in Science Stream (PCM — A Group)',
        'Strengthened mathematical modeling and engineering physics fundamentals',
        'Carried analytical rigor into applied engineering prototypes like the reverse-clutch project',
      ],
    },
    {
      title: 'LDRP Institute of Technology & Research',
      subtitle: 'B.Tech in Computer Engineering',
      badge: 'Computer Engg',
      colorTheme: 'purple',
      description:
        'Transformed theory into real-world software systems across full-stack engineering and security.',
      images: [
        { src: '/assets/collage.jpg', alt: 'LDRP Institute of Technology campus 1' },
        { src: '/assets/collage2.jpg', alt: 'LDRP Institute of Technology campus 2' },
      ],
      story: [
        'I began my Computer Engineering degree at LDRP Institute of Technology and Research, where hands-on experimentation and building complete systems shaped how I solve technical problems.',
        'Through academic projects, hackathons, and full-stack builds, I learned that great ideas require solid system architecture, database discipline, and looking at edge cases from multiple engineering perspectives.',
        'Over time, this evolved into a focused passion for shipping reliable, fast, and security-first web applications.',
      ],
      highlights: [
        'Built real-world systems including Suchi Tracker, NixKart, FraudGuard, and security scanners',
        'Combined frontend craftsmanship (React, JS) with scalable backends (Django, Flask, Node.js, SQL)',
        'Earned finalist recognition at College Hackathon and top SQL assessment rankings',
      ],
    },
    {
      title: 'Continuous Evolution & Beyond',
      subtitle: 'DevSecOps Engineer @ Aphelion Cyber',
      badge: 'Present',
      colorTheme: 'orange',
      description:
        'Bridging full-stack engineering with DevSecOps, CI/CD automation, and cloud security today.',
      images: [
        { src: '/assets/photo1.jpg', alt: 'Dhyey working on engineering systems' },
        { src: '/assets/photo2.jpg', alt: 'Dhyey portfolio highlight' },
      ],
      story: [
        'Today at Aphelion Cyber, I work at the intersection of full-stack development and DevSecOps—designing responsive user interfaces, securing APIs, hardening CI/CD pipelines, and automating reliable cloud deployments.',
        'Whether collaborating across teams or architecting client solutions from scratch, I stay committed to continuous learning across AI-assisted systems, containerization, and resilient software engineering.',
      ],
      highlights: [
        'Engineering full-stack & DevSecOps workflows at Aphelion Cyber',
        'Securing applications with vulnerability assessments, Docker, CI/CD & cloud monitoring',
        'Delivering production platforms for clients including Reshape Fitness, TracelyTag & Ariontra',
      ],
    },
  ];

  function buildPathD(count) {
    let d = '';
    for (let i = 0; i < count - 1; i++) {
      if (i === 0) d += 'M 290 150 C 500 150, 550 270, 710 270';
      else if (i === 1) d += ' C 850 270, 500 350, 290 450';
      else if (i === 2) d += ' C 290 600, 550 720, 750 720';
      else if (i === 3) d += ' C 950 720, 500 800, 290 850';
    }
    return d;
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
        if (ch) el.appendChild(ch);
      }
    }
    return el;
  }

  function createDeepModal(items) {
    const modal = document.createElement('div');
    modal.className = 'hiw-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');

    const dialog = document.createElement('div');
    dialog.className = 'hiw-modal-dialog';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hiw-modal-close';
    closeBtn.setAttribute('aria-label', 'Close milestone details');
    closeBtn.innerHTML = '&times;';

    const meta = document.createElement('div');
    meta.className = 'hiw-modal-meta';
    const stepBadge = document.createElement('span');
    stepBadge.className = 'hiw-modal-step';
    const periodBadge = document.createElement('span');
    periodBadge.className = 'hiw-modal-period';
    meta.appendChild(stepBadge);
    meta.appendChild(periodBadge);

    const titleEl = document.createElement('h3');
    titleEl.className = 'hiw-modal-title';

    const subtitleEl = document.createElement('p');
    subtitleEl.className = 'hiw-modal-subtitle';

    const gallery = document.createElement('div');
    gallery.className = 'hiw-modal-gallery';

    const storyWrap = document.createElement('div');
    storyWrap.className = 'hiw-modal-story';

    const highlightsBox = document.createElement('div');
    highlightsBox.className = 'hiw-modal-highlights';
    const highlightsTitle = document.createElement('h4');
    highlightsTitle.textContent = 'Key Highlights & Takeaways';
    const highlightsList = document.createElement('ul');
    highlightsBox.appendChild(highlightsTitle);
    highlightsBox.appendChild(highlightsList);

    const nav = document.createElement('div');
    nav.className = 'hiw-modal-nav';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'hiw-nav-btn';
    prevBtn.textContent = '\u2190 Previous Step';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'hiw-nav-btn';
    nextBtn.textContent = 'Next Step \u2192';
    nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);

    dialog.appendChild(closeBtn);
    dialog.appendChild(meta);
    dialog.appendChild(titleEl);
    dialog.appendChild(subtitleEl);
    dialog.appendChild(gallery);
    dialog.appendChild(storyWrap);
    dialog.appendChild(highlightsBox);
    dialog.appendChild(nav);
    modal.appendChild(dialog);
    document.body.appendChild(modal);

    let currentIndex = 0;

    const THEME_STYLES = {
      orange: { bg: 'rgba(249,115,22,0.16)', color: '#fb923c', border: '1px solid rgba(249,115,22,0.35)' },
      blue: { bg: 'rgba(59,130,246,0.16)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.35)' },
      purple: { bg: 'rgba(168,85,247,0.16)', color: '#c084fc', border: '1px solid rgba(168,85,247,0.35)' },
    };

    function render(index) {
      currentIndex = Math.max(0, Math.min(items.length - 1, index));
      const item = items[currentIndex];
      const theme = THEME_STYLES[item.colorTheme || 'blue'] || THEME_STYLES.blue;

      stepBadge.textContent = '0' + (currentIndex + 1);
      stepBadge.style.background = theme.bg;
      stepBadge.style.color = theme.color;
      stepBadge.style.border = theme.border;

      periodBadge.textContent = item.badge || '';
      periodBadge.style.display = item.badge ? 'inline-block' : 'none';

      titleEl.textContent = item.title;
      subtitleEl.textContent = item.subtitle || '';

      gallery.innerHTML = '';
      if (item.images && item.images.length) {
        gallery.style.display = 'grid';
        item.images.forEach((imgData) => {
          const img = document.createElement('img');
          img.src = imgData.src;
          img.alt = imgData.alt || item.title;
          gallery.appendChild(img);
        });
      } else {
        gallery.style.display = 'none';
      }

      storyWrap.innerHTML = '';
      (item.story || [item.description]).forEach((para) => {
        const p = document.createElement('p');
        p.textContent = para;
        storyWrap.appendChild(p);
      });

      highlightsList.innerHTML = '';
      if (item.highlights && item.highlights.length) {
        highlightsBox.style.display = 'block';
        item.highlights.forEach((h) => {
          const li = document.createElement('li');
          li.textContent = h;
          highlightsList.appendChild(li);
        });
      } else {
        highlightsBox.style.display = 'none';
      }

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex === items.length - 1;
    }

    function open(index) {
      render(index);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    prevBtn.addEventListener('click', () => render(currentIndex - 1));
    nextBtn.addEventListener('click', () => render(currentIndex + 1));
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft' && currentIndex > 0) render(currentIndex - 1);
      else if (e.key === 'ArrowRight' && currentIndex < items.length - 1) render(currentIndex + 1);
    });

    return { open, close };
  }

  function mount(container, options) {
    if (!container) return null;
    const opts = options || {};
    const items = opts.features && opts.features.length ? opts.features : DEFAULT_JOURNEY;

    let height = 1130;
    if (items.length === 1) height = 400;
    else if (items.length === 2) height = 450;
    else if (items.length === 3) height = 800;
    else if (items.length === 4) height = 900;

    const modalCtrl = createDeepModal(items);

    const wrapper = document.createElement('div');
    wrapper.className = 'hiw-wrapper';

    const gridLines = document.createElement('div');
    gridLines.className = 'hiw-grid-lines';
    gridLines.setAttribute('aria-hidden', 'true');
    wrapper.appendChild(gridLines);

    const innerContainer = document.createElement('div');
    innerContainer.className = 'hiw-container';

    const stage = document.createElement('div');
    stage.className = 'hiw-stage';
    stage.style.setProperty('--hiw-height', height + 'px');

    if (items.length > 1) {
      const pathD = buildPathD(items.length);
      const pathSvg = svgEl(
        'svg',
        {
          class: 'hiw-path-svg',
          viewBox: `0 0 1000 ${height}`,
          preserveAspectRatio: 'none',
          'aria-hidden': 'true',
        },
        [
          svgEl('path', {
            class: 'hiw-dashed-path',
            d: pathD,
            'vector-effect': 'non-scaling-stroke',
          }),
        ]
      );
      stage.appendChild(pathSvg);
    }

    items.forEach((step, index) => {
      const theme = step.colorTheme || 'blue';
      const slot = document.createElement('div');
      slot.className = `hiw-card-slot hiw-pos-${index % 5} hiw-theme-${theme}`;
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-label', `Step 0${index + 1}: ${step.title} — click to view details`);

      const frame = document.createElement('div');
      frame.className = 'hiw-card-frame';
      frame.innerHTML = PIN_SVG;

      const cardInner = document.createElement('div');
      cardInner.className = 'hiw-card-inner';

      const numSpan = document.createElement('span');
      numSpan.className = 'hiw-num';
      numSpan.textContent = '0' + (index + 1);

      const h3 = document.createElement('h3');
      h3.className = 'hiw-title';
      h3.textContent = step.title;

      const p = document.createElement('p');
      p.className = 'hiw-desc';
      p.textContent = step.description;

      const cta = document.createElement('div');
      cta.className = 'hiw-cta';
      const badge = document.createElement('span');
      badge.className = 'hiw-badge';
      badge.textContent = step.badge || '';
      const action = document.createElement('span');
      action.textContent = 'Read Story \u2192';
      cta.appendChild(badge);
      cta.appendChild(action);

      cardInner.appendChild(numSpan);
      cardInner.appendChild(h3);
      cardInner.appendChild(p);
      cardInner.appendChild(cta);
      frame.appendChild(cardInner);
      slot.appendChild(frame);

      slot.addEventListener('click', () => modalCtrl.open(index));
      slot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          modalCtrl.open(index);
        }
      });

      stage.appendChild(slot);
    });

    innerContainer.appendChild(stage);
    wrapper.appendChild(innerContainer);

    container.innerHTML = '';
    container.appendChild(wrapper);

    return { openStep: modalCtrl.open };
  }

  window.HowItWorks = {
    mount,
    DEFAULT_JOURNEY,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const target = document.getElementById('aboutJourneyHowItWorks');
    if (target) mount(target);
  });
})();
