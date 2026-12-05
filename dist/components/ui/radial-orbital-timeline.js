// Radial Orbital Timeline Component
// Converted from React/Tailwind to vanilla JavaScript

class RadialOrbitalTimeline {
  constructor(container, data) {
    this.container = container;
    this.data = data;
    this.expandedItems = {};
    this.viewMode = "orbital";
    this.rotationAngle = 0;
    this.autoRotate = true;
    this.pulseEffect = {};
    this.centerOffset = { x: 0, y: 0 };
    this.activeNodeId = null;
    this.containerRef = null;
    this.orbitRef = null;
    this.nodeRefs = {};
    
    this.init();
  }

  init() {
    this.render();
    this.setupEventListeners();
    this.startAutoRotation();
    
    // Add resize listener for better responsiveness
    window.addEventListener('resize', () => {
      this.updateNodePositions();
    });
  }

  setupEventListeners() {
    // We'll set up event listeners after rendering
  }

  setupLucideIcons() {
    // Render custom logo SVG when provided, otherwise fall back to Lucide icon
    this.data.forEach(item => {
      const nodeElement = this.nodeRefs[item.id];
      if (nodeElement) {
        const iconContainer = nodeElement.querySelector('.rot-node-circle');
        if (iconContainer) {
          iconContainer.innerHTML = '';

          if (item.iconSvg) {
            iconContainer.innerHTML = item.iconSvg;
          } else {
            const iconElement = document.createElement('i');
            iconElement.setAttribute('data-lucide', item.lucideIcon || 'check');
            iconElement.style.width = '18px';
            iconElement.style.height = '18px';
            iconContainer.appendChild(iconElement);
          }
        }
      }
    });
  }

  startAutoRotation() {
    if (this._rotationRaf) cancelAnimationFrame(this._rotationRaf);
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(now - lastTime, 100);
      lastTime = now;

      if (this.autoRotate && this.viewMode === "orbital") {
        this.rotationAngle = (this.rotationAngle + (dt * 0.008)) % 360;
        this.updateNodePositions();
      }
      this._rotationRaf = requestAnimationFrame(tick);
    };

