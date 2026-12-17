/* ==========================================================================
   VÕ VĂN VIỆT — PORTFOLIO INTERACTIONS
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;
  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const themeToggle = document.getElementById('themeToggle');
  const themeIconSun = document.getElementById('themeIconSun');
  const themeIconMoon = document.getElementById('themeIconMoon');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const toastEl = document.getElementById('toast');

  /* --------------------------------------------------------------------------
     1. THEME TOGGLE (Light / Dark)
     -------------------------------------------------------------------------- */
  function applyTheme(theme) {
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark');
      if (themeIconSun) themeIconSun.style.display = 'block';
      if (themeIconMoon) themeIconMoon.style.display = 'none';
    } else {
      root.removeAttribute('data-theme');
      if (themeIconSun) themeIconSun.style.display = 'none';
      if (themeIconMoon) themeIconMoon.style.display = 'block';
    }
  }

  const savedTheme = localStorage.getItem('vvv_portfolio_theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    applyTheme(savedTheme);
  } else {
    applyTheme('light');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('vvv_portfolio_theme', next);
    });
  }

  /* --------------------------------------------------------------------------
     2. MOBILE MENU
     -------------------------------------------------------------------------- */
  function closeMobileMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMobileMenu();
    });
  }

  /* --------------------------------------------------------------------------
     3. SCROLL PROGRESS BAR, HEADER SHADOW & ACTIVE NAV SPY
     -------------------------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links .nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = pct + '%';
    }

    if (header) {
      header.classList.toggle('scrolled', scrollTop > 12);
    }

    // Active section highlight
    let currentId = '';
    const offset = 130;
    sections.forEach((sec) => {
      if (sec.offsetTop - offset <= scrollTop) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const targetId = (link.getAttribute('href') || '').slice(1);
      link.classList.toggle('active', targetId === currentId);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
     4. SCROLL REVEAL ANIMATION
     -------------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* --------------------------------------------------------------------------
     5. CERTIFICATE FILTER TABS & LIGHTBOX MODAL
     -------------------------------------------------------------------------- */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const certCards = Array.from(document.querySelectorAll('.cert-card'));

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxIssuer = document.getElementById('lightboxIssuer');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxClose = document.getElementById('lightboxClose');

  let visibleCerts = [...certCards];
  let activeIndex = 0;

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const category = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });

      visibleCerts = [];
      certCards.forEach((card) => {
        const match = category === 'all' || card.dataset.category === category;
        card.classList.toggle('hidden', !match);
        if (match) {
          card.classList.add('visible');
          visibleCerts.push(card);
        }
      });
    });
  });

  function renderLightbox(index) {
    if (!visibleCerts.length) return;
    activeIndex = (index + visibleCerts.length) % visibleCerts.length;
    const card = visibleCerts[activeIndex];
    if (!card) return;

    lightboxImg.src = card.dataset.src || '';
    lightboxImg.alt = card.dataset.title || '';
    lightboxTitle.textContent = card.dataset.title || '';
    lightboxIssuer.textContent = card.dataset.issuer || '';
    lightboxCounter.textContent = `${activeIndex + 1} / ${visibleCerts.length}`;
  }

  function openLightbox(card) {
    const idx = visibleCerts.indexOf(card);
    renderLightbox(idx >= 0 ? idx : 0);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  certCards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightbox(activeIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightbox(activeIndex + 1));
  }
  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
    if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
  });

  /* --------------------------------------------------------------------------
     6. COPY TO CLIPBOARD + TOAST
     -------------------------------------------------------------------------- */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Đã sao chép: ${value}`);
      } catch {
        // Fallback for older browsers or file:// restrictions
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
        showToast(`Đã sao chép: ${value}`);
      }
    });
  });

  /* --------------------------------------------------------------------------
     7. QUICK CONTACT FORM (GMAIL WEB COMPOSE)
     -------------------------------------------------------------------------- */
  const quickForm = document.getElementById('quickContactForm');
  if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const subject = document.getElementById('senderSubject').value.trim();
      const message = document.getElementById('senderMessage').value.trim();

      const fullSubject = encodeURIComponent(`[Portfolio] ${subject} — ${name}`);
      const fullBody = encodeURIComponent(
        `Xin chào Võ Văn Việt,\n\nNgười gửi: ${name}\n\n${message}\n\nTrân trọng.`
      );
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=vanvie0973@gmail.com&su=${fullSubject}&body=${fullBody}`;
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
      showToast('Đang mở Gmail để gửi thư...');
    });
  }

  /* --------------------------------------------------------------------------
     8. FOOTER YEAR
     -------------------------------------------------------------------------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    const year = new Date().getFullYear();
    yearEl.textContent = year >= 2026 ? String(year) : '2026';
  }

  /* --------------------------------------------------------------------------
     9. INTERACTIVE NEURAL NETWORK CANVAS (FOLLOWS MOUSE)
     -------------------------------------------------------------------------- */
  const neuralCanvas = document.getElementById('neuralCanvas');
  const neuralToggle = document.getElementById('neuralToggle');

  if (neuralCanvas && neuralCanvas.getContext) {
    const ctx = neuralCanvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isNeuralEnabled = localStorage.getItem('vvv_neural_fx') !== 'off' && !prefersReducedMotion;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let ripples = [];
    let rafId = null;

    const mouse = {
      x: null,
      y: null,
      active: false,
      radius: 195
    };

    function getPalette() {
      const isDark = root.getAttribute('data-theme') === 'dark';
      return isDark
        ? {
            node: 'rgba(96, 165, 250, 0.85)',
            nodeGold: 'rgba(245, 196, 81, 0.9)',
            lineRGB: '96, 165, 250',
            mouseLineRGB: '147, 197, 253',
            cursorGlow: 'rgba(96, 165, 250, 0.28)',
            rippleRGB: '245, 196, 81'
          }
        : {
            node: 'rgba(29, 78, 216, 0.62)',
            nodeGold: 'rgba(184, 134, 11, 0.72)',
            lineRGB: '29, 78, 216',
            mouseLineRGB: '37, 99, 235',
            cursorGlow: 'rgba(29, 78, 216, 0.16)',
            rippleRGB: '29, 78, 216'
          };
    }

    function createNodes() {
      const area = width * height;
      const count = Math.max(38, Math.min(92, Math.floor(area / 17500)));
      nodes = [];
      for (let i = 0; i < count; i++) {
        const speed = 0.28 + Math.random() * 0.42;
        const angle = Math.random() * Math.PI * 2;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          baseVx: Math.cos(angle) * speed,
          baseVy: Math.sin(angle) * speed,
          r: 1.8 + Math.random() * 2.1,
          isAccent: i % 7 === 0,
          pulsePhase: Math.random() * Math.PI * 2
        });
      }
    }

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      neuralCanvas.width = Math.floor(width * dpr);
      neuralCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
    }

    function drawFrame(time) {
      if (!isNeuralEnabled) return;

      ctx.clearRect(0, 0, width, height);
      const palette = getPalette();
      const linkDist = width < 768 ? 115 : 148;
      const mouseDist = width < 768 ? 140 : mouse.radius;

      // Update node positions with smooth mouse attraction/orbit
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (mouse.active && mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);

          if (dist < mouseDist && dist > 1) {
            const pull = (1 - dist / mouseDist) * 0.055;
            // Gentle attraction toward cursor, easing off very close to avoid clumping
            if (dist > 36) {
              n.vx += (dx / dist) * pull;
              n.vy += (dy / dist) * pull;
            } else {
              n.vx -= (dx / dist) * pull * 0.8;
              n.vy -= (dy / dist) * pull * 0.8;
            }
          }
        }

        // Smooth damping back toward natural drift speed
        n.vx += (n.baseVx - n.vx) * 0.025;
        n.vy += (n.baseVy - n.vy) * 0.025;

        // Clamp max speed
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 2.2) {
          n.vx = (n.vx / speed) * 2.2;
          n.vy = (n.vy / speed) * 2.2;
        }

        n.x += n.vx;
        n.y += n.vy;

        // Soft wrap around viewport edges
        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // Draw synaptic connections between neighboring neurons
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.26;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${palette.lineRGB}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      // Draw interactive connections from cursor to nearby neurons
      if (mouse.active && mouse.x !== null && mouse.y !== null) {
        // Subtle ambient halo at cursor
        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 64);
        grad.addColorStop(0, palette.cursorGlow);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 64, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const dist = Math.hypot(mouse.x - n.x, mouse.y - n.y);
          if (dist < mouseDist) {
            const strength = 1 - dist / mouseDist;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${palette.mouseLineRGB}, ${(strength * 0.52).toFixed(3)})`;
            ctx.lineWidth = 0.8 + strength * 0.9;
            ctx.stroke();

            // Traveling neural signal spark along the active synapse
            const t = ((time * 0.0014 + n.pulsePhase) % 1);
            const sx = n.x + (mouse.x - n.x) * t;
            const sy = n.y + (mouse.y - n.y) * t;
            ctx.beginPath();
            ctx.arc(sx, sy, 1.7, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${palette.rippleRGB}, ${(strength * 0.85).toFixed(3)})`;
            ctx.fill();
          }
        }

        // Cursor core neuron dot
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = palette.nodeGold;
        ctx.fill();
      }

      // Draw click impulse ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 4.2;
        rp.alpha *= 0.93;
        if (rp.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${palette.rippleRGB}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw neurons
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 1 + Math.sin(time * 0.0025 + n.pulsePhase) * 0.22;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = n.isAccent ? palette.nodeGold : palette.node;
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function updateNeuralUI() {
      neuralCanvas.classList.toggle('is-off', !isNeuralEnabled);
      if (neuralToggle) {
        neuralToggle.classList.toggle('active-fx', isNeuralEnabled);
        neuralToggle.setAttribute('aria-pressed', String(isNeuralEnabled));
      }
      if (isNeuralEnabled) {
        if (!rafId) rafId = requestAnimationFrame(drawFrame);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        ctx.clearRect(0, 0, width, height);
      }
    }

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      },
      { passive: true }
    );

    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    window.addEventListener(
      'click',
      (e) => {
        if (!isNeuralEnabled) return;
        ripples.push({ x: e.clientX, y: e.clientY, r: 6, alpha: 0.48 });
        // Push nearby neurons gently on click impulse
        nodes.forEach((n) => {
          const dx = n.x - e.clientX;
          const dy = n.y - e.clientY;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            const boost = (1 - dist / 170) * 1.6;
            n.vx += (dx / dist) * boost;
            n.vy += (dy / dist) * boost;
          }
        });
      },
      { passive: true }
    );

    window.addEventListener('resize', resizeCanvas);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (isNeuralEnabled && !rafId) {
        rafId = requestAnimationFrame(drawFrame);
      }
    });

    if (neuralToggle) {
      neuralToggle.addEventListener('click', () => {
        isNeuralEnabled = !isNeuralEnabled;
        localStorage.setItem('vvv_neural_fx', isNeuralEnabled ? 'on' : 'off');
        updateNeuralUI();
        showToast(isNeuralEnabled ? 'Đã bật hiệu ứng mạng nơ-ron' : 'Đã tắt hiệu ứng mạng nơ-ron');
      });
    }

    resizeCanvas();
    updateNeuralUI();
  }
})();
