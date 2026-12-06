// Filesystem Item Component
// Vanilla JavaScript expandable tree explorer for the Side Projects section

(function () {
  const CHEVRON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><polyline points="9 18 15 12 9 6"></polyline></svg>';

  const FOLDER_SVG =
    '<svg class="fs-folder-icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"></path></svg>';

  const FILE_SVG =
    '<svg class="fs-file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path></svg>';

  const PROJECT_TREES = {
    1: {
      stack: ['Python', 'Security', 'Webhooks', 'JS'],
      nodes: [
        {
          name: 'scanner',
          nodes: [
            { name: 'attack-patterns.py' },
            { name: 'matrix-risk-view.js' },
          ],
        },
        {
          name: 'webhooks',
          nodes: [{ name: 'realtime-hooks.py' }],
        },
        { name: 'README.md' },
      ],
    },
    2: {
      stack: ['Python', 'Speech Recognition', 'TTS', 'Modular AI'],
      nodes: [
        {
          name: 'voice',
          nodes: [
            { name: 'speech-listener.py' },
            { name: 'tts-responder.py' },
          ],
        },
        {
          name: 'skills',
          nodes: [
            { name: 'command-router.py' },
            { name: 'system-tasks.py' },
          ],
        },
        { name: 'README.md' },
      ],
    },
    3: {
      stack: ['Python', 'Web Scraping', 'CSV / JSON', 'Validation'],
      nodes: [
        {
          name: 'spiders',
          nodes: [
            { name: 'job-portals.py' },
            { name: 'ecommerce-crawler.py' },
          ],
        },
        {
          name: 'exports',
          nodes: [
            { name: 'dataset.csv' },
            { name: 'validated.json' },
          ],
        },
        { name: 'README.md' },
      ],
    },
    4: {
      stack: ['Full-Stack', 'Security Charts', 'Filtering', 'Scalable UI'],
      nodes: [
        {
          name: 'api',
          nodes: [
            { name: 'severity-filter.py' },
            { name: 'risk-aggregator.py' },
          ],
        },
        {
          name: 'dashboard',
          nodes: [{ name: 'risk-charts.tsx' }],
        },
        { name: 'README.md' },
      ],
    },
  };

  function buildSideProjectsTree(sideProjects) {
    const list = Array.isArray(sideProjects) ? sideProjects : [];
    return [
      {
        name: 'side-projects',
        defaultOpen: true,
        projectId: list[0] ? list[0].id : 1,
        nodes: list.map((p, idx) => {
          const meta = PROJECT_TREES[p.id] || { stack: ['Code', 'Docs'], nodes: [{ name: 'README.md' }] };
          return {
            name: p.title,
            projectId: p.id,
            defaultOpen: idx === 0,
            stack: meta.stack,
            nodes: meta.nodes.map((child) => ({
              ...child,
              projectId: p.id,
              nodes: child.nodes
                ? child.nodes.map((leaf) => ({ ...leaf, projectId: p.id }))
                : undefined,
            })),
          };
        }),
      },
    ];
  }

  function createFilesystemItem(node, opts) {
    const animated = opts.animated !== false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasChildren = Array.isArray(node.nodes) && node.nodes.length > 0;
    const isFolder = Array.isArray(node.nodes);

    let isOpen = Boolean(node.defaultOpen);

    const li = document.createElement('li');
    li.className = 'fs-item' + (isOpen ? ' is-open' : '');

    const row = document.createElement('div');
    row.className = 'fs-node-row';
    row.setAttribute('role', 'treeitem');
    if (isFolder) row.setAttribute('aria-expanded', String(isOpen));

    let chevronBtn = null;
    if (hasChildren) {
      chevronBtn = document.createElement('button');
      chevronBtn.type = 'button';
      chevronBtn.className = 'fs-chevron-btn';
      chevronBtn.setAttribute('aria-label', 'Toggle ' + node.name);
      const chevronWrap = document.createElement('span');
      chevronWrap.className = 'fs-chevron-icon';
      chevronWrap.innerHTML = CHEVRON_SVG;
      chevronBtn.appendChild(chevronWrap);
      row.appendChild(chevronBtn);
    }

    const iconWrap = document.createElement('span');
    iconWrap.style.display = 'inline-flex';
    iconWrap.innerHTML = isFolder ? FOLDER_SVG : FILE_SVG;
    if (!hasChildren) {
      iconWrap.classList.add('fs-leaf-indent');
    }
    row.appendChild(iconWrap);

    const label = document.createElement('span');
    label.className = 'fs-node-label';
    label.textContent = node.name;
    row.appendChild(label);

    li.appendChild(row);

    let ul = null;
    let childControllers = [];

    if (hasChildren) {
      ul = document.createElement('ul');
      ul.className = 'fs-children';
      ul.setAttribute('role', 'group');

      node.nodes.forEach((child) => {
        const ctrl = createFilesystemItem(child, {
          ...opts,
          path: opts.path.concat(node.name),
        });
        childControllers.push(ctrl);
        ul.appendChild(ctrl.el);
      });

      if (!isOpen) {
        ul.style.height = '0px';
        ul.style.display = 'none';
      }

      li.appendChild(ul);
    }

    function setOpen(next) {
      if (!hasChildren || !ul || next === isOpen) return;
      isOpen = next;
      li.classList.toggle('is-open', isOpen);
      row.setAttribute('aria-expanded', String(isOpen));

      if (!animated || reduceMotion) {
        ul.style.display = isOpen ? '' : 'none';
        ul.style.height = isOpen ? 'auto' : '0px';
        return;
      }

      if (isOpen) {
        ul.style.display = '';
        ul.style.height = '0px';
        const targetH = ul.scrollHeight;
        requestAnimationFrame(() => {
          ul.style.height = targetH + 'px';
        });
        const onEnd = (e) => {
          if (e.propertyName === 'height' && isOpen) {
            ul.style.height = 'auto';
          }
          ul.removeEventListener('transitionend', onEnd);
        };
        ul.addEventListener('transitionend', onEnd);
      } else {
        const curH = ul.scrollHeight;
        ul.style.height = curH + 'px';
        ul.offsetHeight;
        ul.style.height = '0px';
        const onEnd = (e) => {
          if (e.propertyName === 'height' && !isOpen) {
            ul.style.display = 'none';
          }
          ul.removeEventListener('transitionend', onEnd);
        };
        ul.addEventListener('transitionend', onEnd);
      }
    }

    if (chevronBtn) {
      chevronBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setOpen(!isOpen);
      });
    }

    row.addEventListener('click', () => {
      if (hasChildren) {
        setOpen(!isOpen);
      }
      if (typeof opts.onSelect === 'function') {
        opts.onSelect({
          node,
          row,
          path: opts.path.concat(node.name),
        });
      }
    });

    return {
      el: li,
      row,
      node,
      setOpen,
      setAllOpen: (next) => {
        setOpen(next);
        childControllers.forEach((c) => c.setAllOpen(next));
      },
      findFirstProjectNode: (targetId) => {
        if (node.projectId === targetId && node.name !== 'side-projects') {
          return { node, row, path: opts.path.concat(node.name) };
        }
        for (const c of childControllers) {
          const hit = c.findFirstProjectNode(targetId);
          if (hit) return hit;
        }
        return null;
      },
    };
  }

  function openSideProjectModal(project) {
    const modal = document.getElementById('sideProjectModal');
    if (!modal || !project) return;
    const modalTitle = modal.querySelector('.modal-title');
    const modalDescription = modal.querySelector('.modal-description');
    const modalIcon = modal.querySelector('.modal-icon');
    const modalLink = modal.querySelector('.modal-link');

    if (modalTitle) modalTitle.textContent = project.title;
    if (modalDescription) modalDescription.textContent = project.details || project.desc;
    if (modalIcon && typeof sideProjectIcons !== 'undefined') {
      modalIcon.innerHTML = sideProjectIcons[project.icon] || sideProjectIcons.courses || '';
    }
    if (modalLink) {
      if (project.url && project.url !== '#') {
        modalLink.href = project.url;
        modalLink.style.display = 'inline-block';
      } else {
        modalLink.style.display = 'none';
      }
    }
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  function mount(container, options) {
    if (!container) return null;
    const opts = options || {};
    const sideProjects = opts.projects || window.SIDE_PROJECTS || [];
    const nodes = opts.nodes || buildSideProjectsTree(sideProjects);
    const animated = opts.animated !== false;

    const explorer = document.createElement('div');
    explorer.className = 'fs-explorer';

    // Left Tree Pane
    const treePane = document.createElement('div');
    treePane.className = 'fs-tree-pane';

    const topbar = document.createElement('div');
    topbar.className = 'fs-topbar';

    const dots = document.createElement('div');
    dots.className = 'fs-dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<span></span><span></span><span></span>';

    const pathLabel = document.createElement('span');
    pathLabel.className = 'fs-path';
    pathLabel.textContent = '~/dhyey/side-projects';

    let allExpanded = false;
    const toggleAllBtn = document.createElement('button');
    toggleAllBtn.type = 'button';
    toggleAllBtn.className = 'fs-toggle-all';
    toggleAllBtn.textContent = 'Expand All';

    topbar.appendChild(dots);
    topbar.appendChild(pathLabel);
    topbar.appendChild(toggleAllBtn);
    treePane.appendChild(topbar);

    const treeScroll = document.createElement('div');
    treeScroll.className = 'fs-tree-scroll';

    const rootUl = document.createElement('ul');
    rootUl.className = 'fs-list';
    rootUl.setAttribute('role', 'tree');

    // Right Detail Pane
    const detailPane = document.createElement('div');
    detailPane.className = 'fs-detail-pane';

    const detailTop = document.createElement('div');
    const detailCrumb = document.createElement('div');
    detailCrumb.className = 'fs-detail-crumb';

    const detailHead = document.createElement('div');
    detailHead.className = 'fs-detail-head';

    const detailIcon = document.createElement('div');
    detailIcon.className = 'fs-detail-icon';

    const detailTitleWrap = document.createElement('div');
    const detailTitle = document.createElement('h3');
    detailTitle.className = 'fs-detail-title';
    const detailTag = document.createElement('p');
    detailTag.className = 'fs-detail-tag';
    detailTitleWrap.appendChild(detailTitle);
    detailTitleWrap.appendChild(detailTag);

    detailHead.appendChild(detailIcon);
    detailHead.appendChild(detailTitleWrap);

    const detailDesc = document.createElement('p');
    detailDesc.className = 'fs-detail-desc';

    const detailChips = document.createElement('div');
    detailChips.className = 'fs-detail-chips';

    detailTop.appendChild(detailCrumb);
    detailTop.appendChild(detailHead);
    detailTop.appendChild(detailDesc);
    detailTop.appendChild(detailChips);

    const detailActions = document.createElement('div');
    detailActions.className = 'fs-detail-actions';

    const detailHint = document.createElement('span');
    detailHint.className = 'fs-detail-hint';
    detailHint.textContent = 'Select any folder or file';

    const detailBtn = document.createElement('button');
    detailBtn.type = 'button';
    detailBtn.className = 'fs-detail-btn';
    detailBtn.textContent = 'Full Overview \u2192';

    detailActions.appendChild(detailHint);
    detailActions.appendChild(detailBtn);

    detailPane.appendChild(detailTop);
    detailPane.appendChild(detailActions);

    let activeProject = sideProjects[0] || null;
    let selectedRow = null;

    function selectEntry(entry) {
      if (selectedRow) selectedRow.classList.remove('is-selected');
      selectedRow = entry.row;
      if (selectedRow) selectedRow.classList.add('is-selected');

      const pid = entry.node.projectId || (sideProjects[0] && sideProjects[0].id);
      const proj = sideProjects.find((p) => p.id === pid) || sideProjects[0];
      if (!proj) return;
      activeProject = proj;

      detailCrumb.textContent = '~/' + entry.path.join('/');
      detailTitle.textContent = proj.title;
      detailTag.textContent = proj.desc;
      detailDesc.textContent = proj.details || proj.desc;

      if (typeof sideProjectIcons !== 'undefined') {
        detailIcon.innerHTML = sideProjectIcons[proj.icon] || sideProjectIcons.courses || '';
      }

      const stack = (PROJECT_TREES[proj.id] && PROJECT_TREES[proj.id].stack) || [];
      detailChips.innerHTML = '';
      stack.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'fs-detail-chip';
        span.textContent = tag;
        detailChips.appendChild(span);
      });
    }

    const controllers = nodes.map((n) =>
      createFilesystemItem(n, {
        animated,
        path: [],
        onSelect: selectEntry,
      })
    );
    controllers.forEach((c) => rootUl.appendChild(c.el));

    toggleAllBtn.addEventListener('click', () => {
      allExpanded = !allExpanded;
      toggleAllBtn.textContent = allExpanded ? 'Collapse All' : 'Expand All';
      controllers.forEach((c) => c.setAllOpen(allExpanded));
    });

    detailBtn.addEventListener('click', () => {
      if (activeProject) openSideProjectModal(activeProject);
    });

    treeScroll.appendChild(rootUl);
    treePane.appendChild(treeScroll);

    explorer.appendChild(treePane);
    explorer.appendChild(detailPane);

    container.innerHTML = '';
    container.appendChild(explorer);

    if (sideProjects[0]) {
      for (const c of controllers) {
        const hit = c.findFirstProjectNode(sideProjects[0].id);
        if (hit) {
          selectEntry(hit);
          break;
        }
      }
    }

    return { selectEntry };
  }

  window.FilesystemItem = {
    mount,
    createFilesystemItem,
    buildSideProjectsTree,
  };

  document.addEventListener('DOMContentLoaded', () => {
    const target = document.getElementById('sideProjectsFilesystem');
    if (target) mount(target);
  });
})();
