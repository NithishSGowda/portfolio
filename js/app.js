/* ==========================================================================
   Nithish S Gowda — Shared Interactive Module (js/app.js)
   Handles: Header/Mobile nav, 3D tilt & parallax, optional Three.js backdrop,
   reusable slide deck carousel, modals, lightbox, SGPA chart & toggle,
   skill cluster filter/slider, and contact form validation + copy email.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA || {};
  const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     Utilities
  -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* --------------------------------------------------------------------------
     Header, Active Route & Mobile Menu
  -------------------------------------------------------------------------- */
  function initNavigation() {
    const header = document.querySelector('.site-header');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const mobileDrawer = document.querySelector('.mobile-drawer');

    const updateScroll = () => {
      if (!header) return;
      header.classList.toggle('scrolled', window.scrollY > 18);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.toggle('open');
        mobileBtn.setAttribute('aria-expanded', String(isOpen));
        mobileBtn.textContent = isOpen ? '✕' : '☰';
      });
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('open');
          mobileBtn.setAttribute('aria-expanded', 'false');
          mobileBtn.textContent = '☰';
        });
      });
    }

    // Highlight active page link
    const currentPath = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-link, .mobile-drawer a').forEach((link) => {
      const href = (link.getAttribute('href') || '').replace(/^\.\//, '').toLowerCase();
      if (href === currentPath || (currentPath === '' && href === 'index.html')) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal Observer
  -------------------------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in-view'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
    );
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15) {
        el.classList.add('in-view');
      } else {
        observer.observe(el);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Subtle CSS 3D Perspective Tilt + Pointer Parallax
  -------------------------------------------------------------------------- */
  function initMotion3D() {
    if (REDUCED_MOTION || window.matchMedia('(pointer: coarse)').matches) return;

    // Perspective card tilt
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-py * 5.5).toFixed(2);
        const ry = (px * 6.5).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)';
      });
    });

    // Subtle 3D tilt parallax on background extruded name (works on Home AND all opened radial stages)
    window.addEventListener(
      'pointermove',
      (e) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        document.querySelectorAll('.bg-name-banner span').forEach((span) => {
          span.style.transform = `rotateX(${(10 - ny * 12).toFixed(2)}deg) rotateY(${(nx * 14).toFixed(2)}deg) translateZ(-30px)`;
        });
      },
      { passive: true }
    );

    // Hero layered 3D studio stage parallax
    const studioStage = document.querySelector('.studio-stage-3d');
    if (studioStage) {
      const slab = studioStage.querySelector('.center-slab-3d');
      const leftCol = studioStage.querySelector('.win-column.left');
      const rightCol = studioStage.querySelector('.win-column.right');
      const sculpture = studioStage.querySelector('.sculpture-layer');
      const portrait = studioStage.querySelector('.portrait-layer');
      window.addEventListener(
        'pointermove',
        (e) => {
          if (window.innerWidth <= 1080) return;
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          if (slab && !e.target.closest('#avatar-3d-canvas-wrap')) {
            slab.style.transform = `rotateY(${(nx * 2.5).toFixed(2)}deg) rotateX(${(-ny * 1.8).toFixed(2)}deg)`;
          }
          if (leftCol) {
            leftCol.style.transform = `rotateY(${(10 + nx * 6).toFixed(2)}deg) translate3d(${(nx * -10).toFixed(1)}px, ${(ny * -8).toFixed(1)}px, 18px)`;
          }
          if (rightCol) {
            rightCol.style.transform = `rotateY(${(-10 + nx * 6).toFixed(2)}deg) translate3d(${(nx * -10).toFixed(1)}px, ${(ny * -8).toFixed(1)}px, 18px)`;
          }
          if (sculpture) {
            sculpture.style.transform = `translate3d(${(nx * -14).toFixed(1)}px, ${(ny * -8).toFixed(1)}px, 0) scale(1.04)`;
          }
          if (portrait) {
            portrait.style.transform = `translate3d(${(nx * 12).toFixed(1)}px, ${(ny * 5).toFixed(1)}px, 0)`;
          }
        },
        { passive: true }
      );
    }
  }

  /* --------------------------------------------------------------------------
     Optional Lightweight Three.js Sculptural Backdrop (DPR <= 1.5)
  -------------------------------------------------------------------------- */
  function initThreeBackdrop() {
    if (REDUCED_MOTION) return;
    if (typeof window.THREE === 'undefined') return;
    const canvas = document.getElementById('three-backdrop');
    if (!canvas) return;

    try {
      const THREE = window.THREE;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.z = 7.5;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Subtle monochrome architectural icosahedron wireframe
      const geo = new THREE.IcosahedronGeometry(2.6, 1);
      const wire = new THREE.EdgesGeometry(geo);
      const mat = new THREE.LineBasicMaterial({ color: 0x2c3525, transparent: true, opacity: 0.16 });
      const mesh = new THREE.LineSegments(wire, mat);
      mesh.position.set(0, 0.1, -1.5);
      scene.add(mesh);

      let mouseX = 0;
      let mouseY = 0;
      window.addEventListener(
        'pointermove',
        (e) => {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 0.45;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 0.3;
        },
        { passive: true }
      );

      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', onResize, { passive: true });

      let rafId = null;
      const animate = () => {
        mesh.rotation.y += 0.0014;
        mesh.rotation.x += 0.0007;
        mesh.position.x += (mouseX - mesh.position.x) * 0.03;
        mesh.position.y += (-mouseY + 0.1 - mesh.position.y) * 0.03;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      animate();

      window.addEventListener('beforeunload', () => {
        if (rafId) cancelAnimationFrame(rafId);
        renderer.dispose();
        geo.dispose();
        wire.dispose();
        mat.dispose();
      });
    } catch (_err) {
      // Fail silently if WebGL is unavailable
      canvas.style.display = 'none';
    }
  }

  /* --------------------------------------------------------------------------
     Interactive 3D Portrait Model Viewer (Hover / Drag Only — NO Auto-Spin)
  -------------------------------------------------------------------------- */
  function initPortrait3DRotor() {
    const scene = document.getElementById('portrait-3d-scene');
    const rotor = document.getElementById('portrait-3d-rotor');
    const resetBtn = document.getElementById('reset-3d-btn');
    if (!scene || !rotor) return;

    let angleY = 0;
    let angleX = 0;
    let targetY = 0;
    let targetX = 0;
    let isDragging = false;
    let isHovering = false;
    let lastX = 0;
    let lastY = 0;
    let velocityX = 0;

    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        targetY = 0;
        targetX = 0;
        velocityX = 0;
      });
    }

    // Double-click anywhere on the model resets smoothly to front
    scene.addEventListener('dblclick', () => {
      targetY = 0;
      targetX = 0;
      velocityX = 0;
    });

    // Subtle magnetic 3D look-at rotation when hovering near the portrait
    scene.addEventListener('pointerenter', () => {
      isHovering = true;
    });

    scene.addEventListener('pointerleave', () => {
      isHovering = false;
      if (!isDragging) {
        // Return gently to nearest front-facing orientation if only tilted by hover
        const norm = ((targetY % 360) + 360) % 360;
        if (norm < 35 || norm > 325) {
          targetY = 0;
        }
        targetX = 0;
      }
    });

    scene.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velocityX = 0;
      scene.setPointerCapture(e.pointerId);
    });

    scene.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        targetY += dx * 0.7;
        targetX = Math.max(-18, Math.min(18, targetX - dy * 0.25));
        velocityX = dx * 0.22;
      } else if (isHovering && !REDUCED_MOTION) {
        // Rotate gently toward cursor like an interactive 3D robot/model
        const rect = scene.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetY = nx * 42;
        targetX = -ny * 18;
      }
    });

    const endDrag = () => {
      isDragging = false;
    };
    scene.addEventListener('pointerup', endDrag);
    scene.addEventListener('pointercancel', endDrag);

    const tick = () => {
      if (!isDragging && Math.abs(velocityX) > 0.04) {
        targetY += velocityX;
        velocityX *= 0.92;
      }

      // Smooth damped interpolation toward target angle
      angleY += (targetY - angleY) * 0.14;
      angleX += (targetX - angleX) * 0.14;

      rotor.style.transform = `rotateX(${angleX.toFixed(2)}deg) rotateY(${angleY.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------------------------
     Hero Portrait Graceful Fallback
  -------------------------------------------------------------------------- */
  function initPortraitFallback() {
    const img = document.getElementById('hero-portrait');
    const fallback = document.getElementById('portrait-fallback');
    if (!img || !fallback) return;

    const showFallback = () => {
      img.style.display = 'none';
      fallback.classList.add('visible');
    };

    if (!img.getAttribute('src')) {
      showFallback();
      return;
    }

    img.addEventListener('error', showFallback);
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  }

  /* --------------------------------------------------------------------------
     Reusable Slide Deck Carousel Engine
     (Prev/Next, Keyboard Arrows, Dots, Touch/Drag Swipe)
  -------------------------------------------------------------------------- */
  function createSlideDeck(rootEl) {
    if (!rootEl) return null;
    const viewport = rootEl.querySelector('.deck-viewport');
    const track = rootEl.querySelector('.deck-track');
    const slides = Array.from(rootEl.querySelectorAll('.deck-slide'));
    const prevBtn = rootEl.querySelector('[data-deck-prev]');
    const nextBtn = rootEl.querySelector('[data-deck-next]');
    const dotsWrap = rootEl.querySelector('.deck-dots');
    const counter = rootEl.querySelector('[data-deck-counter]');

    if (!viewport || !track || !slides.length) return null;

    let index = 0;
    const total = slides.length;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'deck-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goTo(i));
        dotsWrap.appendChild(dot);
      });
    }

    function update() {
      track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.style.opacity = active ? '1' : '0.45';
        slide.style.transform = active ? 'scale(1)' : 'scale(0.97)';
        slide.setAttribute('aria-hidden', String(!active));
      });
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.deck-dot').forEach((d, i) => {
          d.classList.toggle('active', i === index);
        });
      }
      if (counter) {
        counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
    }

    function goTo(nextIndex) {
      index = ((nextIndex % total) + total) % total;
      update();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(index - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(index + 1));

    // Keyboard navigation when focused or hovering
    rootEl.setAttribute('tabindex', '0');
    rootEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1);
      }
    });

    // Touch / drag swipe support
    let startX = 0;
    let deltaX = 0;
    let dragging = false;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      track.style.transition = 'none';
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      const pct = (deltaX / Math.max(viewport.offsetWidth, 1)) * 100;
      track.style.transform = `translate3d(${-index * 100 + pct}%, 0, 0)`;
    });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      track.style.transition = '';
      if (deltaX < -60) goTo(index + 1);
      else if (deltaX > 60) goTo(index - 1);
      else update();
      deltaX = 0;
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    update();
    return { goTo, next: () => goTo(index + 1), prev: () => goTo(index - 1) };
  }

  /* --------------------------------------------------------------------------
     Modal & Lightbox Helpers
  -------------------------------------------------------------------------- */
  function openModal(html) {
    let backdrop = document.getElementById('global-modal');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'global-modal';
      backdrop.className = 'modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `<div class="modal-panel"><button class="modal-close" type="button" aria-label="Close modal">✕</button><div class="modal-body"></div></div>`;
      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
      backdrop.querySelector('.modal-close').addEventListener('click', closeModal);
    }
    backdrop.querySelector('.modal-body').innerHTML = html;
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Bind lightbox images inside modal
    backdrop.querySelectorAll('[data-lightbox-src]').forEach((img) => {
      img.addEventListener('click', () => {
        const group = Array.from(backdrop.querySelectorAll('[data-lightbox-src]')).map((el) => ({
          src: el.getAttribute('data-lightbox-src'),
          caption: el.getAttribute('data-lightbox-caption') || ''
        }));
        const start = group.findIndex((g) => g.src === img.getAttribute('data-lightbox-src'));
        openLightbox(group, Math.max(0, start));
      });
    });
  }

  function closeModal() {
    const backdrop = document.getElementById('global-modal');
    if (backdrop) backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  let lightboxState = { items: [], index: 0 };
  function openLightbox(items, startIndex = 0) {
    if (!items.length) return;
    lightboxState = { items, index: startIndex };

    let lb = document.getElementById('global-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'global-lightbox';
      lb.className = 'lightbox-backdrop';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <div class="lightbox-inner">
          <img src="" alt="Preview" />
          <div class="lightbox-caption"></div>
          <div class="lightbox-controls">
            <button type="button" class="circle-btn" data-lb-prev aria-label="Previous image">←</button>
            <button type="button" class="circle-btn" data-lb-close aria-label="Close lightbox">✕</button>
            <button type="button" class="circle-btn" data-lb-next aria-label="Next image">→</button>
          </div>
        </div>
      `;
      document.body.appendChild(lb);

      lb.addEventListener('click', (e) => {
        if (e.target === lb) closeLightbox();
      });
      lb.querySelector('[data-lb-close]').addEventListener('click', closeLightbox);
      lb.querySelector('[data-lb-prev]').addEventListener('click', () => stepLightbox(-1));
      lb.querySelector('[data-lb-next]').addEventListener('click', () => stepLightbox(1));
    }

    renderLightbox();
    lb.classList.add('open');
  }

  function renderLightbox() {
    const lb = document.getElementById('global-lightbox');
    if (!lb) return;
    const item = lightboxState.items[lightboxState.index];
    lb.querySelector('img').src = item.src;
    lb.querySelector('img').alt = item.caption || 'Certificate or event preview';
    lb.querySelector('.lightbox-caption').textContent =
      `${item.caption || 'Preview'} (${lightboxState.index + 1} / ${lightboxState.items.length})`;
  }

  function stepLightbox(delta) {
    const n = lightboxState.items.length;
    if (!n) return;
    lightboxState.index = ((lightboxState.index + delta) % n + n) % n;
    renderLightbox();
  }

  function closeLightbox() {
    const lb = document.getElementById('global-lightbox');
    if (lb) lb.classList.remove('open');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeModal();
    }
    const lb = document.getElementById('global-lightbox');
    if (lb && lb.classList.contains('open')) {
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    }
  });

  /* --------------------------------------------------------------------------
     Project Detail Modal
  -------------------------------------------------------------------------- */
  function openProjectDetail(projectId) {
    const project = (DATA.projects || []).find((p) => p.id === projectId);
    if (!project) return;
    openModal(`
      <span class="eyebrow">${escapeHtml(project.categoryLabel)} &middot; ${escapeHtml(project.year)}</span>
      <h2 class="section-title" style="margin-top:0.5rem;">${escapeHtml(project.title)}</h2>
      <img class="modal-media" src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" />
      <p style="color:var(--ink-secondary);margin-bottom:1rem;">${escapeHtml(project.fullDescription)}</p>
      <div class="deck-tags" style="margin-bottom:1.25rem;">
        ${project.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="modal-columns">
        <div>
          <h3 class="mono" style="font-size:0.78rem;letter-spacing:0.1em;text-transform:uppercase;">Key Features</h3>
          <ul class="modal-list">
            ${project.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
          </ul>
        </div>
        <div>
          <h3 class="mono" style="font-size:0.78rem;letter-spacing:0.1em;text-transform:uppercase;">Architecture Workflow</h3>
          <ul class="modal-list">
            ${project.workflow.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
          </ul>
        </div>
      </div>
      <div class="deck-actions" style="margin-top:1.75rem;padding-top:1.25rem;border-top:1px solid var(--border-hairline);">
        <a class="btn btn-primary" href="${escapeHtml(project.github)}" target="_blank" rel="noopener noreferrer">View Source on GitHub ↗</a>
        <a class="btn btn-outline" href="./contact.html">Discuss This Project</a>
      </div>
    `);
  }

  /* --------------------------------------------------------------------------
     Page: Home (index.html)
  -------------------------------------------------------------------------- */
  function initHomePage() {
    const deckTrack = document.getElementById('home-deck-track');
    if (!deckTrack) return;

    const featured = (DATA.projects || []).filter((p) => p.featured);
    deckTrack.innerHTML = featured
      .map(
        (p, idx) => `
      <div class="deck-slide">
        <article class="glass-panel deck-card">
          <div class="deck-media">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
            <span class="deck-media-badge">${String(idx + 1).padStart(2, '0')} &middot; ${escapeHtml(p.categoryLabel)}</span>
          </div>
          <div class="deck-content">
            <div>
              <span class="eyebrow">Featured Work &middot; ${escapeHtml(p.year)}</span>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
              <div class="deck-tags">
                ${p.tech.slice(0, 4).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <div class="deck-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(p.id)}">Inspect Case Study</button>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            </div>
          </div>
        </article>
      </div>`
      )
      .join('');

    deckTrack.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectDetail(btn.getAttribute('data-open-project')));
    });

    createSlideDeck(document.getElementById('home-deck'));
  }

  /* --------------------------------------------------------------------------
     Page: Projects (projects.html)
  -------------------------------------------------------------------------- */
  function initProjectsPage() {
    const grid = document.getElementById('projects-grid');
    const deckTrack = document.getElementById('projects-deck-track');
    if (!grid || !deckTrack) return;

    const projects = DATA.projects || [];

    // Slide switcher
    deckTrack.innerHTML = projects
      .map(
        (p, i) => `
      <div class="deck-slide">
        <article class="glass-panel deck-card">
          <div class="deck-media">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
            <span class="deck-media-badge">${String(i + 1).padStart(2, '0')} &middot; ${escapeHtml(p.categoryLabel)}</span>
          </div>
          <div class="deck-content">
            <div>
              <span class="eyebrow">Project Archive &middot; ${escapeHtml(p.year)}</span>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.description)}</p>
              <div class="deck-tags">
                ${p.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <div class="deck-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(p.id)}">Open Detail Drawer</button>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">Repository ↗</a>
            </div>
          </div>
        </article>
      </div>`
      )
      .join('');

    deckTrack.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectDetail(btn.getAttribute('data-open-project')));
    });
    createSlideDeck(document.getElementById('projects-deck'));

    // Grid with category filter
    const renderGrid = (filter) => {
      const list = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
      grid.innerHTML = list
        .map(
          (p) => `
        <article class="glass-panel project-card tilt-card">
          <div class="project-card-media">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
          </div>
          <div class="project-card-body">
            <span class="eyebrow">${escapeHtml(p.categoryLabel)} &middot; ${escapeHtml(p.year)}</span>
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="deck-tags">
              ${p.tech.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
            </div>
            <div class="project-card-footer">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(p.id)}">Details</button>
              <a class="btn btn-outline btn-sm" href="${escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            </div>
          </div>
        </article>`
        )
        .join('');

      grid.querySelectorAll('[data-open-project]').forEach((btn) => {
        btn.addEventListener('click', () => openProjectDetail(btn.getAttribute('data-open-project')));
      });
    };

    renderGrid('all');
    document.querySelectorAll('[data-project-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-project-filter]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderGrid(tab.getAttribute('data-project-filter'));
      });
    });
  }

  /* --------------------------------------------------------------------------
     Page: Academics (academics.html) — SGPA Chart & View Toggle
  -------------------------------------------------------------------------- */
  function initAcademicsPage() {
    const chartContainer = document.getElementById('sgpa-view-container');
    const timelineEl = document.getElementById('education-timeline');
    if (!chartContainer || !timelineEl) return;

    const sems = DATA.semesters || [];
    const edus = DATA.education || [];

    // Education timeline
    timelineEl.innerHTML = edus
      .map(
        (e) => `
      <article class="glass-panel timeline-card">
        <div>
          <div class="timeline-period">${escapeHtml(e.period)}</div>
          ${e.usn ? `<div class="tag" style="margin-top:0.55rem;">USN: ${escapeHtml(e.usn)}</div>` : ''}
        </div>
        <div>
          <h3>${escapeHtml(e.degree)}</h3>
          <div class="timeline-inst">${escapeHtml(e.institution)}</div>
          <div class="timeline-loc">${escapeHtml(e.location)}</div>
          <ul class="timeline-list">
            ${e.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
          </ul>
        </div>
        <div>
          <span class="tag tag-dark">${escapeHtml(e.grade)}</span>
        </div>
      </article>`
      )
      .join('');

    const renderLineChart = () => {
      const w = 680;
      const h = 270;
      const padL = 56;
      const padR = 40;
      const padT = 36;
      const padB = 46;
      const minV = 4.5;
      const maxV = 10.0;
      const xStep = (w - padL - padR) / Math.max(sems.length - 1, 1);
      const yOf = (v) => padT + ((maxV - v) / (maxV - minV)) * (h - padT - padB);

      const pts = sems.map((s, i) => ({ x: padL + i * xStep, y: yOf(s.sgpa), ...s }));
      const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)},${h - padB} L ${pts[0].x.toFixed(1)},${h - padB} Z`;

      const gridLines = [5, 6, 7, 8, 9, 10]
        .map(
          (g) => `
        <line x1="${padL}" y1="${yOf(g).toFixed(1)}" x2="${w - padR}" y2="${yOf(g).toFixed(1)}" stroke="rgba(196,235,210,0.16)" stroke-dasharray="4 4" />
        <text x="${padL - 12}" y="${(yOf(g) + 4).toFixed(1)}" text-anchor="end" fill="rgba(205,232,215,0.72)" font-family="JetBrains Mono, monospace" font-size="11">${g.toFixed(1)}</text>`
        )
        .join('');

      const nodes = pts
        .map(
          (p) => `
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#9ee0b8" stroke="#0d2418" stroke-width="2" />
        <text x="${p.x.toFixed(1)}" y="${(p.y - 14).toFixed(1)}" text-anchor="middle" fill="#eff7f2" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">${p.sgpa.toFixed(2)}</text>
        <text x="${p.x.toFixed(1)}" y="${h - 16}" text-anchor="middle" fill="rgba(218,236,224,0.8)" font-family="JetBrains Mono, monospace" font-size="11">${escapeHtml(p.label)}</text>`
        )
        .join('');

      chartContainer.innerHTML = `
        <div class="chart-svg-wrap">
          <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Semester-wise SGPA progression line chart">
            <defs>
              <linearGradient id="monoArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#9ee0b8" stop-opacity="0.28" />
                <stop offset="100%" stop-color="#9ee0b8" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            ${gridLines}
            <path d="${areaPath}" fill="url(#monoArea)" />
            <path d="${linePath}" fill="none" stroke="#9ee0b8" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
            ${nodes}
          </svg>
        </div>`;
    };

    const renderBarChart = () => {
      const w = 680;
      const h = 270;
      const padL = 56;
      const padR = 40;
      const padT = 36;
      const padB = 46;
      const maxV = 10.0;
      const slot = (w - padL - padR) / sems.length;
      const barW = Math.min(64, slot * 0.56);
      const yOf = (v) => padT + ((maxV - v) / maxV) * (h - padT - padB);

      const gridLines = [0, 2, 4, 6, 8, 10]
        .map(
          (g) => `
        <line x1="${padL}" y1="${yOf(g).toFixed(1)}" x2="${w - padR}" y2="${yOf(g).toFixed(1)}" stroke="rgba(196,235,210,0.16)" stroke-dasharray="4 4" />
        <text x="${padL - 12}" y="${(yOf(g) + 4).toFixed(1)}" text-anchor="end" fill="rgba(205,232,215,0.72)" font-family="JetBrains Mono, monospace" font-size="11">${g}</text>`
        )
        .join('');

      const bars = sems
        .map((s, i) => {
          const cx = padL + slot * i + slot / 2;
          const top = yOf(s.sgpa);
          const barH = h - padB - top;
          return `
          <rect x="${(cx - barW / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="6" fill="#9ee0b8" fill-opacity="${0.52 + i * 0.09}" />
          <text x="${cx.toFixed(1)}" y="${(top - 10).toFixed(1)}" text-anchor="middle" fill="#eff7f2" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600">${s.sgpa.toFixed(2)}</text>
          <text x="${cx.toFixed(1)}" y="${h - 16}" text-anchor="middle" fill="rgba(218,236,224,0.8)" font-family="JetBrains Mono, monospace" font-size="11">${escapeHtml(s.label)}</text>`;
        })
        .join('');

      chartContainer.innerHTML = `
        <div class="chart-svg-wrap">
          <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Semester-wise SGPA progression bar chart">
            ${gridLines}
            ${bars}
          </svg>
        </div>`;
    };

    const renderTable = () => {
      chartContainer.innerHTML = `
        <div class="data-table-wrap">
          <table class="editorial-table">
            <thead>
              <tr>
                <th>Semester</th>
                <th>SGPA (out of 10.00)</th>
                <th>Change vs Previous</th>
              </tr>
            </thead>
            <tbody>
              ${sems
                .map((s, i) => {
                  const diff = i === 0 ? '—' : `${s.sgpa - sems[i - 1].sgpa >= 0 ? '+' : ''}${(s.sgpa - sems[i - 1].sgpa).toFixed(2)}`;
                  return `<tr><td class="mono">${escapeHtml(s.label)}</td><td class="mono"><strong>${s.sgpa.toFixed(2)}</strong></td><td class="mono">${diff}</td></tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>`;
    };

    renderLineChart();
    document.querySelectorAll('[data-chart-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-chart-view]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const view = btn.getAttribute('data-chart-view');
        if (view === 'bar') renderBarChart();
        else if (view === 'table') renderTable();
        else renderLineChart();
      });
    });
  }

  /* --------------------------------------------------------------------------
     Page: Skills (skills.html) — Cluster Filter & Slider
  -------------------------------------------------------------------------- */
  function initSkillsPage() {
    const grid = document.getElementById('skills-grid');
    const deckTrack = document.getElementById('skills-deck-track');
    if (!grid || !deckTrack) return;

    const clusters = DATA.skillClusters || [];

    // Cluster slide deck
    deckTrack.innerHTML = clusters
      .map(
        (c, i) => `
      <div class="deck-slide">
        <div class="glass-panel skills-spotlight">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:1rem;margin-bottom:1.25rem;">
            <div>
              <span class="eyebrow">Cluster ${String(i + 1).padStart(2, '0')} / ${String(clusters.length).padStart(2, '0')}</span>
              <h3 class="section-title" style="font-size:clamp(1.5rem,3vw,2.2rem);margin-top:0.35rem;">${escapeHtml(c.category)}</h3>
            </div>
            <span class="tag">${c.skills.length} Technologies</span>
          </div>
          <p style="color:var(--ink-secondary);max-width:60ch;margin-bottom:1.4rem;">${escapeHtml(c.description)}</p>
          <div class="skill-list">
            ${c.skills
              .map(
                (s) => `
              <div>
                <div class="skill-row-label"><span>${escapeHtml(s.name)}</span><span>${s.level}%</span></div>
                <div class="skill-track"><div class="skill-fill" style="width:${s.level}%;"></div></div>
              </div>`
              )
              .join('')}
          </div>
        </div>
      </div>`
      )
      .join('');
    createSlideDeck(document.getElementById('skills-deck'));

    const renderSkills = (filter) => {
      const list = filter === 'all' ? clusters : clusters.filter((c) => c.id === filter);
      grid.innerHTML = list
        .map(
          (c) => `
        <article class="glass-panel skill-cluster-card tilt-card">
          <div class="skill-cluster-head">
            <h3>${escapeHtml(c.category)}</h3>
            <span class="tag">${c.skills.length}</span>
          </div>
          <p style="color:var(--ink-secondary);font-size:0.9rem;margin-bottom:1.25rem;">${escapeHtml(c.description)}</p>
          <div class="skill-list">
            ${c.skills
              .map(
                (s) => `
              <div>
                <div class="skill-row-label"><span>${escapeHtml(s.name)}</span><span>${s.level}%</span></div>
                <div class="skill-track"><div class="skill-fill" style="width:${s.level}%;"></div></div>
              </div>`
              )
              .join('')}
          </div>
        </article>`
        )
        .join('');
    };

    renderSkills('all');
    document.querySelectorAll('[data-skill-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-skill-filter]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderSkills(tab.getAttribute('data-skill-filter'));
      });
    });
  }

  /* --------------------------------------------------------------------------
     Page: Certifications & Events (certifications.html)
  -------------------------------------------------------------------------- */
  function openEventDetail(eventId) {
    const ev = (DATA.events || []).find((x) => x.id === eventId);
    if (!ev) return;

    const gallery =
      ev.images && ev.images.length
        ? `<h3 class="mono" style="font-size:0.78rem;letter-spacing:0.1em;text-transform:uppercase;margin-top:1.5rem;">Gallery (click to enlarge)</h3>
           <div class="modal-gallery">
             ${ev.images
               .map(
                 (src, idx) =>
                   `<img src="${escapeHtml(src)}" alt="${escapeHtml(ev.title)} photo ${idx + 1}" data-lightbox-src="${escapeHtml(src)}" data-lightbox-caption="${escapeHtml(ev.title)} — ${idx + 1}" />`
               )
               .join('')}
           </div>`
        : '';

    const certBtn = ev.certificatePdf
      ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(ev.certificatePdf)}" target="_blank" rel="noopener noreferrer">Open Certificate PDF ↗</a>`
      : ev.certificate
      ? `<button type="button" class="btn btn-primary btn-sm" data-modal-cert="${escapeHtml(ev.certificate)}">Preview Certificate</button>`
      : '';

    openModal(`
      <span class="eyebrow">${escapeHtml(ev.type)} &middot; ${escapeHtml(ev.date)}</span>
      <h2 class="section-title" style="margin-top:0.45rem;font-size:clamp(1.6rem,3vw,2.4rem);">${escapeHtml(ev.title)}</h2>
      <p class="mono" style="font-size:0.78rem;color:var(--ink-muted);margin-top:0.5rem;">Role: ${escapeHtml(ev.role)}</p>
      <p style="color:var(--ink-secondary);margin-top:1rem;">${escapeHtml(ev.details)}</p>
      ${gallery}
      <div class="deck-actions" style="margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--border-hairline);">
        ${certBtn}
      </div>
    `);

    const modalCertBtn = document.querySelector('[data-modal-cert]');
    if (modalCertBtn) {
      modalCertBtn.addEventListener('click', () => {
        openLightbox([{ src: ev.certificate, caption: ev.title }], 0);
      });
    }
  }

  function initCertificationsPage() {
    const deckTrack = document.getElementById('events-deck-track');
    const grid = document.getElementById('events-grid');
    if (!deckTrack || !grid) return;

    const events = DATA.events || [];

    // Slide carousel
    deckTrack.innerHTML = events
      .map(
        (ev, idx) => `
      <div class="deck-slide">
        <article class="glass-panel deck-card">
          <div class="deck-media">
            ${
              ev.cover
                ? `<img src="${escapeHtml(ev.cover)}" alt="${escapeHtml(ev.title)}" loading="lazy" />`
                : `<div class="event-card-pdf"><span>PDF Certificate</span><strong>${escapeHtml(ev.title)}</strong></div>`
            }
            <span class="deck-media-badge">${String(idx + 1).padStart(2, '0')} &middot; ${escapeHtml(ev.type)}</span>
          </div>
          <div class="deck-content">
            <div>
              <span class="eyebrow">${escapeHtml(ev.date)} &middot; ${escapeHtml(ev.role)}</span>
              <h3>${escapeHtml(ev.title)}</h3>
              <p>${escapeHtml(ev.description)}</p>
            </div>
            <div class="deck-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-event="${escapeHtml(ev.id)}">View Details & Gallery</button>
              ${
                ev.certificatePdf
                  ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(ev.certificatePdf)}" target="_blank" rel="noopener noreferrer">Open PDF ↗</a>`
                  : ev.cover
                  ? `<button type="button" class="btn btn-outline btn-sm" data-preview-cover="${escapeHtml(ev.cover)}" data-preview-title="${escapeHtml(ev.title)}">Lightbox</button>`
                  : ''
              }
            </div>
          </div>
        </article>
      </div>`
      )
      .join('');

    deckTrack.querySelectorAll('[data-open-event]').forEach((btn) => {
      btn.addEventListener('click', () => openEventDetail(btn.getAttribute('data-open-event')));
    });
    deckTrack.querySelectorAll('[data-preview-cover]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(
          [{ src: btn.getAttribute('data-preview-cover'), caption: btn.getAttribute('data-preview-title') }],
          0
        );
      });
    });

    createSlideDeck(document.getElementById('events-deck'));

    // Grid with filter
    const renderGrid = (filter) => {
      const list = filter === 'all' ? events : events.filter((e) => e.category === filter);
      grid.innerHTML = list
        .map(
          (ev) => `
        <article class="glass-panel event-card tilt-card">
          <div class="event-card-media">
            ${
              ev.cover
                ? `<img src="${escapeHtml(ev.cover)}" alt="${escapeHtml(ev.title)}" loading="lazy" />`
                : `<div class="event-card-pdf"><span>PDF Certificate</span><span class="mono" style="font-size:0.7rem;">Hackfinity 2025</span></div>`
            }
          </div>
          <div class="event-card-body">
            <span class="eyebrow">${escapeHtml(ev.type)} &middot; ${escapeHtml(ev.date)}</span>
            <h3>${escapeHtml(ev.title)}</h3>
            <p>${escapeHtml(ev.description)}</p>
            <div class="event-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-event="${escapeHtml(ev.id)}">Details</button>
              ${
                ev.certificatePdf
                  ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(ev.certificatePdf)}" target="_blank" rel="noopener noreferrer">Open PDF ↗</a>`
                  : ev.cover
                  ? `<button type="button" class="btn btn-outline btn-sm" data-preview-cover="${escapeHtml(ev.cover)}" data-preview-title="${escapeHtml(ev.title)}">Preview</button>`
                  : ''
              }
            </div>
          </div>
        </article>`
        )
        .join('');

      grid.querySelectorAll('[data-open-event]').forEach((btn) => {
        btn.addEventListener('click', () => openEventDetail(btn.getAttribute('data-open-event')));
      });
      grid.querySelectorAll('[data-preview-cover]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openLightbox(
            [{ src: btn.getAttribute('data-preview-cover'), caption: btn.getAttribute('data-preview-title') }],
            0
          );
        });
      });
    };

    renderGrid('all');
    document.querySelectorAll('[data-event-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-event-filter]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderGrid(tab.getAttribute('data-event-filter'));
      });
    });
  }

  /* --------------------------------------------------------------------------
     Page: Contact (contact.html) — Copy Email + Validation
  -------------------------------------------------------------------------- */
  const PROD_API_URL = 'https://portfolio-6o6r.onrender.com';
  function getApiBaseUrl() {
    const custom = window.PORTFOLIO_API_URL || localStorage.getItem('portfolio_api_url');
    if (custom) return custom.replace(/\/+$/, '');
    const host = window.location.hostname;
    const isLocal = !host || host === 'localhost' || host === '127.0.0.1';
    return isLocal ? 'http://localhost:5000' : PROD_API_URL;
  }

  function initContactPage() {
    const form = document.getElementById('contact-form');
    const copyBtn = document.getElementById('copy-email-btn');

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.getAttribute('data-email') || (DATA.profile && DATA.profile.email) || 'contact@nithish.dev';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const ta = document.createElement('textarea');
            ta.value = email;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          copyBtn.textContent = 'Copied ✓';
          showToast(`Copied ${email} to clipboard`);
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 2200);
        } catch (_err) {
          showToast(`Email: ${email}`);
        }
      });
    }

    if (!form) return;

    const nameEl = form.querySelector('#c-name');
    const emailEl = form.querySelector('#c-email');
    const subjectEl = form.querySelector('#c-subject');
    const messageEl = form.querySelector('#c-message');

    const setErr = (input, msg) => {
      const errEl = form.querySelector(`[data-error-for="${input.id}"]`);
      input.classList.toggle('error', Boolean(msg));
      if (errEl) errEl.textContent = msg || '';
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
        setErr(nameEl, 'Please enter your name (at least 2 characters).');
        valid = false;
      } else setErr(nameEl, '');

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailEl.value.trim())) {
        setErr(emailEl, 'Please enter a valid email address.');
        valid = false;
      } else setErr(emailEl, '');

      if (!subjectEl.value.trim()) {
        setErr(subjectEl, 'Please add a short subject line.');
        valid = false;
      } else setErr(subjectEl, '');

      if (!messageEl.value.trim() || messageEl.value.trim().length < 10) {
        setErr(messageEl, 'Please write a message of at least 10 characters.');
        valid = false;
      } else setErr(messageEl, '');

      if (!valid) return;

      const payload = {
        name: nameEl.value.trim(),
        email: emailEl.value.trim(),
        subject: subjectEl.value.trim(),
        message: messageEl.value.trim()
      };

      const submitBtn = form.querySelector('button[type="submit"]');
      const status = document.getElementById('form-status');
      const apiBase = getApiBaseUrl();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const res = await fetch(`${apiBase}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || 'Server error');
        }
        if (status) {
          status.textContent = data.message || 'Message sent! Confirmation email sent to your inbox.';
        }
        showToast(data.autoReplySent ? 'Sent + confirmation email delivered!' : 'Message sent & saved!');
        form.reset();
      } catch (err) {
        // Fallback to localStorage if backend server is offline
        try {
          const stored = JSON.parse(localStorage.getItem('portfolio_inquiries') || '[]');
          stored.unshift({ ...payload, timestamp: new Date().toISOString() });
          localStorage.setItem('portfolio_inquiries', JSON.stringify(stored));
        } catch (_e) {
          // ignore
        }
        if (status) {
          status.textContent = 'Saved locally (start backend server with SMTP configured to send automatic confirmation emails).';
        }
        showToast('Saved locally (backend offline)');
        form.reset();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Send Message →';
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     In-Place 3D Window Modal for All 6 Boxes on index.html (No Page Redirects)
  -------------------------------------------------------------------------- */
  let activePanelKey = null;
  function openStudioPanel(panelKey, label, originAngle) {
    activePanelKey = panelKey;
    let backdrop = document.getElementById('studio-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'studio-modal-backdrop';
      backdrop.className = 'studio-modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `
        <div class="studio-modal-window">
          <button type="button" class="studio-back-circle" id="studio-modal-close" aria-label="Go back" title="Back to Studio">←</button>
          <div class="studio-modal-content" id="studio-modal-content"></div>
        </div>
      `;
      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeStudioPanel();
      });
      backdrop.querySelector('#studio-modal-close').addEventListener('click', closeStudioPanel);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) {
          closeStudioPanel();
        }
      });
    }

    // Set directional 3D entry vector based on which side of the portrait the clicked card sits on
    const winEl = backdrop.querySelector('.studio-modal-window');
    if (winEl) {
      const ang = typeof originAngle === 'number' ? originAngle : 0;
      const isLeft = Math.cos((ang * Math.PI) / 180) < 0;
      winEl.style.setProperty('--enter-x', originAngle === undefined ? '0px' : (isLeft ? '-56px' : '56px'));
      winEl.style.setProperty('--enter-ry', originAngle === undefined ? '0deg' : (isLeft ? '9deg' : '-9deg'));
    }

    const contentEl = backdrop.querySelector('#studio-modal-content');
    backdrop.classList.remove('open', 'closing');
    contentEl.innerHTML = buildPanelMarkup(panelKey);
    contentEl.scrollTop = 0;
    document.body.style.overflow = 'hidden';

    // Hydrate interactive widgets inside the opened 3D window
    initSubRadialStage(contentEl);
    if (panelKey === 'blogs') initBlogsView(contentEl);
    else if (panelKey === 'contact') initContactPage();
    else if (panelKey === 'admin') initAdminPanel(contentEl);

    // Force layout reflow so the 3D CSS transition always plays cleanly on every open
    void backdrop.offsetWidth;
    requestAnimationFrame(() => {
      document.body.classList.add('modal-stage-active');
      backdrop.classList.add('open');

      // Interconnected bloom: expand sub-stage cards circularly around portrait right as page lands
      const subStage = contentEl.querySelector('[data-sub-radial-stage]');
      const subSection = contentEl.querySelector('.sub-radial-section');
      const subTrigger = contentEl.querySelector('[data-sub-portrait-trigger]');
      if (subStage && !REDUCED_MOTION) {
        subStage.classList.remove('radial-open');
        if (subSection) subSection.classList.remove('has-open');
        setTimeout(() => {
          subStage.classList.add('radial-open');
          if (subSection) subSection.classList.add('has-open');
          if (subTrigger) subTrigger.setAttribute('aria-expanded', 'true');
        }, 170);
      }
    });
  }

  function openAcademicDetail(cardKey) {
    const edus = DATA.education || [];
    if (cardKey === 'sgpa') {
      openModal(`
        <span class="eyebrow">Performance Trajectory &middot; MIT Mysore</span>
        <h2 class="section-title" style="margin-top:0.45rem;font-size:clamp(1.5rem,3vw,2.2rem);">Semester-wise SGPA Progress</h2>
        <div class="filter-tabs" role="tablist" style="margin:1.15rem 0 0.75rem;">
          <button type="button" class="filter-tab active" data-chart-view="line">Line</button>
          <button type="button" class="filter-tab" data-chart-view="bar">Bar</button>
          <button type="button" class="filter-tab" data-chart-view="table">Table</button>
        </div>
        <div id="sgpa-view-container"></div>
      `);
      // Hydrate chart inside the modal
      const fakeTimeline = document.createElement('div');
      fakeTimeline.id = 'education-timeline';
      fakeTimeline.style.display = 'none';
      document.querySelector('#global-modal .modal-body').appendChild(fakeTimeline);
      initAcademicsPage();
      return;
    }

    const idx = cardKey === 'be' ? 0 : cardKey === 'puc' ? 1 : 2;
    const e = edus[idx];
    if (!e) return;
    openModal(`
      <span class="eyebrow">${escapeHtml(e.period)} &middot; ${escapeHtml(e.grade)}</span>
      <h2 class="section-title" style="margin-top:0.45rem;font-size:clamp(1.5rem,3vw,2.2rem);">${escapeHtml(e.degree)}</h2>
      <p style="font-weight:600;color:var(--ink-secondary);margin-top:0.45rem;">${escapeHtml(e.institution)}</p>
      <p class="mono" style="font-size:0.76rem;color:var(--ink-muted);margin-top:0.2rem;">${escapeHtml(e.location)}${e.usn ? ` &middot; USN ${escapeHtml(e.usn)}` : ''}</p>
      <div style="margin-top:1.25rem;">
        <h3 class="mono" style="font-size:0.76rem;letter-spacing:0.1em;text-transform:uppercase;">Highlights &amp; Coursework</h3>
        <ul class="modal-list">
          ${e.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
        </ul>
      </div>
    `);
  }

  function initSubRadialStage(scope) {
    const root = scope || document;
    const stage = root.querySelector('[data-sub-radial-stage]');
    const trigger = root.querySelector('[data-sub-portrait-trigger]');
    const cue = root.querySelector('[data-sub-cue]');
    const section = root.querySelector('.sub-radial-section');
    if (!stage || !trigger) return;

    const setOpen = (open) => {
      stage.classList.toggle('radial-open', open);
      if (section) section.classList.toggle('has-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      if (cue) cue.textContent = open ? 'Click to Close' : 'Click Portrait';
    };

    trigger.addEventListener('click', () => {
      setOpen(!stage.classList.contains('radial-open'));
    });

    // Bind radial card actions inside Projects / Skills / Events
    root.querySelectorAll('[data-radial-project]').forEach((btn) => {
      btn.addEventListener('click', () => openProjectDetail(btn.getAttribute('data-radial-project')));
    });

    const clearSkillBranches = () => {
      const svg = root.querySelector('#skill-branch-svg');
      const subLayer = root.querySelector('#skill-subcards-layer');
      if (svg) svg.innerHTML = '';
      if (subLayer) subLayer.innerHTML = '';
      root.querySelectorAll('[data-radial-skill]').forEach((b) => {
        b.classList.remove('tree-open');
        b.setAttribute('aria-expanded', 'false');
        const cta = b.querySelector('.nav-box-cta');
        if (cta) cta.textContent = 'Show Branches →';
      });
    };

    if (trigger) {
      trigger.addEventListener('click', clearSkillBranches);
    }

    root.querySelectorAll('[data-radial-skill]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = btn.classList.contains('tree-open');
        clearSkillBranches();
        if (wasOpen) return;

        const clusterId = btn.getAttribute('data-radial-skill');
        const cluster = (DATA.skillClusters || []).find((c) => c.id === clusterId);
        const svg = root.querySelector('#skill-branch-svg');
        const subLayer = root.querySelector('#skill-subcards-layer');
        if (!cluster || !svg || !subLayer) return;

        btn.classList.add('tree-open');
        btn.setAttribute('aria-expanded', 'true');
        const cta = btn.querySelector('.nav-box-cta');
        if (cta) cta.textContent = 'Hide Branches ×';

        const stageRect = stage.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        const originX = btnRect.left - stageRect.left + btnRect.width / 2;
        const originY = btnRect.top - stageRect.top + btnRect.height / 2;

        // Fan sub-cards cleanly in a curved vertical column OUTSIDE the clicked box edge (zero overlap)
        const angleDeg = parseFloat(btn.style.getPropertyValue('--angle')) || 0;
        const baseRad = (angleDeg * Math.PI) / 180;
        const dirX = Math.cos(baseRad) < 0 ? -1 : 1;
        const skills = cluster.skills || [];
        const count = skills.length;
        const stepY = 64;
        const totalH = (count - 1) * stepY;
        const baseY = Math.max(
          42 + totalH / 2,
          Math.min(stageRect.height - 42 - totalH / 2, originY)
        );
        const isDark = btn.classList.contains('dark');

        skills.forEach((s, i) => {
          const norm = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2; // -1..1
          const curveX = (1 - norm * norm) * 24;
          let tx = originX + dirX * (232 + curveX);
          let ty = baseY + (i - (count - 1) / 2) * stepY;

          // Keep sub-cards comfortably inside the visible stage bounds
          tx = Math.max(78, Math.min(stageRect.width - 78, tx));
          ty = Math.max(32, Math.min(stageRect.height - 32, ty));

          // Draw SVG curved bezier branch connector from cluster card center to sub-card
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const midX = originX + dirX * 118;
          path.setAttribute(
            'd',
            `M ${originX.toFixed(1)},${originY.toFixed(1)} C ${midX.toFixed(1)},${originY.toFixed(1)} ${midX.toFixed(1)},${ty.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)}`
          );
          path.setAttribute('class', 'skill-branch-line');
          svg.appendChild(path);

          // Create floating branch sub-card
          const card = document.createElement('div');
          card.className = `skill-subcard${isDark ? ' dark' : ''}`;
          card.style.left = `${tx.toFixed(1)}px`;
          card.style.top = `${ty.toFixed(1)}px`;
          card.innerHTML = `
            <div class="skill-subcard-head">
              <span>${escapeHtml(s.name)}</span>
              <span>${s.level}%</span>
            </div>
            <div class="skill-subcard-bar">
              <div class="skill-subcard-fill" style="width:${s.level}%;"></div>
            </div>
          `;
          subLayer.appendChild(card);
          requestAnimationFrame(() => card.classList.add('show'));
        });
      });
    });

    root.querySelectorAll('[data-radial-event]').forEach((btn) => {
      btn.addEventListener('click', () => openEventDetail(btn.getAttribute('data-radial-event')));
    });

    root.querySelectorAll('[data-radial-academic]').forEach((btn) => {
      btn.addEventListener('click', () => openAcademicDetail(btn.getAttribute('data-radial-academic')));
    });

    root.querySelectorAll('[data-radial-paper]').forEach((btn) => {
      btn.addEventListener('click', () => openPaperDetail(btn.getAttribute('data-radial-paper')));
    });

    root.querySelectorAll('[data-radial-blog]').forEach((btn) => {
      btn.addEventListener('click', () => openBlogDetail(btn.getAttribute('data-radial-blog')));
    });

    root.querySelectorAll('[data-open-admin-from-empty]').forEach((btn) => {
      btn.addEventListener('click', () => openStudioPanel('admin', '09 / ADMIN CONSOLE'));
    });
  }

  function openPaperDetail(paperId) {
    const paper = (DATA.papers || []).find((x) => x.id === paperId);
    if (!paper) return;
    openModal(`
      <span class="eyebrow">${escapeHtml(paper.venue || 'Research Paper')} &middot; ${escapeHtml(paper.year || '')}</span>
      <h2 class="section-title" style="margin-top:0.45rem;font-size:clamp(1.5rem,3vw,2.2rem);">${escapeHtml(paper.title)}</h2>
      ${paper.authors ? `<p class="mono" style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.45rem;">Authors: ${escapeHtml(paper.authors)}</p>` : ''}
      <p style="color:var(--ink-secondary);margin-top:1rem;line-height:1.65;">${escapeHtml(paper.abstract || paper.description || '')}</p>
      ${
        paper.link && paper.link !== '#'
          ? `<div class="deck-actions" style="margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--border-hairline);">
               <a class="btn btn-primary btn-sm" href="${escapeHtml(paper.link)}" target="_blank" rel="noopener noreferrer">Read Publication ↗</a>
             </div>`
          : ''
      }
    `);
  }

  function estimateReadTime(blog) {
    const words = [blog.title, blog.subtitle, ...(blog.content || [blog.summary || ''])]
      .join(' ')
      .trim()
      .split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 160));
  }

  function openBlogDetail(blogId) {
    const blog = (DATA.blogs || []).find((x) => x.id === blogId);
    if (!blog) return;
    const mins = estimateReadTime(blog);
    openModal(`
      <div class="reader-progress-track"><div class="reader-progress-fill" id="reader-progress-fill"></div></div>
      <span class="eyebrow">Security Journal &middot; ${escapeHtml(blog.date || '')} &middot; ${mins} min read</span>
      <h2 class="section-title" style="margin-top:0.5rem;font-size:clamp(1.45rem,2.8vw,2.2rem);line-height:1.1;">${escapeHtml(blog.title)}</h2>
      ${blog.subtitle ? `<p style="font-weight:500;color:var(--ink-secondary);margin-top:0.65rem;font-size:1.02rem;">${escapeHtml(blog.subtitle)}</p>` : ''}
      <div class="deck-tags" style="margin-top:1rem;">
        ${(blog.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
      </div>
      <div style="margin-top:1.5rem;padding-top:1.25rem;border-top:1px solid var(--border-hairline);display:flex;flex-direction:column;gap:1.05rem;color:var(--ink-secondary);line-height:1.75;font-size:0.98rem;">
        ${(blog.content || [blog.summary]).map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
      </div>
    `);
    const panel = document.querySelector('#global-modal .modal-panel');
    const bar = document.getElementById('reader-progress-fill');
    if (panel && bar) {
      panel.addEventListener('scroll', () => {
        const max = Math.max(1, panel.scrollHeight - panel.clientHeight);
        bar.style.width = `${Math.min(100, Math.round((panel.scrollTop / max) * 100))}%`;
      });
    }
  }

  function initBlogsView(scope) {
    const root = scope || document;
    const blogs = DATA.blogs || [];
    const wrap = root.querySelector('#blog-journal-body');
    if (!wrap) return;

    const allTags = ['All', ...new Set(blogs.flatMap((b) => b.tags || []))];
    let activeTag = 'All';

    const render = () => {
      const filtered = activeTag === 'All'
        ? blogs
        : blogs.filter((b) => (b.tags || []).includes(activeTag));

      if (!filtered.length) {
        wrap.innerHTML = `
          <div class="glass-panel" style="padding:2.5rem;text-align:center;">
            <h3 style="margin-bottom:0.5rem;">No Articles Yet</h3>
            <p style="color:var(--ink-secondary);margin-bottom:1.25rem;">Publish articles anytime from your Admin Console.</p>
            <button type="button" class="btn btn-primary btn-sm" data-open-admin-from-empty>Open Admin Console →</button>
          </div>`;
        wrap.querySelector('[data-open-admin-from-empty]')?.addEventListener('click', () => openStudioPanel('admin', '07 / ADMIN CONSOLE'));
        return;
      }

      const featured = filtered[0];
      const rest = filtered.slice(1);

      wrap.innerHTML = `
        <div class="filter-bar modal-anim modal-anim-d1" style="margin-bottom:0;">
          <span class="eyebrow">${filtered.length} Published ${filtered.length === 1 ? 'Article' : 'Articles'}</span>
          <div class="filter-tabs" role="tablist">
            ${allTags
              .map(
                (t) => `<button type="button" class="filter-tab ${t === activeTag ? 'active' : ''}" data-blog-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
              )
              .join('')}
          </div>
        </div>

        <article class="blog-feature-card modal-anim modal-anim-d2" data-read-blog="${escapeHtml(featured.id)}">
          <div class="blog-feature-body">
            <div>
              <div class="blog-meta-row">
                <span class="tag tag-dark">Featured Writeup</span>
                <span>${escapeHtml(featured.date || '2025')}</span>
                <span>&middot;</span>
                <span>${estimateReadTime(featured)} min read</span>
              </div>
              <h2 class="blog-feature-title">${escapeHtml(featured.title)}</h2>
              <p class="blog-feature-sub">${escapeHtml(featured.subtitle || featured.summary || '')}</p>
              <div class="deck-tags" style="margin-top:1rem;">
                ${(featured.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              </div>
            </div>
            <div class="deck-actions">
              <button type="button" class="btn btn-primary btn-sm">Read Full Article →</button>
            </div>
          </div>
          <div class="blog-arch-panel" aria-hidden="true">
            <svg viewBox="0 0 280 180" width="100%" style="max-width:290px;">
              <defs>
                <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#9ee0b8" />
                </marker>
              </defs>
              <rect x="14" y="20" width="88" height="36" rx="6" fill="rgba(158,224,184,0.1)" stroke="rgba(196,235,210,0.4)" />
              <text x="58" y="42" text-anchor="middle" fill="#eff7f2" font-family="JetBrains Mono, monospace" font-size="9">ENDPOINTS</text>

              <rect x="14" y="114" width="88" height="36" rx="6" fill="rgba(158,224,184,0.1)" stroke="rgba(196,235,210,0.4)" />
              <text x="58" y="136" text-anchor="middle" fill="#eff7f2" font-family="JetBrains Mono, monospace" font-size="9">WAZUH SIEM</text>

              <rect x="168" y="20" width="96" height="36" rx="6" fill="rgba(158,224,184,0.14)" stroke="#9ee0b8" />
              <text x="216" y="42" text-anchor="middle" fill="#9ee0b8" font-family="JetBrains Mono, monospace" font-size="9">ELASTIC + KIBANA</text>

              <rect x="168" y="114" width="96" height="36" rx="6" fill="rgba(158,224,184,0.1)" stroke="rgba(196,235,210,0.4)" />
              <text x="216" y="136" text-anchor="middle" fill="#eff7f2" font-family="JetBrains Mono, monospace" font-size="9">ALERT &lt; 3s</text>

              <line x1="58" y1="56" x2="58" y2="110" stroke="#9ee0b8" stroke-width="1.3" marker-end="url(#arr)" />
              <line x1="102" y1="132" x2="164" y2="132" stroke="#9ee0b8" stroke-width="1.3" marker-end="url(#arr)" />
              <line x1="102" y1="122" x2="164" y2="44" stroke="rgba(196,235,210,0.55)" stroke-dasharray="4 3" stroke-width="1.2" marker-end="url(#arr)" />
            </svg>
            <div class="blog-arch-caption">SOC Telemetry &amp; Active Response Pipeline</div>
          </div>
        </article>

        ${
          rest.length
            ? `<div class="blog-grid modal-anim modal-anim-d3">
                ${rest
                  .map(
                    (bl) => `
                  <article class="glass-panel blog-post-card tilt-card" data-read-blog="${escapeHtml(bl.id)}">
                    <div>
                      <div class="blog-meta-row">
                        <span>${escapeHtml(bl.date || '2025')}</span>
                        <span>&middot;</span>
                        <span>${estimateReadTime(bl)} min read</span>
                      </div>
                      <h3 style="margin-top:0.5rem;">${escapeHtml(bl.title)}</h3>
                      <p style="margin-top:0.55rem;">${escapeHtml(bl.subtitle || bl.summary || '')}</p>
                    </div>
                    <div>
                      <div class="deck-tags" style="margin-bottom:0.9rem;">
                        ${(bl.tags || []).slice(0, 3).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
                      </div>
                      <span class="mono" style="font-size:0.7rem;letter-spacing:0.1em;text-transform:uppercase;color:#9ee0b8;">Read Article →</span>
                    </div>
                  </article>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      `;

      wrap.querySelectorAll('[data-blog-tag]').forEach((tab) => {
        tab.addEventListener('click', () => {
          activeTag = tab.getAttribute('data-blog-tag');
          render();
        });
      });

      wrap.querySelectorAll('[data-read-blog]').forEach((card) => {
        card.addEventListener('click', () => openBlogDetail(card.getAttribute('data-read-blog')));
      });
    };

    render();
  }

  let closeStudioTimer = null;
  function closeStudioPanel() {
    const backdrop = document.getElementById('studio-modal-backdrop');
    if (!backdrop || !backdrop.classList.contains('open')) return;

    // Clear Admin session when closing Admin Console so next open requires Email + OTP
    if (activePanelKey === 'admin') {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
      sessionStorage.removeItem('portfolio_admin_jwt_v1');
    }

    if (REDUCED_MOTION) {
      document.body.classList.remove('modal-stage-active');
      backdrop.classList.remove('open', 'closing');
      document.body.style.overflow = '';
      return;
    }

    if (closeStudioTimer) clearTimeout(closeStudioTimer);

    // Step 1: Collapse inner radial cards immediately toward centered portrait
    const subStage = backdrop.querySelector('[data-sub-radial-stage]');
    const subSection = backdrop.querySelector('.sub-radial-section');
    if (subStage) subStage.classList.remove('radial-open');
    if (subSection) subSection.classList.remove('has-open');

    // Step 2: Start reverse directional 3D exit on modal + spring Home stage forward in sync
    backdrop.classList.remove('open');
    backdrop.classList.add('closing');
    setTimeout(() => {
      document.body.classList.remove('modal-stage-active');
      if (activePanelKey) {
        const homeCard = document.querySelector(`[data-open-panel="${activePanelKey}"]`);
        if (homeCard) {
          homeCard.classList.add('card-returning');
          setTimeout(() => homeCard.classList.remove('card-returning'), 460);
        }
      }
    }, 90);

    closeStudioTimer = setTimeout(() => {
      backdrop.classList.remove('closing');
      document.body.style.overflow = '';
      closeStudioTimer = null;
    }, 580);
  }

  function buildPanelMarkup(key) {
    const p = DATA.profile || {};
    if (key === 'about') {
      return `
        <header class="page-hero modal-anim modal-anim-d1" style="margin-bottom:2rem;padding-bottom:1.5rem;">
          <div>
            <span class="eyebrow">01 / Profile &middot; Designing the Future</span>
            <h1>About <span class="editorial-serif">Me</span></h1>
          </div>
          <p class="page-hero-lead">${escapeHtml(p.degree)} &middot; ${escapeHtml(p.institution)} (USN ${escapeHtml(p.usn)}).</p>
        </header>
        <div class="editorial-grid" style="align-items:start;">
          <article class="glass-panel editorial-card col-span-5 modal-anim modal-anim-d2" style="text-align:center;">
            <div style="border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--border-hairline);background:radial-gradient(ellipse at 50% 25%, #1c472e 0%, #0b2215 100%);padding:1rem 1rem 0;">
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" style="width:100%;max-height:320px;object-fit:contain;object-position:bottom center;margin:0 auto;" />
            </div>
            <h2 style="font-family:var(--font-display);font-size:1.25rem;font-weight:800;text-transform:uppercase;margin-top:1rem;">${escapeHtml(p.name)}</h2>
            <p class="mono" style="font-size:0.72rem;color:var(--ink-muted);margin-top:0.2rem;">USN ${escapeHtml(p.usn)} &middot; MIT Mysore</p>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.4rem;margin-top:0.85rem;">
              <span class="tag">Cybersecurity</span><span class="tag">AI Security</span><span class="tag">Python</span><span class="tag">Blockchain</span>
            </div>
          </article>
          <article class="glass-panel editorial-card col-span-7 modal-anim modal-anim-d3">
            <span class="eyebrow">Biography</span>
            <h3 style="margin-top:0.65rem;">Building Secure Systems with Clarity</h3>
            <p style="margin-top:0.75rem;">${escapeHtml(p.summary)}</p>
            <p style="margin-top:0.85rem;">My journey began with writing Python automation scripts and evolved into analyzing web architectures, building automated vulnerability scanners, and researching how Large Language Models can both expose and mitigate modern security threats.</p>
            <div class="modal-anim modal-anim-d4" style="margin-top:1.25rem;padding:1rem;border-radius:var(--radius-md);border:1px solid var(--border-hairline);background:rgba(8,26,15,0.52);">
              <span class="mono" style="font-size:0.7rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--ink-muted);">Current Objective</span>
              <p style="margin-top:0.3rem;color:var(--ink-primary);font-weight:500;">${escapeHtml(p.objective)}</p>
            </div>
          </article>
        </div>`;
    }
    if (key === 'projects') {
      const projects = DATA.projects || [];
      const angles = [-145, 145, -35, 35];
      return `
        <section class="hero-editorial radial-stage-section sub-radial-section skills-single-screen has-open" aria-label="Projects radial portrait showcase">
          <div class="bg-name-banner" aria-hidden="true"><span>PROJECTS</span></div>
          <div class="radial-stage radial-open" data-sub-radial-stage>
            <div class="radial-orbit-guide" aria-hidden="true"></div>
            <button type="button" class="portrait-trigger" data-sub-portrait-trigger aria-expanded="true" aria-label="Toggle circular project cards">
              <div class="portrait-halo" aria-hidden="true"></div>
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" class="portrait-cutout-main" draggable="false" />
              <span class="mono portrait-click-cue" data-sub-cue>Click to Close</span>
            </button>
            <div class="radial-cards-ring" role="navigation" aria-label="Project cards">
              ${projects
                .slice(0, 4)
                .map(
                  (proj, idx) => `
                <button type="button" class="ui-window nav-box ${idx % 2 === 1 ? 'dark' : ''} radial-card" style="--angle:${angles[idx]}deg;" data-radial-project="${escapeHtml(proj.id)}">
                  <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>0${idx + 1} / ${escapeHtml(proj.categoryLabel)}</span></div>
                  <div class="ui-win-body">
                    <div class="ui-win-title nav-box-title">${escapeHtml(proj.title)}</div>
                    <div class="ui-win-sub nav-box-sub">${escapeHtml(proj.tech.slice(0, 3).join(' · '))}</div>
                    <div class="nav-box-cta">Inspect &rarr;</div>
                  </div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </section>`;
    }
    if (key === 'academics') {
      return `
        <section class="hero-editorial radial-stage-section sub-radial-section skills-single-screen has-open" aria-label="Academics radial portrait showcase">
          <div class="bg-name-banner" aria-hidden="true"><span>ACADEMICS</span></div>
          <div class="radial-stage radial-open" data-sub-radial-stage>
            <div class="radial-orbit-guide" aria-hidden="true"></div>
            <button type="button" class="portrait-trigger" data-sub-portrait-trigger aria-expanded="true" aria-label="Toggle circular academic cards">
              <div class="portrait-halo" aria-hidden="true"></div>
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" class="portrait-cutout-main" draggable="false" />
              <span class="mono portrait-click-cue" data-sub-cue>Click to Close</span>
            </button>
            <div class="radial-cards-ring" role="navigation" aria-label="Academic cards">
              <button type="button" class="ui-window nav-box radial-card" style="--angle:-145deg;" data-radial-academic="be">
                <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>01 / DEGREE</span></div>
                <div class="ui-win-body">
                  <div class="ui-win-title nav-box-title">B.E. CSE</div>
                  <div class="ui-win-sub nav-box-sub">MIT Mysore &middot; USN 4MH23IC031 &middot; CGPA 7.00</div>
                  <div class="nav-box-cta">Open Details &rarr;</div>
                </div>
              </button>

              <button type="button" class="ui-window nav-box dark radial-card" style="--angle:145deg;" data-radial-academic="sgpa">
                <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>02 / SGPA CHART</span></div>
                <div class="ui-win-body">
                  <div class="ui-win-title nav-box-title">Sem 5: 8.09</div>
                  <div class="ui-win-sub nav-box-sub">Line, Bar &amp; Table progression (Sem 1–5)</div>
                  <div class="nav-box-cta">Open Chart &rarr;</div>
                </div>
              </button>

              <button type="button" class="ui-window nav-box radial-card" style="--angle:-35deg;" data-radial-academic="puc">
                <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>03 / 12TH PUC</span></div>
                <div class="ui-win-body">
                  <div class="ui-win-title nav-box-title">89% &middot; PCMC</div>
                  <div class="ui-win-sub nav-box-sub">Jnanasagara PU College &middot; 2023</div>
                  <div class="nav-box-cta">Open Details &rarr;</div>
                </div>
              </button>

              <button type="button" class="ui-window nav-box dark radial-card" style="--angle:35deg;" data-radial-academic="cbse">
                <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>04 / 10TH CBSE</span></div>
                <div class="ui-win-body">
                  <div class="ui-win-title nav-box-title">70% &middot; CBSE</div>
                  <div class="ui-win-sub nav-box-sub">Jnanasagara International School &middot; 2021</div>
                  <div class="nav-box-cta">Open Details &rarr;</div>
                </div>
              </button>
            </div>
          </div>
        </section>`;
    }
    if (key === 'skills') {
      const clusters = DATA.skillClusters || [];
      const angles = [-145, 145, -35, 35];
      return `
        <section class="hero-editorial radial-stage-section sub-radial-section skills-single-screen has-open" aria-label="Skills radial portrait branch showcase">
          <div class="bg-name-banner" aria-hidden="true"><span>SKILLS</span></div>
          <div class="radial-stage radial-open" data-sub-radial-stage>
            <div class="radial-orbit-guide" aria-hidden="true"></div>
            <svg class="skill-branch-svg" id="skill-branch-svg" aria-hidden="true"></svg>
            <div class="skill-subcards-layer" id="skill-subcards-layer"></div>
            <button type="button" class="portrait-trigger" data-sub-portrait-trigger aria-expanded="true" aria-label="Toggle circular skill cards">
              <div class="portrait-halo" aria-hidden="true"></div>
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" class="portrait-cutout-main" draggable="false" />
              <span class="mono portrait-click-cue" data-sub-cue>Click to Close</span>
            </button>
            <div class="radial-cards-ring" role="navigation" aria-label="Skill cluster branch cards">
              ${clusters
                .slice(0, 4)
                .map(
                  (c, idx) => `
                <button type="button" class="ui-window nav-box ${idx % 2 === 1 ? 'dark' : ''} radial-card skill-tree-card" style="--angle:${angles[idx]}deg;" data-radial-skill="${escapeHtml(c.id)}" aria-expanded="false">
                  <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>0${idx + 1} / CLUSTER</span></div>
                  <div class="ui-win-body">
                    <div class="ui-win-title nav-box-title">${escapeHtml(c.category)}</div>
                    <div class="ui-win-sub nav-box-sub">${c.skills.length} skills &middot; click to branch out</div>
                    <div class="nav-box-cta">Show Branches &rarr;</div>
                  </div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </section>`;
    }
    if (key === 'events') {
      const events = DATA.events || [];
      const angles = [-145, 145, -35, 35];
      return `
        <section class="hero-editorial radial-stage-section sub-radial-section skills-single-screen has-open" aria-label="Events attended radial portrait showcase">
          <div class="bg-name-banner" aria-hidden="true"><span>EVENTS ATTENDED</span></div>
          <div class="radial-stage radial-open" data-sub-radial-stage>
            <div class="radial-orbit-guide" aria-hidden="true"></div>
            <button type="button" class="portrait-trigger" data-sub-portrait-trigger aria-expanded="true" aria-label="Toggle circular event cards">
              <div class="portrait-halo" aria-hidden="true"></div>
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" class="portrait-cutout-main" draggable="false" />
              <span class="mono portrait-click-cue" data-sub-cue>Click to Close</span>
            </button>
            <div class="radial-cards-ring" role="navigation" aria-label="Event cards">
              ${events
                .slice(0, 4)
                .map(
                  (ev, idx) => `
                <button type="button" class="ui-window nav-box ${idx % 2 === 1 ? 'dark' : ''} radial-card" style="--angle:${angles[idx]}deg;" data-radial-event="${escapeHtml(ev.id)}">
                  <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>0${idx + 1} / ${escapeHtml(ev.type)}</span></div>
                  <div class="ui-win-body">
                    <div class="ui-win-title nav-box-title">${escapeHtml(ev.title)}</div>
                    <div class="ui-win-sub nav-box-sub">${escapeHtml(ev.date)} &middot; ${escapeHtml(ev.role)}</div>
                    <div class="nav-box-cta">Open Gallery &rarr;</div>
                  </div>
                </button>`
                )
                .join('')}
            </div>
          </div>
        </section>`;
    }
    if (key === 'papers') {
      const papers = DATA.papers || [];
      const angles = [-145, 145, -35, 35];
      return `
        <section class="hero-editorial radial-stage-section sub-radial-section skills-single-screen has-open" aria-label="Papers published radial portrait showcase">
          <div class="bg-name-banner" aria-hidden="true"><span>PAPERS PUBLISHED</span></div>
          <div class="radial-stage radial-open" data-sub-radial-stage>
            <div class="radial-orbit-guide" aria-hidden="true"></div>
            <button type="button" class="portrait-trigger" data-sub-portrait-trigger aria-expanded="true" aria-label="Toggle circular paper cards">
              <div class="portrait-halo" aria-hidden="true"></div>
              <img src="./assets/portrait.png" alt="${escapeHtml(p.name)}" class="portrait-cutout-main" draggable="false" />
              <span class="mono portrait-click-cue" data-sub-cue>Click to Close</span>
            </button>
            <div class="radial-cards-ring" role="navigation" aria-label="Published paper cards">
              ${
                papers.length
                  ? papers
                      .slice(0, 4)
                      .map(
                        (pp, idx) => `
                      <button type="button" class="ui-window nav-box ${idx % 2 === 1 ? 'dark' : ''} radial-card" style="--angle:${angles[idx]}deg;" data-radial-paper="${escapeHtml(pp.id)}">
                        <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>0${idx + 1} / PAPER</span></div>
                        <div class="ui-win-body">
                          <div class="ui-win-title nav-box-title">${escapeHtml(pp.title)}</div>
                          <div class="ui-win-sub nav-box-sub">${escapeHtml(pp.venue || 'Publication')} &middot; ${escapeHtml(pp.year || '')}</div>
                          <div class="nav-box-cta">Read Abstract &rarr;</div>
                        </div>
                      </button>`
                      )
                      .join('')
                  : `<button type="button" class="ui-window nav-box radial-card" style="--angle:-145deg;" data-open-admin-from-empty>
                       <div class="ui-win-bar"><span class="win-dots"><i></i><i></i><i></i></span><span>01 / PAPERS</span></div>
                       <div class="ui-win-body">
                         <div class="ui-win-title nav-box-title">No Papers Yet</div>
                         <div class="ui-win-sub nav-box-sub">Add your published research papers via Admin Console.</div>
                         <div class="nav-box-cta">Open Admin &rarr;</div>
                       </div>
                     </button>`
              }
            </div>
          </div>
        </section>`;
    }
    if (key === 'blogs') {
      return `
        <header class="page-hero modal-anim modal-anim-d1" style="margin-bottom:1.75rem;padding-bottom:1.35rem;">
          <div>
            <span class="eyebrow">07 / Security Journal &middot; Writeups</span>
            <h1>Research &amp; <span class="editorial-serif">Blogs</span></h1>
          </div>
          <p class="page-hero-lead">Hands-on blue-team homelabs, threat detection engineering, and practical security architectures.</p>
        </header>
        <div id="blog-journal-body" class="blog-journal-wrap"></div>`;
    }
    if (key === 'admin') {
      return '';
    }
    // contact
    return `
      <header class="page-hero modal-anim modal-anim-d1" style="margin-bottom:2rem;padding-bottom:1.5rem;">
        <div>
          <span class="eyebrow">06 / Inquiries</span>
          <h1>Let’s <span class="editorial-serif">Connect</span></h1>
        </div>
        <p class="page-hero-lead">Open for cybersecurity internships, AI security research, and collaborative builds.</p>
      </header>
      <div class="contact-grid">
        <section class="glass-panel contact-card modal-anim modal-anim-d2">
          <span class="eyebrow">Direct Channels</span>
          <h2 class="section-title" style="font-size:1.6rem;margin-top:0.45rem;">${escapeHtml(p.name)}</h2>
          <p style="color:var(--ink-secondary);margin-top:0.5rem;">B.E. CSE (IoT, Cybersecurity &amp; Blockchain) &middot; MIT Mysore &middot; USN ${escapeHtml(p.usn)}</p>
          <div class="contact-channel-list">
            <div class="contact-channel">
              <div class="channel-meta"><span class="channel-label">Email</span><a class="channel-value" href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a></div>
              <button type="button" id="copy-email-btn" data-email="${escapeHtml(p.email)}" class="btn btn-outline btn-sm">Copy</button>
            </div>
            <a class="contact-channel" href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer">
              <div class="channel-meta"><span class="channel-label">GitHub</span><span class="channel-value">${escapeHtml(p.githubHandle)}</span></div>
              <span class="bento-arrow" aria-hidden="true">↗</span>
            </a>
            <a class="contact-channel" href="${escapeHtml(p.linkedinUrl)}" target="_blank" rel="noopener noreferrer">
              <div class="channel-meta"><span class="channel-label">LinkedIn</span><span class="channel-value">${escapeHtml(p.linkedinHandle)}</span></div>
              <span class="bento-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
        <section class="glass-panel contact-card modal-anim modal-anim-d3">
          <span class="eyebrow">Send a Message</span>
          <h2 class="section-title" style="font-size:1.6rem;margin-top:0.45rem;margin-bottom:1.1rem;">Project <span class="editorial-serif">Inquiry</span></h2>
          <form id="contact-form" class="form-stack" novalidate>
            <div class="field-group"><label for="c-name">Full Name</label><input id="c-name" type="text" class="field-input" placeholder="Your name" required /><span class="field-error" data-error-for="c-name"></span></div>
            <div class="field-group"><label for="c-email">Email Address</label><input id="c-email" type="email" class="field-input" placeholder="you@domain.com" required /><span class="field-error" data-error-for="c-email"></span></div>
            <div class="field-group"><label for="c-subject">Subject</label><input id="c-subject" type="text" class="field-input" placeholder="Internship, collaboration, or question" required /><span class="field-error" data-error-for="c-subject"></span></div>
            <div class="field-group"><label for="c-message">Message</label><textarea id="c-message" rows="4" class="field-input" placeholder="Tell me about what you are building..." required></textarea><span class="field-error" data-error-for="c-message"></span></div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
              <button type="submit" class="btn btn-primary">Send Message →</button>
              <a href="mailto:${escapeHtml(p.email)}?subject=Portfolio%20Inquiry" class="btn btn-outline">Open Email Client ↗</a>
            </div>
            <p id="form-status" class="mono" style="font-size:0.76rem;color:var(--ink-secondary);min-height:1.2em;"></p>
          </form>
        </section>
      </div>`;
  }

  function initPortalTransitions() {
    // Circular portrait-click radial reveal on index.html
    const stage = document.getElementById('radial-stage');
    const trigger = document.getElementById('portrait-trigger');
    const cue = document.getElementById('portrait-click-cue');
    const section = document.querySelector('.radial-stage-section');

    if (stage && trigger) {
      const setOpen = (open) => {
        stage.classList.toggle('radial-open', open);
        if (section) section.classList.toggle('has-open', open);
        trigger.setAttribute('aria-expanded', String(open));
        if (cue) cue.textContent = open ? 'Click to Close' : 'Click Portrait';
      };

      trigger.addEventListener('click', () => {
        setOpen(!stage.classList.contains('radial-open'));
      });

      document.addEventListener('keydown', (e) => {
        const modal = document.getElementById('studio-modal-backdrop');
        if (e.key === 'Escape' && (!modal || !modal.classList.contains('open'))) {
          setOpen(false);
        }
      });
    }

    document.querySelectorAll('[data-open-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-open-panel');
        const label = btn.getAttribute('data-portal-label') || key;
        const angleVal = parseFloat(btn.style.getPropertyValue('--angle'));
        const originAngle = Number.isNaN(angleVal) ? 0 : angleVal;
        if (REDUCED_MOTION) {
          openStudioPanel(key, label, originAngle);
          return;
        }
        btn.classList.add('card-launching');
        setTimeout(() => {
          btn.classList.remove('card-launching');
          openStudioPanel(key, label, originAngle);
        }, 160);
      });
    });
  }

  /* --------------------------------------------------------------------------
     Admin Console Persistence (localStorage override + Export data.js)
  -------------------------------------------------------------------------- */
  const ADMIN_DATA_KEY = 'portfolio_custom_data_v1';
  const ADMIN_PASS_KEY = 'portfolio_admin_pass_v1';
  const ADMIN_AUTH_KEY = 'portfolio_admin_auth_v1';

  function loadCustomPortfolioData() {
    try {
      const saved = localStorage.getItem(ADMIN_DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          Object.assign(DATA, parsed);
        }
      }
    } catch (_err) {
      // ignore corrupted storage
    }
  }
  loadCustomPortfolioData();

  function saveCustomPortfolioData() {
    try {
      localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(DATA));
    } catch (_err) {
      // ignore storage errors
    }
  }

  function exportDataJsFile() {
    const content = `/* ==========================================================================\n   Nithish S Gowda — Portfolio Content Store (Exported from Admin Console)\n   ========================================================================== */\n\nwindow.PORTFOLIO_DATA = ${JSON.stringify(DATA, null, 2)};\n`;
    const blob = new Blob([content], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported updated data.js');
  }

  function initAdminShortcuts() {
    // Ctrl+Shift+N (and Ctrl+Shift+A fallback since browsers may reserve Ctrl+Shift+N for Incognito)
    window.addEventListener('keydown', (e) => {
      const key = (e.key || '').toLowerCase();
      if (e.ctrlKey && e.shiftKey && (key === 'n' || key === 'a')) {
        e.preventDefault();
        openStudioPanel('admin', '07 / ADMIN CONSOLE');
      }
    });

    // Optional ?admin=1 URL trigger
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1') {
        setTimeout(() => openStudioPanel('admin', '07 / ADMIN CONSOLE'), 120);
      }
    } catch (_err) {
      // ignore
    }

    // Subtle triple-click on portrait cue pill also opens Admin Console
    const cue = document.getElementById('portrait-click-cue');
    if (cue) {
      let clicks = 0;
      let timer = null;
      cue.addEventListener('click', (e) => {
        clicks += 1;
        clearTimeout(timer);
        if (clicks >= 3) {
          e.stopPropagation();
          clicks = 0;
          openStudioPanel('admin', '07 / ADMIN CONSOLE');
          return;
        }
        timer = setTimeout(() => {
          clicks = 0;
        }, 550);
      });
    }
  }

  // Clear any leftover Admin session on fresh page load so Email + OTP is always required
  sessionStorage.removeItem(ADMIN_AUTH_KEY);
  sessionStorage.removeItem('portfolio_admin_jwt_v1');

  function initAdminPanel(container) {
    if (!container) return;
    const jwtToken = sessionStorage.getItem('portfolio_admin_jwt_v1');
    const isUnlocked = Boolean(jwtToken && jwtToken.split('.').length === 3);
    const apiBase = getApiBaseUrl();

    if (!isUnlocked) {
      const savedEmail = localStorage.getItem('portfolio_admin_email_v1') || '';
      container.innerHTML = `
        <div class="glass-panel admin-lock-box modal-anim modal-anim-d1">
          <span class="eyebrow">07 / Admin Console &middot; SMTP OTP</span>
          <h2 class="section-title" style="font-size:1.85rem;margin-top:0.5rem;">Admin <span class="editorial-serif">Login</span></h2>
          <p style="color:var(--ink-secondary);font-size:0.9rem;margin-top:0.6rem;">
            Enter your admin email to receive a 6-digit one-time passcode via SMTP.
          </p>
          <form id="admin-email-form" class="form-stack" style="margin-top:1.25rem;">
            <div class="field-group">
              <label for="admin-email-input">Admin Email</label>
              <input id="admin-email-input" type="email" autocomplete="email" class="field-input" value="${escapeHtml(savedEmail)}" placeholder="you@gmail.com" required />
            </div>
            <button type="submit" id="send-otp-btn" class="btn btn-outline">Send OTP to Email →</button>
            <span class="mono" id="otp-send-status" style="font-size:0.74rem;color:var(--ink-secondary);min-height:1.1em;"></span>
          </form>

          <form id="admin-otp-form" class="form-stack" style="margin-top:0.85rem;display:none;">
            <div class="field-group">
              <label for="admin-otp-input">Enter 6-Digit OTP</label>
              <input id="admin-otp-input" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="field-input" placeholder="123456" required />
            </div>
            <button type="submit" id="verify-otp-btn" class="btn btn-primary">Verify &amp; Login →</button>
          </form>
          <span class="field-error" id="admin-login-err" style="display:block;margin-top:0.75rem;"></span>
        </div>
      `;

      const emailForm = container.querySelector('#admin-email-form');
      const emailInput = container.querySelector('#admin-email-input');
      const sendBtn = container.querySelector('#send-otp-btn');
      const sendStatus = container.querySelector('#otp-send-status');
      const otpForm = container.querySelector('#admin-otp-form');
      const otpInput = container.querySelector('#admin-otp-input');
      const errEl = container.querySelector('#admin-login-err');

      setTimeout(() => emailInput && emailInput.focus(), 60);

      emailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = emailInput.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errEl.textContent = 'Please enter a valid admin email address.';
          emailInput.classList.add('error');
          return;
        }
        emailInput.classList.remove('error');
        errEl.textContent = '';
        localStorage.setItem('portfolio_admin_email_v1', email);

        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending OTP...';
        try {
          const res = await fetch(`${apiBase}/api/auth/request-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.message || 'Could not send OTP');
          sendStatus.textContent = data.message || `6-digit OTP sent to ${email}`;
          otpForm.style.display = 'flex';
          showToast('OTP sent! Check your inbox');
          otpInput.focus();
        } catch (err) {
          sendStatus.textContent = '';
          const msg = (err.message || '').includes('Failed to fetch')
            ? 'Backend server is not running on port 5000 (run: cd backend && node server.js).'
            : err.message;
          errEl.textContent = msg;
        } finally {
          sendBtn.disabled = false;
          sendBtn.textContent = 'Resend OTP →';
        }
      });

      otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errEl.textContent = '';
        const email = emailInput.value.trim();
        const otp = otpInput.value.trim();
        if (!/^\d{6}$/.test(otp)) {
          errEl.textContent = 'Enter a valid 6-digit OTP.';
          otpInput.classList.add('error');
          return;
        }
        otpInput.classList.remove('error');
        const verifyBtn = container.querySelector('#verify-otp-btn');
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';
        try {
          const res = await fetch(`${apiBase}/api/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.token) throw new Error(data.message || 'Invalid OTP');
          sessionStorage.setItem('portfolio_admin_jwt_v1', data.token);
          sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
          showToast('Admin Console unlocked');
          initAdminPanel(container);
        } catch (err) {
          const msg = (err.message || '').includes('Failed to fetch')
            ? 'Backend server is not running on port 5000 (run: cd backend && node server.js).'
            : err.message;
          errEl.textContent = msg;
          otpInput.classList.add('error');
        } finally {
          verifyBtn.disabled = false;
          verifyBtn.textContent = 'Verify & Login →';
        }
      });
      return;
    }

    let activeTab = 'profile';
    let editingProjectIdx = -1;
    let editingEventIdx = -1;
    let editingPaperIdx = -1;
    let editingBlogIdx = -1;

    const renderDashboard = () => {
      const inquiries = JSON.parse(localStorage.getItem('portfolio_inquiries') || '[]');
      const unreadCount = inquiries.filter((m) => !m.read).length;

      container.innerHTML = `
        <div class="admin-toolbar">
          <div>
            <span class="eyebrow">07 / Admin Console &middot; Live Studio Editor</span>
            <h1 class="section-title" style="font-size:clamp(1.6rem,3vw,2.4rem);margin-top:0.35rem;">Portfolio <span class="editorial-serif">Manager</span></h1>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            <button type="button" class="btn btn-primary btn-sm" id="admin-export-btn">Export data.js ↓</button>
            <button type="button" class="btn btn-outline btn-sm" id="admin-reset-btn">Reset Defaults</button>
            <button type="button" class="btn btn-outline btn-sm" id="admin-lock-btn">Lock</button>
          </div>
        </div>

        <div class="filter-tabs" role="tablist" style="margin-bottom:1.5rem;">
          <button type="button" class="filter-tab ${activeTab === 'profile' ? 'active' : ''}" data-admin-tab="profile">Profile &amp; About</button>
          <button type="button" class="filter-tab ${activeTab === 'projects' ? 'active' : ''}" data-admin-tab="projects">Projects (${(DATA.projects || []).length})</button>
          <button type="button" class="filter-tab ${activeTab === 'skills' ? 'active' : ''}" data-admin-tab="skills">Skills</button>
          <button type="button" class="filter-tab ${activeTab === 'academics' ? 'active' : ''}" data-admin-tab="academics">Academics</button>
          <button type="button" class="filter-tab ${activeTab === 'events' ? 'active' : ''}" data-admin-tab="events">Events (${(DATA.events || []).length})</button>
          <button type="button" class="filter-tab ${activeTab === 'papers' ? 'active' : ''}" data-admin-tab="papers">Papers (${(DATA.papers || []).length})</button>
          <button type="button" class="filter-tab ${activeTab === 'blogs' ? 'active' : ''}" data-admin-tab="blogs">Blogs (${(DATA.blogs || []).length})</button>
          <button type="button" class="filter-tab ${activeTab === 'inbox' ? 'active' : ''}" data-admin-tab="inbox">Inbox (${inquiries.length}${unreadCount ? ` · ${unreadCount} new` : ''})</button>
        </div>

        <div id="admin-tab-body"></div>
      `;

      container.querySelector('#admin-export-btn').addEventListener('click', exportDataJsFile);
      container.querySelector('#admin-lock-btn').addEventListener('click', () => {
        sessionStorage.removeItem(ADMIN_AUTH_KEY);
        sessionStorage.removeItem('portfolio_admin_jwt_v1');
        initAdminPanel(container);
      });
      container.querySelector('#admin-reset-btn').addEventListener('click', () => {
        localStorage.removeItem(ADMIN_DATA_KEY);
        showToast('Reset to default data — reloading...');
        setTimeout(() => window.location.reload(), 600);
      });

      container.querySelectorAll('[data-admin-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
          activeTab = tab.getAttribute('data-admin-tab');
          editingProjectIdx = -1;
          editingEventIdx = -1;
          renderDashboard();
        });
      });

      const body = container.querySelector('#admin-tab-body');

      if (activeTab === 'profile') {
        const prof = DATA.profile || {};
        body.innerHTML = `
          <form id="admin-profile-form" class="glass-panel" style="padding:1.4rem;">
            <div class="mono" style="font-size:0.74rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:1rem;">Edit Profile, About &amp; Contact Details</div>
            <div class="admin-form-grid">
              <div class="field-group"><label for="pf-name">Full Name</label><input id="pf-name" class="field-input" value="${escapeHtml(prof.name)}" required /></div>
              <div class="field-group"><label for="pf-usn">USN</label><input id="pf-usn" class="field-input" value="${escapeHtml(prof.usn)}" required /></div>
              <div class="field-group"><label for="pf-degree">Degree</label><input id="pf-degree" class="field-input" value="${escapeHtml(prof.degree)}" required /></div>
              <div class="field-group"><label for="pf-inst">Institution</label><input id="pf-inst" class="field-input" value="${escapeHtml(prof.institution)}" required /></div>
              <div class="field-group"><label for="pf-email">Email</label><input id="pf-email" type="email" class="field-input" value="${escapeHtml(prof.email)}" required /></div>
              <div class="field-group"><label for="pf-cgpa">CGPA</label><input id="pf-cgpa" class="field-input" value="${escapeHtml(prof.cgpa)}" /></div>
              <div class="field-group"><label for="pf-github">GitHub URL</label><input id="pf-github" class="field-input" value="${escapeHtml(prof.githubUrl)}" /></div>
              <div class="field-group"><label for="pf-linkedin">LinkedIn URL</label><input id="pf-linkedin" class="field-input" value="${escapeHtml(prof.linkedinUrl)}" /></div>
            </div>
            <div class="field-group" style="margin-bottom:0.85rem;">
              <label for="pf-summary">About Summary</label>
              <textarea id="pf-summary" rows="3" class="field-input">${escapeHtml(prof.summary)}</textarea>
            </div>
            <div class="field-group" style="margin-bottom:1rem;">
              <label for="pf-objective">Current Objective</label>
              <textarea id="pf-objective" rows="2" class="field-input">${escapeHtml(prof.objective)}</textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Save Profile Changes ✓</button>
          </form>
        `;
        body.querySelector('#admin-profile-form').addEventListener('submit', (e) => {
          e.preventDefault();
          DATA.profile.name = body.querySelector('#pf-name').value.trim();
          DATA.profile.usn = body.querySelector('#pf-usn').value.trim();
          DATA.profile.degree = body.querySelector('#pf-degree').value.trim();
          DATA.profile.institution = body.querySelector('#pf-inst').value.trim();
          DATA.profile.email = body.querySelector('#pf-email').value.trim();
          DATA.profile.cgpa = body.querySelector('#pf-cgpa').value.trim();
          DATA.profile.githubUrl = body.querySelector('#pf-github').value.trim();
          DATA.profile.githubHandle = DATA.profile.githubUrl.replace(/^https?:\/\//, '');
          DATA.profile.linkedinUrl = body.querySelector('#pf-linkedin').value.trim();
          DATA.profile.linkedinHandle = DATA.profile.linkedinUrl.replace(/^https?:\/\//, '');
          DATA.profile.summary = body.querySelector('#pf-summary').value.trim();
          DATA.profile.objective = body.querySelector('#pf-objective').value.trim();
          saveCustomPortfolioData();
          showToast('Profile & About updated');
        });
      } else if (activeTab === 'inbox') {
        body.innerHTML = `<div class="glass-panel" style="padding:1.5rem;text-align:center;color:var(--ink-muted);">Loading inquiries...</div>`;
        (async () => {
          let list = [];
          let usingApi = false;
          try {
            const res = await fetch(`${apiBase}/api/contact`, {
              headers: { Authorization: `Bearer ${jwtToken}` }
            });
            if (res.ok) {
              list = await res.json();
              usingApi = true;
            }
          } catch (_err) {
            // fallback to localStorage
          }
          if (!usingApi) {
            list = JSON.parse(localStorage.getItem('portfolio_inquiries') || '[]');
          }

          body.innerHTML = list.length
            ? `<div class="admin-list">${list
                .map(
                  (m, idx) => `
                <div class="admin-row">
                  <div>
                    <div class="mono" style="font-size:0.74rem;font-weight:600;">${escapeHtml(m.name)} &lt;${escapeHtml(m.email)}&gt;</div>
                    <div style="font-weight:700;margin-top:0.2rem;">${escapeHtml(m.subject)}</div>
                    <p style="font-size:0.88rem;color:var(--ink-secondary);margin-top:0.25rem;">${escapeHtml(m.message)}</p>
                    <div class="mono" style="font-size:0.65rem;color:var(--ink-muted);margin-top:0.35rem;">${escapeHtml(m.createdAt || m.timestamp || '')}${m.autoReplySent ? ' · Auto-reply sent ✓' : ''}</div>
                  </div>
                  <button type="button" class="btn btn-outline btn-sm" data-del-msg="${usingApi ? escapeHtml(m._id) : idx}" data-del-api="${usingApi}">Delete</button>
                </div>`
                )
                .join('')}</div>`
            : `<div class="glass-panel" style="padding:2rem;text-align:center;color:var(--ink-muted);">No contact form inquiries yet. Submissions from 08 / CONTACT ME appear here.</div>`;

          body.querySelectorAll('[data-del-msg]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const id = btn.getAttribute('data-del-msg');
              const isApi = btn.getAttribute('data-del-api') === 'true';
              if (isApi) {
                await fetch(`${apiBase}/api/contact/${id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${jwtToken}` }
                });
              } else {
                list.splice(Number(id), 1);
                localStorage.setItem('portfolio_inquiries', JSON.stringify(list));
              }
              showToast('Inquiry deleted');
              renderDashboard();
            });
          });
        })();
      } else if (activeTab === 'projects') {
        const editing = editingProjectIdx >= 0 ? DATA.projects[editingProjectIdx] : null;
        body.innerHTML = `
          <form id="admin-project-form" class="glass-panel" style="padding:1.25rem;margin-bottom:1.25rem;">
            <div class="mono" style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.85rem;">
              ${editing ? `Editing: ${escapeHtml(editing.title)}` : 'Add New Project'}
            </div>
            <div class="admin-form-grid">
              <input id="ap-title" class="field-input" placeholder="Project title" value="${editing ? escapeHtml(editing.title) : ''}" required />
              <input id="ap-cat" class="field-input" placeholder="Category (e.g. Web Security)" value="${editing ? escapeHtml(editing.categoryLabel) : ''}" required />
              <input id="ap-tech" class="field-input" placeholder="Tech stack (comma separated)" value="${editing ? escapeHtml((editing.tech || []).join(', ')) : ''}" required />
              <input id="ap-github" class="field-input" placeholder="GitHub URL" value="${editing ? escapeHtml(editing.github) : ''}" />
              <input id="ap-year" class="field-input" placeholder="Year (e.g. 2025)" value="${editing ? escapeHtml(editing.year) : '2025'}" />
              <input id="ap-image" class="field-input" placeholder="Image path (./assets/...)" value="${editing ? escapeHtml(editing.image) : './assets/image.png'}" />
            </div>
            <textarea id="ap-desc" rows="2" class="field-input" placeholder="Short description" required style="margin-bottom:0.75rem;">${editing ? escapeHtml(editing.description) : ''}</textarea>
            <textarea id="ap-full" rows="2" class="field-input" placeholder="Full description" style="margin-bottom:0.75rem;">${editing ? escapeHtml(editing.fullDescription) : ''}</textarea>
            <div style="display:flex;gap:0.5rem;">
              <button type="submit" class="btn btn-primary btn-sm">${editing ? 'Save Project ✓' : '+ Add Project'}</button>
              ${editing ? `<button type="button" id="ap-cancel" class="btn btn-outline btn-sm">Cancel</button>` : ''}
            </div>
          </form>
          <div class="admin-list">
            ${(DATA.projects || [])
              .map(
                (proj, idx) => `
              <div class="admin-row">
                <div>
                  <strong>${escapeHtml(proj.title)}</strong>
                  <div class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${escapeHtml(proj.categoryLabel)} &middot; ${escapeHtml((proj.tech || []).join(', '))}</div>
                </div>
                <div style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-proj="${idx}">Edit</button>
                  <button type="button" class="btn btn-outline btn-sm" data-del-proj="${idx}">Remove</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
        `;
        if (editing) {
          body.querySelector('#ap-cancel').addEventListener('click', () => {
            editingProjectIdx = -1;
            renderDashboard();
          });
        }
        body.querySelector('#admin-project-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = body.querySelector('#ap-title').value.trim();
          const catLabel = body.querySelector('#ap-cat').value.trim();
          const tech = body.querySelector('#ap-tech').value.split(',').map((s) => s.trim()).filter(Boolean);
          const github = body.querySelector('#ap-github').value.trim() || '#';
          const year = body.querySelector('#ap-year').value.trim() || '2025';
          const image = body.querySelector('#ap-image').value.trim() || './assets/image.png';
          const desc = body.querySelector('#ap-desc').value.trim();
          const full = body.querySelector('#ap-full').value.trim() || desc;

          if (editing) {
            Object.assign(DATA.projects[editingProjectIdx], {
              title, categoryLabel: catLabel, tech, github, year, image, description: desc, fullDescription: full
            });
            editingProjectIdx = -1;
            showToast(`Updated "${title}"`);
          } else {
            DATA.projects.push({
              id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              title, category: 'security', categoryLabel: catLabel, featured: true,
              year, image, github, tech, description: desc, fullDescription: full,
              features: [desc], workflow: ['Input', 'Analysis', 'Report']
            });
            showToast(`Added "${title}"`);
          }
          saveCustomPortfolioData();
          renderDashboard();
        });
        body.querySelectorAll('[data-edit-proj]').forEach((btn) => {
          btn.addEventListener('click', () => {
            editingProjectIdx = Number(btn.getAttribute('data-edit-proj'));
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-del-proj]').forEach((btn) => {
          btn.addEventListener('click', () => {
            DATA.projects.splice(Number(btn.getAttribute('data-del-proj')), 1);
            editingProjectIdx = -1;
            saveCustomPortfolioData();
            showToast('Project removed');
            renderDashboard();
          });
        });
      } else if (activeTab === 'skills') {
        body.innerHTML = `
          <div class="admin-list">
            ${(DATA.skillClusters || [])
              .map(
                (c, ci) => `
              <div class="glass-panel" style="padding:1.15rem;">
                <div style="display:flex;flex-wrap:wrap;gap:0.65rem;align-items:center;justify-content:space-between;margin-bottom:0.85rem;">
                  <input value="${escapeHtml(c.category)}" data-cluster-name="${ci}" class="field-input" style="max-width:280px;font-weight:700;padding:0.42rem 0.65rem;" />
                  <form data-add-skill-form="${ci}" style="display:flex;gap:0.45rem;align-items:center;">
                    <input placeholder="New skill name" class="field-input" style="width:150px;padding:0.38rem 0.6rem;" required />
                    <input type="number" min="1" max="100" value="75" class="field-input" style="width:68px;padding:0.38rem 0.5rem;" required />
                    <button type="submit" class="btn btn-primary btn-sm">+ Add</button>
                  </form>
                </div>
                <div class="admin-list">
                  ${c.skills
                    .map(
                      (s, si) => `
                    <div class="admin-row" style="padding:0.6rem 0.85rem;">
                      <input value="${escapeHtml(s.name)}" data-skill-name="${ci}:${si}" class="field-input" style="max-width:220px;padding:0.35rem 0.55rem;" />
                      <div style="display:flex;align-items:center;gap:0.55rem;">
                        <input type="number" min="1" max="100" value="${s.level}" data-skill-level="${ci}:${si}" class="field-input" style="width:74px;padding:0.35rem 0.5rem;" />
                        <span class="mono" style="font-size:0.72rem;">%</span>
                        <button type="button" class="btn btn-outline btn-sm" data-del-skill="${ci}:${si}">Remove</button>
                      </div>
                    </div>`
                    )
                    .join('')}
                </div>
              </div>`
              )
              .join('')}
          </div>`;
        body.querySelectorAll('[data-cluster-name]').forEach((inp) => {
          inp.addEventListener('change', () => {
            DATA.skillClusters[Number(inp.getAttribute('data-cluster-name'))].category = inp.value.trim();
            saveCustomPortfolioData();
            showToast('Cluster renamed');
          });
        });
        body.querySelectorAll('[data-skill-name]').forEach((inp) => {
          inp.addEventListener('change', () => {
            const [ci, si] = inp.getAttribute('data-skill-name').split(':').map(Number);
            DATA.skillClusters[ci].skills[si].name = inp.value.trim();
            saveCustomPortfolioData();
            showToast('Skill name updated');
          });
        });
        body.querySelectorAll('[data-skill-level]').forEach((inp) => {
          inp.addEventListener('change', () => {
            const [ci, si] = inp.getAttribute('data-skill-level').split(':').map(Number);
            DATA.skillClusters[ci].skills[si].level = Math.max(1, Math.min(100, Number(inp.value) || 50));
            saveCustomPortfolioData();
            showToast('Skill level updated');
          });
        });
        body.querySelectorAll('[data-del-skill]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [ci, si] = btn.getAttribute('data-del-skill').split(':').map(Number);
            DATA.skillClusters[ci].skills.splice(si, 1);
            saveCustomPortfolioData();
            showToast('Skill removed');
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-add-skill-form]').forEach((form) => {
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            const ci = Number(form.getAttribute('data-add-skill-form'));
            const inputs = form.querySelectorAll('input');
            const name = inputs[0].value.trim();
            const level = Math.max(1, Math.min(100, Number(inputs[1].value) || 75));
            if (!name) return;
            DATA.skillClusters[ci].skills.push({ name, level });
            saveCustomPortfolioData();
            showToast(`Added "${name}"`);
            renderDashboard();
          });
        });
      } else if (activeTab === 'academics') {
        body.innerHTML = `
          <div class="glass-panel" style="padding:1.25rem;margin-bottom:1.25rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
              <div class="mono" style="font-size:0.74rem;font-weight:700;">Semester SGPA Values</div>
              <button type="button" class="btn btn-primary btn-sm" id="admin-add-sem">+ Add Semester</button>
            </div>
            <div class="admin-form-grid">
              ${(DATA.semesters || [])
                .map(
                  (s, idx) => `
                <div class="admin-row">
                  <input value="${escapeHtml(s.label)}" data-sem-label="${idx}" class="field-input" style="width:92px;padding:0.35rem 0.5rem;" />
                  <div style="display:flex;gap:0.45rem;align-items:center;">
                    <input type="number" step="0.01" min="0" max="10" value="${s.sgpa}" data-sem-sgpa="${idx}" class="field-input" style="width:84px;padding:0.35rem 0.5rem;" />
                    <button type="button" class="btn btn-outline btn-sm" data-del-sem="${idx}">×</button>
                  </div>
                </div>`
                )
                .join('')}
            </div>
          </div>
          <div class="admin-list">
            ${(DATA.education || [])
              .map(
                (edu, idx) => `
              <div class="glass-panel" style="padding:1.15rem;">
                <div class="admin-form-grid" style="margin-bottom:0.65rem;">
                  <input value="${escapeHtml(edu.degree)}" data-edu-field="${idx}:degree" class="field-input" placeholder="Degree" />
                  <input value="${escapeHtml(edu.institution)}" data-edu-field="${idx}:institution" class="field-input" placeholder="Institution" />
                  <input value="${escapeHtml(edu.period)}" data-edu-field="${idx}:period" class="field-input" placeholder="Period" />
                  <input value="${escapeHtml(edu.grade)}" data-edu-field="${idx}:grade" class="field-input" placeholder="Grade / CGPA" />
                </div>
                <input value="${escapeHtml(edu.location)}" data-edu-field="${idx}:location" class="field-input" placeholder="Location" />
              </div>`
              )
              .join('')}
          </div>`;
        body.querySelector('#admin-add-sem').addEventListener('click', () => {
          const nextNum = (DATA.semesters || []).length + 1;
          DATA.semesters.push({ semester: nextNum, label: `Sem ${nextNum}`, sgpa: 8.0 });
          saveCustomPortfolioData();
          showToast(`Added Sem ${nextNum}`);
          renderDashboard();
        });
        body.querySelectorAll('[data-sem-label]').forEach((inp) => {
          inp.addEventListener('change', () => {
            DATA.semesters[Number(inp.getAttribute('data-sem-label'))].label = inp.value.trim();
            saveCustomPortfolioData();
            showToast('Semester label updated');
          });
        });
        body.querySelectorAll('[data-sem-sgpa]').forEach((inp) => {
          inp.addEventListener('change', () => {
            DATA.semesters[Number(inp.getAttribute('data-sem-sgpa'))].sgpa = Math.max(0, Math.min(10, Number(inp.value) || 0));
            saveCustomPortfolioData();
            showToast('SGPA updated');
          });
        });
        body.querySelectorAll('[data-del-sem]').forEach((btn) => {
          btn.addEventListener('click', () => {
            DATA.semesters.splice(Number(btn.getAttribute('data-del-sem')), 1);
            saveCustomPortfolioData();
            showToast('Semester removed');
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-edu-field]').forEach((inp) => {
          inp.addEventListener('change', () => {
            const [idx, field] = inp.getAttribute('data-edu-field').split(':');
            DATA.education[Number(idx)][field] = inp.value.trim();
            saveCustomPortfolioData();
            showToast('Education updated');
          });
        });
      } else if (activeTab === 'events') {
        const editingEv = editingEventIdx >= 0 ? DATA.events[editingEventIdx] : null;
        body.innerHTML = `
          <form id="admin-event-form" class="glass-panel" style="padding:1.25rem;margin-bottom:1.25rem;">
            <div class="mono" style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.85rem;">
              ${editingEv ? `Editing: ${escapeHtml(editingEv.title)}` : 'Add New Event / Certificate'}
            </div>
            <div class="admin-form-grid">
              <input id="ae-title" class="field-input" placeholder="Event / Certificate title" value="${editingEv ? escapeHtml(editingEv.title) : ''}" required />
              <input id="ae-type" class="field-input" placeholder="Type (e.g. Conference, Hackathon)" value="${editingEv ? escapeHtml(editingEv.type) : ''}" required />
              <input id="ae-date" class="field-input" placeholder="Date (e.g. May 2025)" value="${editingEv ? escapeHtml(editingEv.date) : ''}" required />
              <input id="ae-role" class="field-input" placeholder="Role (e.g. Attendee, Team Tech Titans)" value="${editingEv ? escapeHtml(editingEv.role) : ''}" required />
            </div>
            <textarea id="ae-desc" rows="2" class="field-input" placeholder="Short description" required style="margin-bottom:0.75rem;">${editingEv ? escapeHtml(editingEv.description) : ''}</textarea>
            <textarea id="ae-details" rows="2" class="field-input" placeholder="Full details" style="margin-bottom:0.75rem;">${editingEv ? escapeHtml(editingEv.details) : ''}</textarea>
            <div style="display:flex;gap:0.5rem;">
              <button type="submit" class="btn btn-primary btn-sm">${editingEv ? 'Save Event ✓' : '+ Add Event'}</button>
              ${editingEv ? `<button type="button" id="ae-cancel" class="btn btn-outline btn-sm">Cancel</button>` : ''}
            </div>
          </form>
          <div class="admin-list">
            ${(DATA.events || [])
              .map(
                (ev, idx) => `
              <div class="admin-row">
                <div>
                  <strong>${escapeHtml(ev.title)}</strong>
                  <div class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${escapeHtml(ev.type)} &middot; ${escapeHtml(ev.date)} &middot; ${escapeHtml(ev.role)}</div>
                </div>
                <div style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-ev="${idx}">Edit</button>
                  <button type="button" class="btn btn-outline btn-sm" data-del-ev="${idx}">Remove</button>
                </div>
              </div>`
              )
              .join('')}
          </div>`;
        if (editingEv) {
          body.querySelector('#ae-cancel').addEventListener('click', () => {
            editingEventIdx = -1;
            renderDashboard();
          });
        }
        body.querySelector('#admin-event-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = body.querySelector('#ae-title').value.trim();
          const type = body.querySelector('#ae-type').value.trim();
          const date = body.querySelector('#ae-date').value.trim();
          const role = body.querySelector('#ae-role').value.trim();
          const description = body.querySelector('#ae-desc').value.trim();
          const details = body.querySelector('#ae-details').value.trim() || description;

          if (editingEv) {
            Object.assign(DATA.events[editingEventIdx], { title, type, date, role, description, details });
            editingEventIdx = -1;
            showToast(`Updated "${title}"`);
          } else {
            DATA.events.push({
              id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
              title, category: 'conference', type, date, role,
              cover: null, images: [], description, details
            });
            showToast(`Added "${title}"`);
          }
          saveCustomPortfolioData();
          renderDashboard();
        });
        body.querySelectorAll('[data-edit-ev]').forEach((btn) => {
          btn.addEventListener('click', () => {
            editingEventIdx = Number(btn.getAttribute('data-edit-ev'));
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-del-ev]').forEach((btn) => {
          btn.addEventListener('click', () => {
            DATA.events.splice(Number(btn.getAttribute('data-del-ev')), 1);
            editingEventIdx = -1;
            saveCustomPortfolioData();
            showToast('Event removed');
            renderDashboard();
          });
        });
      } else if (activeTab === 'papers') {
        DATA.papers = DATA.papers || [];
        const editingP = editingPaperIdx >= 0 ? DATA.papers[editingPaperIdx] : null;
        body.innerHTML = `
          <form id="admin-paper-form" class="glass-panel" style="padding:1.25rem;margin-bottom:1.25rem;">
            <div class="mono" style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.85rem;">
              ${editingP ? `Editing: ${escapeHtml(editingP.title)}` : 'Add Published Paper'}
            </div>
            <div class="admin-form-grid">
              <input id="app-title" class="field-input" placeholder="Paper title" value="${editingP ? escapeHtml(editingP.title) : ''}" required />
              <input id="app-venue" class="field-input" placeholder="Journal / Conference (e.g. IEEE)" value="${editingP ? escapeHtml(editingP.venue) : ''}" required />
              <input id="app-year" class="field-input" placeholder="Year (e.g. 2025)" value="${editingP ? escapeHtml(editingP.year) : '2025'}" required />
              <input id="app-authors" class="field-input" placeholder="Authors" value="${editingP ? escapeHtml(editingP.authors || 'Nithish S Gowda') : 'Nithish S Gowda'}" />
            </div>
            <input id="app-link" class="field-input" placeholder="Paper URL / DOI (optional)" value="${editingP ? escapeHtml(editingP.link || '') : ''}" style="margin-bottom:0.75rem;" />
            <textarea id="app-abstract" rows="3" class="field-input" placeholder="Abstract / summary" required style="margin-bottom:0.75rem;">${editingP ? escapeHtml(editingP.abstract || '') : ''}</textarea>
            <div style="display:flex;gap:0.5rem;">
              <button type="submit" class="btn btn-primary btn-sm">${editingP ? 'Save Paper ✓' : '+ Add Paper'}</button>
              ${editingP ? `<button type="button" id="app-cancel" class="btn btn-outline btn-sm">Cancel</button>` : ''}
            </div>
          </form>
          <div class="admin-list">
            ${DATA.papers
              .map(
                (pp, idx) => `
              <div class="admin-row">
                <div><strong>${escapeHtml(pp.title)}</strong><div class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${escapeHtml(pp.venue)} &middot; ${escapeHtml(pp.year)}</div></div>
                <div style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-paper="${idx}">Edit</button>
                  <button type="button" class="btn btn-outline btn-sm" data-del-paper="${idx}">Remove</button>
                </div>
              </div>`
              )
              .join('')}
          </div>`;
        if (editingP) {
          body.querySelector('#app-cancel').addEventListener('click', () => {
            editingPaperIdx = -1;
            renderDashboard();
          });
        }
        body.querySelector('#admin-paper-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = body.querySelector('#app-title').value.trim();
          const venue = body.querySelector('#app-venue').value.trim();
          const year = body.querySelector('#app-year').value.trim();
          const authors = body.querySelector('#app-authors').value.trim();
          const link = body.querySelector('#app-link').value.trim() || '#';
          const abstract = body.querySelector('#app-abstract').value.trim();
          if (editingP) {
            Object.assign(DATA.papers[editingPaperIdx], { title, venue, year, authors, link, abstract });
            editingPaperIdx = -1;
            showToast(`Updated "${title}"`);
          } else {
            DATA.papers.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, venue, year, authors, link, abstract });
            showToast(`Added "${title}"`);
          }
          saveCustomPortfolioData();
          renderDashboard();
        });
        body.querySelectorAll('[data-edit-paper]').forEach((btn) => {
          btn.addEventListener('click', () => {
            editingPaperIdx = Number(btn.getAttribute('data-edit-paper'));
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-del-paper]').forEach((btn) => {
          btn.addEventListener('click', () => {
            DATA.papers.splice(Number(btn.getAttribute('data-del-paper')), 1);
            editingPaperIdx = -1;
            saveCustomPortfolioData();
            showToast('Paper removed');
            renderDashboard();
          });
        });
      } else if (activeTab === 'blogs') {
        DATA.blogs = DATA.blogs || [];
        const editingB = editingBlogIdx >= 0 ? DATA.blogs[editingBlogIdx] : null;
        body.innerHTML = `
          <form id="admin-blog-form" class="glass-panel" style="padding:1.25rem;margin-bottom:1.25rem;">
            <div class="mono" style="font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.85rem;">
              ${editingB ? `Editing: ${escapeHtml(editingB.title)}` : 'Add Blog Post'}
            </div>
            <div class="admin-form-grid">
              <input id="ab-title" class="field-input" placeholder="Article title" value="${editingB ? escapeHtml(editingB.title) : ''}" required />
              <input id="ab-date" class="field-input" placeholder="Date (e.g. 2025)" value="${editingB ? escapeHtml(editingB.date || '2025') : '2025'}" required />
              <input id="ab-tags" class="field-input" placeholder="Tags (comma separated)" value="${editingB ? escapeHtml((editingB.tags || []).join(', ')) : ''}" />
              <input id="ab-sub" class="field-input" placeholder="Subtitle" value="${editingB ? escapeHtml(editingB.subtitle || '') : ''}" />
            </div>
            <textarea id="ab-content" rows="4" class="field-input" placeholder="Article paragraphs (separate paragraphs with blank lines)" required style="margin-bottom:0.75rem;">${editingB ? escapeHtml((editingB.content || []).join('\n\n')) : ''}</textarea>
            <div style="display:flex;gap:0.5rem;">
              <button type="submit" class="btn btn-primary btn-sm">${editingB ? 'Save Blog ✓' : '+ Add Blog'}</button>
              ${editingB ? `<button type="button" id="ab-cancel" class="btn btn-outline btn-sm">Cancel</button>` : ''}
            </div>
          </form>
          <div class="admin-list">
            ${DATA.blogs
              .map(
                (bl, idx) => `
              <div class="admin-row">
                <div><strong>${escapeHtml(bl.title)}</strong><div class="mono" style="font-size:0.7rem;color:var(--ink-muted);">${escapeHtml(bl.date || '')} &middot; ${escapeHtml((bl.tags || []).join(', '))}</div></div>
                <div style="display:flex;gap:0.45rem;">
                  <button type="button" class="btn btn-outline btn-sm" data-edit-blog="${idx}">Edit</button>
                  <button type="button" class="btn btn-outline btn-sm" data-del-blog="${idx}">Remove</button>
                </div>
              </div>`
              )
              .join('')}
          </div>`;
        if (editingB) {
          body.querySelector('#ab-cancel').addEventListener('click', () => {
            editingBlogIdx = -1;
            renderDashboard();
          });
        }
        body.querySelector('#admin-blog-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = body.querySelector('#ab-title').value.trim();
          const date = body.querySelector('#ab-date').value.trim();
          const tags = body.querySelector('#ab-tags').value.split(',').map((s) => s.trim()).filter(Boolean);
          const subtitle = body.querySelector('#ab-sub').value.trim();
          const content = body.querySelector('#ab-content').value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
          const summary = content[0] || subtitle;
          if (editingB) {
            Object.assign(DATA.blogs[editingBlogIdx], { title, date, tags, subtitle, content, summary });
            editingBlogIdx = -1;
            showToast(`Updated "${title}"`);
          } else {
            DATA.blogs.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), title, date, tags, subtitle, content, summary });
            showToast(`Added "${title}"`);
          }
          saveCustomPortfolioData();
          renderDashboard();
        });
        body.querySelectorAll('[data-edit-blog]').forEach((btn) => {
          btn.addEventListener('click', () => {
            editingBlogIdx = Number(btn.getAttribute('data-edit-blog'));
            renderDashboard();
          });
        });
        body.querySelectorAll('[data-del-blog]').forEach((btn) => {
          btn.addEventListener('click', () => {
            DATA.blogs.splice(Number(btn.getAttribute('data-del-blog')), 1);
            editingBlogIdx = -1;
            saveCustomPortfolioData();
            showToast('Blog removed');
            renderDashboard();
          });
        });
      }
    };

    renderDashboard();
  }

  /* --------------------------------------------------------------------------
     Bootstrap
  -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initPortalTransitions();
    initAdminShortcuts();
    initReveal();
    initPortraitFallback();
    initPortrait3DRotor();
    initThreeBackdrop();
    initMotion3D();
    initHomePage();
    initProjectsPage();
    initAcademicsPage();
    initSkillsPage();
    initCertificationsPage();
    initContactPage();
  });
})();
