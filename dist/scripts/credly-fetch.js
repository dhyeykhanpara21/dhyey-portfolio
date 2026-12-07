// credly-fetch.js
// Fast Credly badge loader + category-segregated Glass Folders & card grids

const CATEGORY_ORDER = ['Cloud', 'Development', 'Security', 'Data', 'AI/ML', 'General'];
const CATEGORY_FOLDER_THEMES = {
  Cloud: { art: 'glacier', seed: 3, placement: 'bottom-left', dot: '#38bdf8' },
  Development: { art: 'aurora', seed: 7, placement: 'top-left', dot: '#f472b6' },
  Security: { art: 'ember', seed: 11, placement: 'top-right', dot: '#ef4444' },
  Data: { art: 'verdant', seed: 5, placement: 'bottom-left', dot: '#eab308' },
  'AI/ML': { art: 'dusk', seed: 9, placement: 'top-left', dot: '#c084fc' },
  General: { art: 'glacier', seed: 15, placement: 'bottom-left', dot: '#94a3b8' },
};

class CredlyBadgeFetcher {
  constructor(username) {
    this.username = username;
    this.baseUrl = 'https://www.credly.com/users';
    this.cacheKey = `credly_badges_${username}`;
    this.cacheTtlMs = 60 * 60 * 1000;
  }

