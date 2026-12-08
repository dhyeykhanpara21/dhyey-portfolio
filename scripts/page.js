// Utilities
const qs = (s, el=document) => el.querySelector(s);
const qsa = (s, el=document) => [...el.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded', () => {
  // Loader
  setTimeout(() => { 
    const l = qs('#loader'); 
    if (l) l.style.display = 'none'; 
  }, 400);

  // Mobile menu toggle
  const mobileMenuToggle = qs('#mobileMenuToggle');
  const mobileMenuClose = qs('#mobileMenuClose');
  const mobileMenu = qs('#mobileMenu');
  
  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', () => {
      mobileMenu.classList.add('show');
      document.body.style.overflow = 'hidden';
    });
  }
  
  if (mobileMenuClose && mobileMenu) {
    mobileMenuClose.addEventListener('click', () => {
      mobileMenu.classList.remove('show');
      document.body.style.overflow = '';
    });
  }
  
  // Close mobile menu when clicking a link
  qsa('.mobile-menu-item').forEach(item => {
    item.addEventListener('click', () => {
      if (mobileMenu) {
        mobileMenu.classList.remove('show');
        document.body.style.overflow = '';
      }
    });
  });

  // Add active class to current page link (supports both /skills and /skills.html)
  const rawSlug = (window.location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
  qsa('.mobile-menu-item').forEach(link => {
    const href = (link.getAttribute('href') || '').replace(/\.html$/i, '');
    if (href === '/' && (!rawSlug || rawSlug === 'index')) {
      link.classList.add('active');
    } else if (rawSlug && href === `/${rawSlug}`) {
      link.classList.add('active');
    }
  });

  // Photo lightbox popup for gallery and journey images
  initPhotoLightbox();
});

function initPhotoLightbox() {
  const photos = qsa('.about-gallery img, .journey-images img');
  if (!photos.length) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'photo-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Photo preview');
  lightbox.innerHTML = `
    <button type="button" class="photo-lightbox-close" aria-label="Close photo">&times;</button>
    <button type="button" class="photo-lightbox-nav photo-lightbox-prev" aria-label="Previous photo">&#8249;</button>
    <div class="photo-lightbox-content">
      <img class="photo-lightbox-img" src="" alt="" />
    </div>
    <button type="button" class="photo-lightbox-nav photo-lightbox-next" aria-label="Next photo">&#8250;</button>
  `;
  document.body.appendChild(lightbox);

  const imgEl = qs('.photo-lightbox-img', lightbox);
  const closeBtn = qs('.photo-lightbox-close', lightbox);
  const prevBtn = qs('.photo-lightbox-prev', lightbox);
  const nextBtn = qs('.photo-lightbox-next', lightbox);
  let activeIndex = 0;

  const showPhoto = (index) => {
    activeIndex = (index + photos.length) % photos.length;
    const target = photos[activeIndex];
    imgEl.src = target.src;
    imgEl.alt = target.alt || 'Photo preview';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  photos.forEach((photo, idx) => {
    photo.setAttribute('tabindex', '0');
    photo.addEventListener('click', () => showPhoto(idx));
    photo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showPhoto(idx);
      }
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPhoto(activeIndex - 1);
  });
  nextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    showPhoto(activeIndex + 1);
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(activeIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(activeIndex + 1);
  });
}