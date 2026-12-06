// Link Preview Component
// Vanilla JavaScript hover card with damped-spring horizontal tracking & profile previews

(function () {
  const PRESETS = {
    linkedin: {
      brand: 'LinkedIn',
      name: 'Dhyey Khanpara',
      handle: 'in/dhyeykhanpara2112004',
      bio: 'Full-Stack Developer · Building clean, scalable web & backend systems.',
      avatar: '/assets/profile-placeholder.jpg',
      cta: 'View Profile \u2197',
      iconSvg:
        '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>',
    },
    github: {
      brand: 'GitHub',
      name: 'dhyeykhanpara21',
      handle: '@dhyeykhanpara21',
      bio: 'DevSecOps Engineer · CI/CD pipelines, Docker, cloud & security automation.',
      avatar: '/assets/profile-placeholder.jpg',
      cta: 'Open GitHub \u2197',
      iconSvg:
        '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>',
    },
    x: {
      brand: 'X',
      name: 'Dhyey Khanpara',
      handle: '@khanpara_dhyey',
      bio: 'Building reliable software, DevSecOps pipelines & sharing engineering notes.',
      avatar: '/assets/profile-placeholder.jpg',
      cta: 'Open X Profile \u2197',
      iconSvg:
        '<svg viewBox="0 0 24 24" fill="currentColor" width="12" height="12"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    },
  };

  function createPopover(preset, url, variant) {
    const pop = document.createElement('div');
    pop.className = 'lkp-popover';
    pop.setAttribute('aria-hidden', 'true');

    const card = document.createElement('a');
    card.className = 'lkp-card lkp-card--' + variant;
    card.href = url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';

    const inner = document.createElement('div');
    inner.className = 'lkp-card-inner';

    const banner = document.createElement('div');
    banner.className = 'lkp-banner lkp-banner--' + variant;

    const pill = document.createElement('span');
    pill.className = 'lkp-brand-pill';
    pill.innerHTML = preset.iconSvg;
    const brandText = document.createElement('span');
    brandText.textContent = preset.brand;
    pill.appendChild(brandText);
    banner.appendChild(pill);

    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'lkp-avatar-wrap';
    const avatar = document.createElement('img');
    avatar.src = preset.avatar;
    avatar.alt = preset.name;
    avatarWrap.appendChild(avatar);
    banner.appendChild(avatarWrap);

    const body = document.createElement('div');
    body.className = 'lkp-body';

    const nameEl = document.createElement('h4');
    nameEl.className = 'lkp-name';
    nameEl.textContent = preset.name;

    const handleEl = document.createElement('p');
    handleEl.className = 'lkp-handle';
    handleEl.textContent = preset.handle;

    const bioEl = document.createElement('p');
    bioEl.className = 'lkp-bio';
    bioEl.textContent = preset.bio;

    const footer = document.createElement('div');
    footer.className = 'lkp-footer';
    const hostSpan = document.createElement('span');
    try {
      hostSpan.textContent = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      hostSpan.textContent = preset.brand;
    }
    const ctaSpan = document.createElement('span');
    ctaSpan.textContent = preset.cta;
    footer.appendChild(hostSpan);
    footer.appendChild(ctaSpan);

    body.appendChild(nameEl);
    body.appendChild(handleEl);
    body.appendChild(bioEl);
    body.appendChild(footer);

    inner.appendChild(banner);
    inner.appendChild(body);
    card.appendChild(inner);
    pop.appendChild(card);

    return { pop, card, avatar, bioEl, nameEl };
  }

  function attach(trigger) {
    if (!trigger || trigger.__lkpAttached) return null;
    trigger.__lkpAttached = true;

    const url = trigger.getAttribute('href') || '#';
    const variant =
      trigger.dataset.linkPreview ||
      (url.includes('github.com') ? 'github' : url.includes('x.com') || url.includes('twitter.com') ? 'x' : 'linkedin');
    const basePreset = PRESETS[variant] || PRESETS.linkedin;
    const preset = {
      ...basePreset,
      name: trigger.dataset.previewTitle || basePreset.name,
      handle: trigger.dataset.previewHandle || basePreset.handle,
      bio: trigger.dataset.previewBio || basePreset.bio,
    };

    const { pop, avatar, bioEl, nameEl } = createPopover(preset, url, variant);
    document.body.appendChild(pop);

    // Enrich GitHub profile in the background if available (instant local fallback already rendered)
    if (variant === 'github' && url.includes('github.com/')) {
      const user = url.split('github.com/')[1]?.split(/[/?#]/)[0];
      if (user) {
        fetch('https://api.github.com/users/' + encodeURIComponent(user))
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (!data) return;
            if (data.avatar_url) avatar.src = data.avatar_url;
            if (data.name) nameEl.textContent = data.name;
            if (data.bio) bioEl.textContent = data.bio;
          })
          .catch(() => {});
      }
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isOpen = false;
    let openTimer = 0;
    let closeTimer = 0;
    let targetX = 0;
    let curX = 0;
    let velX = 0;
    let popState = 0;
    let popTarget = 0;
    let popVel = 0;
    let raf = 0;
    let lastTs = 0;

    function positionPopover() {
      const r = trigger.getBoundingClientRect();
      const cardW = 268;
      const cardH = pop.offsetHeight || 170;
      let left = r.left + r.width / 2 - cardW / 2;
      const vw = window.innerWidth || document.documentElement.clientWidth;
      left = Math.max(12, Math.min(vw - cardW - 12, left));

      let top = r.top - cardH - 12;
      if (top < 12) {
        top = r.bottom + 12;
        pop.style.transformOrigin = 'top center';
      } else {
        pop.style.transformOrigin = 'bottom center';
      }
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }

    function paint() {
      const s = 0.65 + 0.35 * popState;
      const y = (1 - popState) * 16;
      const alpha = Math.max(0, Math.min(1, popState));
      pop.style.opacity = alpha.toFixed(3);
      pop.style.transform = `translate3d(${curX.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }

    function kick() {
      if (raf) return;
      lastTs = 0;
      const tick = (now) => {
        const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
        lastTs = now;

        if (reduceMotion) {
          curX = targetX;
          popState = popTarget;
          velX = popVel = 0;
        } else {
          // Spring match: translateX (stiffness: 100, damping: 15) + pop (stiffness: 260, damping: 20)
          velX += ((targetX - curX) * 100 - velX * 15) * dt;
          curX += velX * dt;

          popVel += ((popTarget - popState) * 260 - popVel * 20) * dt;
          popState += popVel * dt;
        }

        paint();

        const settledX = Math.abs(targetX - curX) < 0.05 && Math.abs(velX) < 0.1;
        const settledPop = Math.abs(popTarget - popState) < 0.005 && Math.abs(popVel) < 0.02;

        if (settledX && settledPop) {
          curX = targetX;
          popState = popTarget;
          paint();
          if (popTarget === 0) {
            pop.classList.remove('is-open');
            pop.setAttribute('aria-hidden', 'true');
          }
          raf = 0;
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    function open() {
      clearTimeout(closeTimer);
      if (isOpen) return;
      clearTimeout(openTimer);
      openTimer = setTimeout(() => {
        isOpen = true;
        popTarget = 1;
        positionPopover();
        pop.classList.add('is-open');
        pop.setAttribute('aria-hidden', 'false');
        kick();
      }, 50);
    }

    function close() {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        isOpen = false;
        popTarget = 0;
        targetX = 0;
        kick();
      }, 100);
    }

    trigger.addEventListener('pointerenter', open);
    trigger.addEventListener('pointerleave', close);
    trigger.addEventListener('focus', open);
    trigger.addEventListener('blur', close);
    trigger.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = trigger.getBoundingClientRect();
      const offsetX = e.clientX - r.left;
      targetX = Math.max(-24, Math.min(24, (offsetX - r.width / 2) / 2));
      if (isOpen) kick();
    });

    pop.addEventListener('pointerenter', () => clearTimeout(closeTimer));
    pop.addEventListener('pointerleave', close);
    window.addEventListener(
      'scroll',
      () => {
        if (isOpen) positionPopover();
      },
      { passive: true }
    );

    return { open, close };
  }

  window.LinkPreview = { attach };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-link-preview]').forEach(attach);
  });
})();
