// credly-fetch.js
// Fast Credly badge loader: instant render from cache/snapshot + parallel background sync

class CredlyBadgeFetcher {
  constructor(username) {
    this.username = username;
    this.baseUrl = 'https://www.credly.com/users';
    this.cacheKey = `credly_badges_${username}`;
    this.cacheTtlMs = 60 * 60 * 1000; // 1 hour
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

  // Race direct + proxy sources in parallel so the fastest valid response wins
  async fetchBadges() {
    const targetUrl = `${this.baseUrl}/${this.username}/badges.json`;
    const sources = [
      { url: '/api/credly' },
      { url: targetUrl },
      {
        url: `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`,
        unwrap: (d) => (d && d.contents ? JSON.parse(d.contents) : d)
      },
      {
        url: `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`,
        unwrap: (d) => (d && d.body ? JSON.parse(d.body) : d)
      }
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
      expiresAt: badge.expires_at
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
        <a href="${c.url}" target="_blank" rel="noopener" class="btn-secondary" style="white-space: nowrap; padding: 0.5rem 1rem; font-size: 0.85rem;">View</a>
      </div>
      ${c.imageUrl ? `<div style="margin-top: 1rem;"><img src="${c.imageUrl}" alt="${c.title}" loading="lazy" decoding="async" style="max-width: 100%; height: auto; border-radius: 4px;"></div>` : ''}
      ${c.description ? `<p style="margin-top: 0.75rem; font-size: 0.9rem; color: var(--text-secondary);">${c.description}</p>` : ''}
    </article>
  `;
}

function renderCredlyCertificates(list) {
  const grid = document.getElementById('certGrid');
  if (!grid) return;

  if (list && list.length > 0) {
    grid.innerHTML = list.map((c) => credlyCertCard(c)).join('');
  } else {
    grid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1 / -1;">No certificates or badges match your filter.</p>';
  }
}

function renderCertificates(list) {
  renderCredlyCertificates(list);
}

function setupCertificateFilters() {
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const searchInput = document.getElementById('certSearch');
  if (!filterBtns.length && !searchInput) return;

  let activeFilter = 'all';
  let searchTerm = '';

  const applyFilters = () => {
    const source = window.CERTS || [];
    const filtered = source.filter((c) => {
      const matchesCat = activeFilter === 'all' || c.category === activeFilter;
      const matchesText = !searchTerm || [c.title, c.org, c.year, c.category].join(' ').toLowerCase().includes(searchTerm);
      return matchesCat && matchesText;
    });
    renderCertificates(filtered);
  };

  window.applyCertificateFilters = applyFilters;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchTerm = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }
}

async function initCredlyBadges() {
  const certGrid = document.getElementById('certGrid');
  if (!certGrid) return;

  const fetcher = new CredlyBadgeFetcher('dhyey-khanpara');
  const cached = fetcher.getCachedBadges();
  const initialBadges =
    (cached && cached.length > 0 && cached) ||
    (Array.isArray(window.CREDLY_BADGES) && window.CREDLY_BADGES.length > 0 && window.CREDLY_BADGES) ||
    (window.CERTS || []);

  // Render immediately without waiting on remote network/CORS proxies
  if (initialBadges.length > 0) {
    window.CERTS = initialBadges;
    renderCertificates(initialBadges);
  } else {
    certGrid.innerHTML = '<p style="text-align: center; color: var(--text-secondary); grid-column: 1 / -1;">Loading badges from Credly...</p>';
  }

  setupCertificateFilters();

  // Refresh in background with a 2.5s timeout race so newly earned badges appear automatically
  if (!cached) {
    const liveBadges = await fetcher.getPortfolioBadges();
    if (liveBadges.length > 0) {
      fetcher.saveCachedBadges(liveBadges);
      const changed =
        liveBadges.length !== initialBadges.length ||
        (liveBadges[0] && initialBadges[0] && liveBadges[0].id !== initialBadges[0].id);
      if (changed || initialBadges.length === 0) {
        window.CERTS = liveBadges;
        if (window.applyCertificateFilters) {
          window.applyCertificateFilters();
        } else {
          renderCertificates(liveBadges);
        }
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('certGrid')) {
    initCredlyBadges();
  }
});