    this._rotationRaf = requestAnimationFrame(tick);
  }

  handleContainerClick(e) {
    if (!e.target.closest('.rot-node') && !e.target.closest('.rot-detail-card')) {
      this.expandedItems = {};
      this.activeNodeId = null;
      this.pulseEffect = {};
      this.autoRotate = true;
      this.updateNodePositions();
    }
  }

  toggleItem(id) {
    const wasExpanded = Boolean(this.expandedItems[id]);

    // Close all items first
    Object.keys(this.expandedItems).forEach((key) => {
      this.expandedItems[parseInt(key, 10)] = false;
    });

    if (wasExpanded) {
      // Closing clicked item
      this.activeNodeId = null;
      this.autoRotate = true;
      this.pulseEffect = {};
    } else {
      // Opening clicked item in place (no teleporting nodes around the ring)
      this.expandedItems[id] = true;
      this.activeNodeId = id;
      this.autoRotate = false;

      const relatedItems = this.getRelatedItems(id);
      this.pulseEffect = {};
      relatedItems.forEach((relId) => {
        this.pulseEffect[relId] = true;
      });
    }

    this.updateNodePositions();
  }

  centerViewOnNode(nodeId) {
    if (this.viewMode !== "orbital") return;

    const nodeIndex = this.data.findIndex((item) => item.id === nodeId);
    const totalNodes = this.data.length;
    const targetAngle = (nodeIndex / totalNodes) * 360;

    this.rotationAngle = 270 - targetAngle;
    this.updateNodePositions();
  }

  calculateNodePosition(index, total) {
    const angle = ((index / total) * 360 + this.rotationAngle) % 360;
    // Adjust radius based on screen size for better mobile responsiveness
    const baseRadius = 200;
    const radius = window.innerWidth < 768 ? baseRadius * 0.8 : baseRadius;
    const radian = (angle * Math.PI) / 180;

    const x = radius * Math.cos(radian) + this.centerOffset.x;
    const y = radius * Math.sin(radian) + this.centerOffset.y;

    const zIndex = Math.round(100 + 50 * Math.cos(radian));
    const opacity = Math.max(
      0.85,
      Math.min(1, 0.85 + 0.15 * ((1 + Math.sin(radian)) / 2))
    );

    return { x, y, angle, zIndex, opacity };
  }

  getRelatedItems(itemId) {
    const currentItem = this.data.find((item) => item.id === itemId);
    return currentItem ? currentItem.relatedIds : [];
  }

  isRelatedToActive(itemId) {
    if (!this.activeNodeId) return false;
    const relatedItems = this.getRelatedItems(this.activeNodeId);
    return relatedItems.includes(itemId);
  }

  getStatusStyles(status) {
    switch (status) {
      case "completed":
        return "text-white bg-black border-white";
      case "in-progress":
        return "text-black bg-white border-black";
      case "pending":
        return "text-white bg-black/40 border-white/50";
      default:
        return "text-white bg-black/40 border-white/50";
    }
  }

  updateNodePositions() {
    this.data.forEach((item, index) => {
      const position = this.calculateNodePosition(index, this.data.length);
      const isExpanded = this.expandedItems[item.id];
      const isRelated = this.isRelatedToActive(item.id);
      const isPulsing = this.pulseEffect[item.id];
      
      const nodeElement = this.nodeRefs[item.id];
      if (nodeElement) {
        // Update node position
        nodeElement.style.transform = `translate(${position.x}px, ${position.y}px)`;
        nodeElement.style.zIndex = isExpanded ? 200 : position.zIndex;
        nodeElement.style.opacity = isExpanded ? 1 : position.opacity;
        
        // Update node styles only when state changes (avoids retriggering CSS transitions)
        const nodeCircle = nodeElement.querySelector('.rot-node-circle');
        if (nodeCircle) {
          nodeCircle.classList.toggle('rot-expanded', Boolean(isExpanded));
          nodeCircle.classList.toggle('rot-related', Boolean(!isExpanded && isRelated));
        }

        // Update pulse effect
        const pulseElement = nodeElement.querySelector('.rot-pulse');
        if (pulseElement) {
          pulseElement.classList.toggle('rot-pulse-active', Boolean(isPulsing));
        }

        // Update title
        const titleElement = nodeElement.querySelector('.rot-node-title');
        if (titleElement) {
          titleElement.classList.toggle('rot-title-expanded', Boolean(isExpanded));
        }
      }
    });

    // Render/update the centered detail card for the selected item only
    this.updateDetailCard();
  }

  updateDetailCard() {
    const cardHost = this.container.querySelector('#rot-detail-card');
    if (!cardHost) return;

    const activeItem = this.activeNodeId ? this.data.find((d) => d.id === this.activeNodeId) : null;
    if (!activeItem) {
      cardHost.style.display = 'none';
      cardHost.innerHTML = '';
      return;
    }

    cardHost.innerHTML = `
      <button type="button" class="rot-card-close" aria-label="Close skill details">&times;</button>
      <div class="rot-card-header">
        <span class="rot-card-badge ${this.getStatusStyles(activeItem.status)}">
          ${activeItem.status === "completed" ? "COMPLETE" : activeItem.status === "in-progress" ? "IN PROGRESS" : "PENDING"}
        </span>
        <span class="rot-card-date">${activeItem.date}</span>
      </div>
      <div class="rot-card-title">${activeItem.title}</div>
      <div class="rot-card-content">${activeItem.content}</div>
      <div class="rot-card-energy">
        <div class="rot-energy-label">
          <svg class="rot-energy-icon" xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2v10l4-2" />
            <path d="M12 22c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z" />
          </svg>
          Energy Level
        </div>
        <span class="rot-energy-value">${activeItem.energy}%</span>
        <div class="rot-energy-bar">
          <div class="rot-energy-fill" style="width: ${activeItem.energy}%"></div>
        </div>
      </div>
      ${activeItem.relatedIds.length > 0 ? `
        <div class="rot-card-related">
          <div class="rot-related-label">Related Items</div>
          <div class="rot-related-items">
            ${activeItem.relatedIds.map(relatedId => {
              const relatedItem = this.data.find(i => i.id === relatedId);
              return relatedItem ? `<button type="button" class="rot-related-item" data-related-id="${relatedItem.id}">${relatedItem.title}</button>` : '';
            }).join('')}
          </div>
        </div>
      ` : ''}
    `;
    cardHost.style.display = 'block';
  }

  render() {
    const timelineHTML = `
      <div class="rot-container">
        <div class="rot-wrapper">
          <div class="rot-orbit" id="rot-orbit">
            <!-- Center Core -->
            <div class="rot-core">
              <div class="rot-core-ping"></div>
              <div class="rot-core-ping rot-core-ping-delayed"></div>
              <div class="rot-core-inner"></div>
            </div>
            
            <!-- Orbit Ring -->
            <div class="rot-orbit-ring"></div>
            
            <!-- Nodes -->
            ${this.data.map((item) => {
              return `
                <div class="rot-node" data-id="${item.id}" id="rot-node-${item.id}">
                  <!-- Pulse Effect -->
                  <div class="rot-pulse"></div>
                  
                  <!-- Node Circle -->
                  <div class="rot-node-circle" data-lucide-icon="${item.lucideIcon || 'check'}">
                    <!-- Icon initialized here -->
                  </div>
                  
                  <!-- Node Title -->
                  <div class="rot-node-title">${item.title}</div>
                </div>
              `;
            }).join('')}

            <!-- Centered Detail Card -->
            <div class="rot-node-card rot-detail-card" id="rot-detail-card"></div>
          </div>
        </div>
      </div>
    `;

    this.container.innerHTML = timelineHTML;
    
    // Set up references
    this.containerRef = this.container;
    this.orbitRef = this.container.querySelector('#rot-orbit');
    
    // Set up node references
    this.data.forEach(item => {
      this.nodeRefs[item.id] = this.container.querySelector(`#rot-node-${item.id}`);
    });
    
    // Add event listeners
    this.container.addEventListener('click', (e) => {
      const closeBtn = e.target.closest('.rot-card-close');
      if (closeBtn) {
        e.stopPropagation();
        this.expandedItems = {};
        this.activeNodeId = null;
        this.pulseEffect = {};
        this.autoRotate = true;
        this.updateNodePositions();
        return;
      }

      const relatedBtn = e.target.closest('[data-related-id]');
      if (relatedBtn) {
        e.stopPropagation();
        const relatedId = parseInt(relatedBtn.getAttribute('data-related-id'), 10);
        if (!Number.isNaN(relatedId)) {
          this.expandedItems[relatedId] = false;
          this.toggleItem(relatedId);
        }
        return;
      }

      const nodeElement = e.target.closest('.rot-node');
      if (nodeElement) {
        e.stopPropagation();
        const nodeId = parseInt(nodeElement.getAttribute('data-id'), 10);
        this.toggleItem(nodeId);
      } else {
        this.handleContainerClick(e);
      }
    });
    
    // Set up Lucide icons
    this.setupLucideIcons();
    
    // Initialize Lucide icons if available
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
    
    // Update positions after initial render
    setTimeout(() => {
      this.updateNodePositions();
    }, 100);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = RadialOrbitalTimeline;
} else {
  window.RadialOrbitalTimeline = RadialOrbitalTimeline;
}