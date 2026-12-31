/* ==========================================================================
   Happy New Year 2027 — Editorial Poster Motion & Starburst Engine
   ========================================================================== */

(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 1. Procedural Dark Fireworks & Starburst Graphics (Subtle Editorial Layer)
  // --------------------------------------------------------------------------
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, val);
    }
    return el;
  }

  function buildStarburst(containerId, { rays, innerR, outerR, stroke, opacity, hasRing, redTips }) {
    const group = document.getElementById(containerId);
    if (!group) return;

    if (hasRing) {
      group.appendChild(
        createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: outerR * 0.62,
          stroke,
          'stroke-width': '0.8',
          'stroke-dasharray': '2 7',
          opacity: opacity * 0.75,
        })
      );
      group.appendChild(
        createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: outerR * 0.34,
          stroke,
          'stroke-width': '0.6',
          opacity: opacity * 0.5,
        })
      );
    }

    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      const isMajor = i % 2 === 0;
      const r1 = isMajor ? innerR : innerR * 1.4;
      const r2 = isMajor ? outerR : outerR * 0.72;

      const x1 = Math.cos(angle) * r1;
      const y1 = Math.sin(angle) * r1;
      const x2 = Math.cos(angle) * r2;
      const y2 = Math.sin(angle) * r2;

      group.appendChild(
        createSvgEl('line', {
          x1: x1.toFixed(1),
          y1: y1.toFixed(1),
          x2: x2.toFixed(1),
          y2: y2.toFixed(1),
          stroke,
          'stroke-width': isMajor ? '1.1' : '0.7',
          'stroke-linecap': 'round',
          opacity: isMajor ? opacity : opacity * 0.6,
        })
      );

      if (redTips && i % 6 === 0) {
        group.appendChild(
          createSvgEl('circle', {
            cx: x2.toFixed(1),
            cy: y2.toFixed(1),
            r: '1.6',
            fill: '#D92B2B',
            opacity: '0.42',
          })
        );
      } else if (isMajor && i % 4 === 0) {
        group.appendChild(
          createSvgEl('circle', {
            cx: x2.toFixed(1),
            cy: y2.toFixed(1),
            r: '1.2',
            fill: '#FFFFFF',
            opacity: opacity * 0.65,
          })
        );
      }
    }
  }

  function buildAmbientStars() {
    const container = document.getElementById('ambient-stars');
    if (!container) return;

    const starCount = 46;
    for (let i = 0; i < starCount; i++) {
      // Deterministic pseudo-random distribution so layout stays balanced
      const seed1 = Math.sin(i * 12.9898) * 43758.5453;
      const seed2 = Math.sin(i * 78.233) * 43758.5453;
      const rx = seed1 - Math.floor(seed1);
      const ry = seed2 - Math.floor(seed2);

      const cx = (rx * 920 + 40).toFixed(1);
      const cy = (ry * 920 + 40).toFixed(1);
      const isRed = i % 9 === 0;
      const r = i % 5 === 0 ? '1.5' : '0.9';

      const star = createSvgEl('circle', {
        cx,
        cy,
        r,
        fill: isRed ? '#D92B2B' : '#FFFFFF',
        opacity: isRed ? '0.28' : '0.2',
        class: 'ambient-star',
      });
      container.appendChild(star);
    }
  }

  buildStarburst('main-burst', {
    rays: 48,
    innerR: 52,
    outerR: 340,
    stroke: '#3A3A3A',
    opacity: 0.42,
    hasRing: true,
    redTips: true,
  });

  buildStarburst('burst-left', {
    rays: 24,
    innerR: 16,
    outerR: 115,
    stroke: '#2E2E2E',
    opacity: 0.32,
    hasRing: false,
    redTips: false,
  });

  buildStarburst('burst-right', {
    rays: 20,
    innerR: 14,
    outerR: 98,
    stroke: '#2E2E2E',
    opacity: 0.3,
    hasRing: false,
    redTips: true,
  });

  buildStarburst('burst-bottom', {
    rays: 18,
    innerR: 12,
    outerR: 84,
    stroke: '#2A2A2A',
    opacity: 0.28,
    hasRing: false,
    redTips: false,
  });

  buildAmbientStars();

  // --------------------------------------------------------------------------
  // 2. Ambient Background Motion (Subtle & Lightweight)
  // --------------------------------------------------------------------------
  if (!prefersReducedMotion) {
    gsap.to('#main-burst', {
      rotation: 360,
      duration: 140,
      repeat: -1,
      ease: 'none',
      svgOrigin: '500 500',
    });

    gsap.to('#burst-left', {
      rotation: -360,
      duration: 110,
      repeat: -1,
      ease: 'none',
      svgOrigin: '230 330',
    });

    gsap.to('#burst-right', {
      rotation: 360,
      duration: 95,
      repeat: -1,
      ease: 'none',
      svgOrigin: '780 350',
    });

    gsap.to('.ambient-star', {
      opacity: (i) => (i % 2 === 0 ? 0.42 : 0.08),
      duration: 'random(2.4, 4.8)',
      stagger: {
        each: 0.12,
        repeat: -1,
        yoyo: true,
      },
      ease: 'sine.inOut',
    });
  }

  // --------------------------------------------------------------------------
  // 3. Main Entrance & 2026 -> 2027 Transformation Timeline
  // --------------------------------------------------------------------------
  const openBtn = document.getElementById('open-message-btn');
  const wishCard = document.getElementById('wish-card');
  const replayBtn = document.getElementById('replay-btn');
  const flourishPath = document.getElementById('flourish-path');

  // Prepare SVG flourish stroke length
  const flourishLen = flourishPath ? flourishPath.getTotalLength() : 180;
  if (flourishPath) {
    gsap.set(flourishPath, {
      strokeDasharray: flourishLen,
      strokeDashoffset: flourishLen,
    });
  }

  let introTl = null;
  let messageTl = null;

  function playIntroTimeline() {
    if (introTl) introTl.kill();

    // Reset states cleanly for replay
    gsap.set(['#eyebrow', '#script-title', '#year-display', '#tagline', '#open-message-btn'], {
      clearProps: 'all',
    });
    gsap.set('#digit-six', {
      opacity: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
    });
    gsap.set('#digit-seven', {
      opacity: 0,
      y: 22,
      scale: 0.92,
      filter: 'blur(8px)',
    });
    gsap.set('#morph-spark', {
      opacity: 0,
      scale: 0.4,
    });

    if (prefersReducedMotion) {
      gsap.set(['#eyebrow', '#script-title', '#year-display', '#tagline', '#open-message-btn'], {
        opacity: 1,
      });
      gsap.set('#digit-six', { opacity: 0 });
      gsap.set('#digit-seven', { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' });
      return;
    }

    introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    introTl
      .fromTo(
        '#eyebrow',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7 }
      )
      .fromTo(
        '#script-title',
        { opacity: 0, y: 16, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9 },
        '-=0.45'
      )
      .fromTo(
        '#year-display',
        { opacity: 0, y: 18, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95 },
        '-=0.55'
      )
      .fromTo(
        '#tagline',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.85 },
        '-=0.5'
      )
      .fromTo(
        '#open-message-btn',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.75 },
        '-=0.45'
      )
      // Brief pause on "2026" before morphing into "2027"
      .to({}, { duration: 0.55 })
      // Smooth typographic 6 -> 7 transformation
      .to('#digit-six', {
        opacity: 0,
        y: -22,
        scale: 0.9,
        filter: 'blur(8px)',
        duration: 0.85,
        ease: 'power2.inOut',
      })
      .to(
        '#morph-spark',
        {
          opacity: 0.85,
          scale: 1.45,
          duration: 0.5,
          ease: 'power2.out',
        },
        '<'
      )
      .to(
        '#digit-seven',
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 1.05,
          ease: 'power3.out',
        },
        '-=0.52'
      )
      .to(
        '#morph-spark',
        {
          opacity: 0,
          scale: 1.9,
          duration: 0.7,
          ease: 'power2.out',
        },
        '-=0.75'
      )
      // Subtle celebratory pulse in the background starburst
      .fromTo(
        '#main-burst',
        { scale: 1 },
        {
          scale: 1.045,
          duration: 0.9,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
          svgOrigin: '500 500',
        },
        '-=0.95'
      );
  }

  // --------------------------------------------------------------------------
  // 4. Button Hover & Handwritten Message Reveal
  // --------------------------------------------------------------------------
  if (openBtn && !prefersReducedMotion) {
    openBtn.addEventListener('mouseenter', () => {
      gsap.to(openBtn, { y: -2, duration: 0.25, ease: 'power2.out' });
    });
    openBtn.addEventListener('mouseleave', () => {
      gsap.to(openBtn, { y: 0, duration: 0.25, ease: 'power2.out' });
    });
  }

  function revealMessage() {
    if (messageTl) messageTl.kill();

    gsap.to(openBtn, {
      opacity: 0,
      y: -8,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        openBtn.style.display = 'none';
        wishCard.classList.add('is-open');
        wishCard.setAttribute('aria-hidden', 'false');

        const lines = gsap.utils.toArray('.hw-line');
        gsap.set(lines, { clipPath: 'inset(0 100% 0 0)', opacity: 0 });
        gsap.set('.wish-divider', { scaleX: 0, opacity: 0 });
        gsap.set('#wish-signoff', { opacity: 0, y: 6 });
        gsap.set('#replay-btn', { opacity: 0, y: 8 });
        if (flourishPath) {
          gsap.set(flourishPath, { strokeDashoffset: flourishLen });
        }

        if (prefersReducedMotion) {
          gsap.set('.wish-divider', { scaleX: 1, opacity: 1 });
          gsap.set(lines, { clipPath: 'none', opacity: 1 });
          if (flourishPath) gsap.set(flourishPath, { strokeDashoffset: 0 });
          gsap.set(['#wish-signoff', '#replay-btn'], { opacity: 1, y: 0 });
          return;
        }

        messageTl = gsap.timeline();

        messageTl
          .to('.wish-divider', {
            scaleX: 1,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
          })
          // Natural left-to-right handwriting ink reveal per line
          .to(
            lines,
            {
              clipPath: 'inset(0 0% 0 0)',
              opacity: 1,
              duration: 1.05,
              stagger: 0.42,
              ease: 'power1.inOut',
              onComplete: () => {
                gsap.set(lines, { clipPath: 'none' });
              },
            },
            '-=0.15'
          );

        if (flourishPath) {
          messageTl.to(
            flourishPath,
            {
              strokeDashoffset: 0,
              duration: 0.85,
              ease: 'power2.inOut',
            },
            '-=0.2'
          );
        }

        messageTl
          .to(
            '#wish-signoff',
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power2.out',
            },
            '-=0.35'
          )
          .to(
            '#replay-btn',
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power2.out',
            },
            '-=0.25'
          );
      },
    });
  }

  function resetAndReplay() {
    if (messageTl) messageTl.kill();

    gsap.to(wishCard, {
      opacity: 0,
      y: 8,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        wishCard.classList.remove('is-open');
        wishCard.setAttribute('aria-hidden', 'true');
        gsap.set(wishCard, { opacity: 1, y: 0 });
        openBtn.style.display = 'inline-flex';
        playIntroTimeline();
      },
    });
  }

  if (openBtn) {
    openBtn.addEventListener('click', revealMessage);
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', resetAndReplay);
  }

  // Start immediately on page ready (no artificial loading screen)
  window.addEventListener('DOMContentLoaded', playIntroTimeline);
})();
