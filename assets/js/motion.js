/**
 * TECHSTORE - Motion & Interactive UI/UX Engine
 * Handles:
 * 1. Opening Intro Splash Animation (with session cache & skip)
 * 2. 3D Parallax Mouse Tilt on Product Cards
 * 3. Scroll Reveal Animations (Intersection Observer)
 * 4. Metric Number Count-Up Animation
 * 5. Cart Micro-Interactions (Badge Bounce)
 */

const TechMotion = {
  // Check if user prefers reduced motion
  prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  // Check if device supports true hover (mouse/trackpad, not touch)
  isHoverDevice() {
    return window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  },

  /**
   * 1. OPENING WEBSITE INTRO SPLASH SCREEN
   * Automatically triggered on index.html if not yet seen this session
   */
  initIntroSplash(forceShow = false) {
    if (this.prefersReducedMotion()) return;

    // Check if splash container exists or create it
    let splash = document.getElementById('techstoreIntroSplash');
    const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/') || window.location.pathname === '';
    
    // Only display on home page
    if (!isHomePage && !forceShow) return;

    const hasSeen = sessionStorage.getItem('techstore_intro_seen');
    if (hasSeen && !forceShow) {
      if (splash) splash.remove();
      return;
    }

    if (!splash) {
      splash = document.createElement('div');
      splash.id = 'techstoreIntroSplash';
      splash.innerHTML = `
        <div class="splash-particles">
          <i class="bi bi-keyboard splash-floating-item" style="top: 18%; left: 12%; animation-delay: 0s;"></i>
          <i class="bi bi-mouse3 splash-floating-item" style="top: 65%; left: 15%; animation-delay: 1.2s;"></i>
          <i class="bi bi-headphones splash-floating-item" style="top: 22%; right: 14%; animation-delay: 0.6s;"></i>
          <i class="bi bi-display splash-floating-item" style="top: 70%; right: 16%; animation-delay: 1.8s;"></i>
        </div>

        <div class="splash-content">
          <div class="splash-logo-box">
            <i class="bi bi-cpu-fill"></i>
          </div>
          <h1 class="splash-title">TECHSTORE</h1>
          <p class="splash-subtitle">Premium Computer & Laptop Accessories Experience</p>

          <div class="splash-progress-bar">
            <div class="splash-progress-fill"></div>
          </div>

          <button type="button" class="splash-skip-btn" id="btnSkipIntro">
            <i class="bi bi-arrow-right-circle me-1"></i> Masuk Sekarang
          </button>
        </div>
      `;
      document.body.prepend(splash);
    }

    // Mark as seen in session
    sessionStorage.setItem('techstore_intro_seen', 'true');

    function closeSplash() {
      if (!splash) return;
      splash.classList.add('splash-fadeout');
      setTimeout(() => {
        splash.remove();
        // Trigger page entrance reveals
        TechMotion.revealAllVisible();
      }, 600);
    }

    // Skip button click
    const btnSkip = document.getElementById('btnSkipIntro');
    if (btnSkip) {
      btnSkip.addEventListener('click', closeSplash);
    }

    // Auto close after 2.3 seconds
    setTimeout(closeSplash, 2300);
  },

  /**
   * 2. INTERACTIVE 3D PARALLAX & TILT ON PRODUCT CARDS
   */
  initTiltEffect() {
    if (this.prefersReducedMotion() || !this.isHoverDevice()) return;

    const cards = document.querySelectorAll('.product-card, .interactive-tilt');
    cards.forEach(card => {
      // Prevent double binding
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = 'true';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Subtle tilt angles (-6 to +6 deg)
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
        card.style.transition = 'transform 0.08s ease-out';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
      });
    });
  },

  /**
   * 3. SCROLL REVEAL (INTERSECTION OBSERVER)
   */
  initScrollReveal() {
    if (this.prefersReducedMotion()) {
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
      return;
    }

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal-on-scroll').forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          
          // If element has counter, trigger it
          if (entry.target.hasAttribute('data-count-to')) {
            TechMotion.animateCount(entry.target);
          }
          const counters = entry.target.querySelectorAll('[data-count-to]');
          counters.forEach(c => TechMotion.animateCount(c));

          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      observer.observe(el);
    });
  },

  revealAllVisible() {
    document.querySelectorAll('.reveal-on-scroll').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('is-revealed');
      }
    });
  },

  /**
   * 4. NUMBER COUNT-UP ANIMATION
   */
  animateCount(el) {
    if (!el || el.dataset.counted === 'true') return;
    el.dataset.counted = 'true';

    const rawTarget = el.getAttribute('data-count-to');
    if (!rawTarget) return;

    const target = parseFloat(rawTarget);
    const suffix = el.getAttribute('data-count-suffix') || '';
    const prefix = el.getAttribute('data-count-prefix') || '';
    const duration = 1200; // ms
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentVal = Math.floor(easeProgress * target);

      el.textContent = `${prefix}${currentVal.toLocaleString('id-ID')}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        el.textContent = `${prefix}${target.toLocaleString('id-ID')}${suffix}`;
      }
    }

    requestAnimationFrame(updateCounter);
  },

  /**
   * 5. CART BADGE BOUNCE MICRO-INTERACTION
   */
  triggerCartBounce() {
    ['navCartBadge', 'navCartBadgeMobile', 'mobileCartBadge'].forEach(id => {
      const badge = document.getElementById(id);
      if (badge) {
        badge.classList.remove('cart-bounce');
        void badge.offsetWidth; // Trigger reflow
        badge.classList.add('cart-bounce');
      }
    });
  },

  /**
   * AUTO INITIALIZE ON DOM READY
   */
  autoInit() {
    this.initIntroSplash();
    this.initScrollReveal();
    this.initTiltEffect();

    // Re-check tilt on dynamic content insertions
    const observer = new MutationObserver(() => {
      this.initTiltEffect();
      this.initScrollReveal();
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }
};

window.TechMotion = TechMotion;

document.addEventListener('DOMContentLoaded', function () {
  TechMotion.autoInit();
});