  getCachedBadges() {
    try {
      const raw = localStorage.getItem(this.cacheKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.badges) || Date.now() - parsed.ts > this.cacheTtlMs) {
        return null;
      }
      return parsed.badges;
    } catch {
      return null;
    }
  }

  saveCachedBadges(badges) {
    try {
      localStorage.setItem(this.cacheKey, JSON.stringify({ ts: Date.now(), badges }));
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }

  async fetchWithTimeout(url, timeoutMs = 2500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async fetchFromSource(source) {
    const data = await this.fetchWithTimeout(source.url, 2500);
    const jsonData = source.unwrap ? source.unwrap(data) : data;
    const badges = jsonData && Array.isArray(jsonData.data) ? jsonData.data : [];
    if (!badges.length) throw new Error('Empty Credly response');
    return badges;
  }

  async fetchBadges() {
    const targetUrl = `${this.baseUrl}/${this.username}/badges.json`;
    const sources = [
      { url: '/api/credly' },
      { url: targetUrl },
      {
        url: `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`,
        unwrap: (d) => (d && d.contents ? JSON.parse(d.contents) : d),
      },
      {
        url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`,
        unwrap: (d) => (d && d.body ? JSON.parse(d.body) : d),
      },
    ];

    try {
      return await Promise.any(sources.map((s) => this.fetchFromSource(s)));
    } catch {
      return [];
    }
  }

  transformBadgeData(badge) {
    return {
      id: badge.id,
      title: badge.badge_template.name,
      org: badge.issuer.entities[0]?.entity.name || 'Credly',
      year: new Date(badge.issued_at).getFullYear(),
      category: this.determineCategory(badge.badge_template),
      url: badge.badge_template.url,
      imageUrl: badge.badge_template.image_url,
      description: badge.badge_template.description,
      issuedAt: badge.issued_at,
      expiresAt: badge.expires_at,
    };
  }

  determineCategory(badgeTemplate) {
    const name = (badgeTemplate.name || '').toLowerCase();
    const description = (badgeTemplate.description || '').toLowerCase();

    if (name.includes('security') || name.includes('cyber') || name.includes('iam') || name.includes('threat') || name.includes('vulnerab')) {
      return 'Security';
    }
    if (name.includes('ai') || name.includes('machine') || name.includes('ml') || name.includes('gemini') || name.includes('vector') || name.includes('speech')) {
      return 'AI/ML';
    }
    if (name.includes('data') || name.includes('sql') || name.includes('database') || name.includes('bigquery') || name.includes('looker')) {
      return 'Data';
    }
    if (name.includes('javascript') || name.includes('python') || name.includes('java') || name.includes('react') || name.includes('node') || name.includes('api') || name.includes('devops') || name.includes('app')) {
      return 'Development';
    }
    if (name.includes('google') || name.includes('cloud') || name.includes('aws') || name.includes('azure')) {
      return 'Cloud';
    }
    if (description.includes('cloud') || description.includes('gcp') || description.includes('aws')) {
      return 'Cloud';
    }
    if (description.includes('web') || description.includes('frontend') || description.includes('backend')) {
      return 'Development';
    }
    return 'General';
  }

  async getPortfolioBadges() {
    const badges = await this.fetchBadges();
    return badges.map((badge) => this.transformBadgeData(badge));
  }
}

function credlyCertCard(c) {
  return `
    <article class="card fade-in appear">
      <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem;">
        <div>
          <h3 class="card-title">${c.title}</h3>
          <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 0.75rem;">${c.org} • ${c.year}</p>
          <span class="badge">${c.category}</span>
        </div>
        <a href="${c.url}" target="_blank" rel="noopener noreferrer" class="btn-secondary" style="white-space: nowrap; padding: 0.5rem 1rem; font-size: 0.85rem;">View</a>
      </div>
      ${c.imageUrl ? `<div style="margin-top: 1rem;"><img src="${c.imageUrl}" alt="${c.title}" loading="lazy" decoding="async" style="max-width: 100%; height: auto; border-radius: 4px;"></div>` : ''}
      ${c.description ? `<p style="margin-top: 0.75rem; font-size: 0.9rem; color: var(--text-secondary);">${c.description}</p>` : ''}
    </article>
  `;
}

function groupBadgesByCategory(list) {
  const groups = new Map();
  for (const cat of CATEGORY_ORDER) groups.set(cat, []);
  for (const c of list || []) {
    const cat = groups.has(c.category) ? c.category : 'General';
    groups.get(cat).push(c);
  }
  return [...groups.entries()].filter(([, items]) => items.length > 0);
}

const categoryFolderControllers = new Map();
let activeModalCategory = null;

function setupCategoryModal() {
  const modal = document.getElementById('certFolderModal');
  if (!modal || modal.dataset.bound) return;
  modal.dataset.bound = 'true';

  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', closeCategoryModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeCategoryModal();
    }
  });
}

function closeCategoryModal() {
  const modal = document.getElementById('certFolderModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  activeModalCategory = null;
  for (const ctrl of categoryFolderControllers.values()) {
    ctrl.setOpen(false, true);
  }
}

function openCategoryModal(category) {
  const modal = document.getElementById('certFolderModal');
  const grid = document.getElementById('certModalGrid');
  const title = document.getElementById('certModalTitle');
  const count = document.getElementById('certModalCount');
  const dot = document.getElementById('certModalDot');
  const body = document.getElementById('certModalBody');
  if (!modal || !grid) return;

  setupCategoryModal();

  const source = window.CERTS || [];
  const items = source.filter((c) => (c.category || 'General') === category);
  const theme = CATEGORY_FOLDER_THEMES[category] || CATEGORY_FOLDER_THEMES.General;

  activeModalCategory = category;
  if (title) title.textContent = category;
  if (count) count.textContent = `${items.length} ${items.length === 1 ? 'certificate' : 'certificates'}`;
  if (dot) {
    dot.style.background = theme.dot;
    dot.style.boxShadow = `0 0 12px ${theme.dot}`;
  }

  grid.innerHTML = items.length
    ? items.map((c) => credlyCertCard(c)).join('')
    : '<p style="color: var(--text-secondary);">No certificates found in this category.</p>';

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  if (body) body.scrollTop = 0;
}

function renderCategoryFolders(source) {
  const wrap = document.getElementById('certFoldersGrid');
  const showcase = document.getElementById('certFoldersShowcase');
  if (!wrap || !window.GlassFolderCards) return;

  wrap.innerHTML = '';
  categoryFolderControllers.clear();

  const grouped = groupBadgesByCategory(source);
  if (showcase) showcase.style.display = grouped.length ? 'block' : 'none';

  const vw = window.innerWidth || 1024;
  const folderWidth = vw < 420 ? 256 : vw < 768 ? 276 : 296;

  grouped.forEach(([category, items], idx) => {
    const theme = CATEGORY_FOLDER_THEMES[category] || CATEGORY_FOLDER_THEMES.General;
    const files = items.slice(0, 4).map((cert) => ({
      name: cert.title,
      meta: `${cert.year}`,
      image: cert.imageUrl || undefined,
      href: cert.url || undefined,
    }));

    const ctrl = window.GlassFolderCards.createFolder({
      label: category,
      totalCount: items.length,
      tone: 'dark',
      art: theme.art,
      seed: theme.seed,
      labelPlacement: theme.placement,
      files,
      width: folderWidth,
      appearDelay: idx * 90,
      action: 'more',
      menu: [
        {
          label: `View all ${items.length} certificates`,
          onSelect: () => {
            ctrl.setOpen(true, true);
            openCategoryModal(category);
          },
        },
      ],
      onOpenChange: (isOpen) => {
        if (isOpen) {
          for (const [otherCat, otherCtrl] of categoryFolderControllers.entries()) {
            if (otherCat !== category) otherCtrl.setOpen(false, true);
          }
          openCategoryModal(category);
        } else if (activeModalCategory === category) {
          closeCategoryModal();
        }
      },
    });

    categoryFolderControllers.set(category, ctrl);
    wrap.appendChild(ctrl.el);
  });
}

async function initCredlyBadges() {
  const foldersGrid = document.getElementById('certFoldersGrid');
  if (!foldersGrid) return;

  setupCategoryModal();

  const fetcher = new CredlyBadgeFetcher('dhyey-khanpara');
  const cached = fetcher.getCachedBadges();
  const initialBadges =
    (cached && cached.length > 0 && cached) ||
    (Array.isArray(window.CREDLY_BADGES) && window.CREDLY_BADGES.length > 0 && window.CREDLY_BADGES) ||
    (window.CERTS || []);

  if (initialBadges.length > 0) {
    window.CERTS = initialBadges;
    renderCategoryFolders(initialBadges);
  }

  if (!cached) {
    const liveBadges = await fetcher.getPortfolioBadges();
    if (liveBadges.length > 0) {
      fetcher.saveCachedBadges(liveBadges);
      const changed =
        liveBadges.length !== initialBadges.length ||
        (liveBadges[0] && initialBadges[0] && liveBadges[0].id !== initialBadges[0].id);
      if (changed || initialBadges.length === 0) {
        window.CERTS = liveBadges;
        renderCategoryFolders(liveBadges);
        if (activeModalCategory) openCategoryModal(activeModalCategory);
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('certFoldersGrid')) {
    initCredlyBadges();
  }
});
