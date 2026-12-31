import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';

interface IntroSceneProps {
  onOpenLetter: () => void;
  onYearTransformed?: () => void;
}

interface RayData {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  major: boolean;
  redTip: boolean;
  whiteTip: boolean;
}

function generateBurstRays(
  rays: number,
  innerR: number,
  outerR: number,
  allowRedTips: boolean
): RayData[] {
  const list: RayData[] = [];
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const major = i % 2 === 0;
    const r1 = major ? innerR : innerR * 1.38;
    const r2 = major ? outerR : outerR * 0.72;
    list.push({
      x1: (Math.cos(angle) * r1).toFixed(1),
      y1: (Math.sin(angle) * r1).toFixed(1),
      x2: (Math.cos(angle) * r2).toFixed(1),
      y2: (Math.sin(angle) * r2).toFixed(1),
      major,
      redTip: allowRedTips && i % 6 === 0,
      whiteTip: !allowRedTips && major && i % 4 === 0,
    });
  }
  return list;
}

export function IntroScene({ onOpenLetter, onYearTransformed }: IntroSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const onTransformedRef = useRef(onYearTransformed);
  onTransformedRef.current = onYearTransformed;

  const mainRays = useMemo(() => generateBurstRays(48, 54, 340, true), []);
  const leftRays = useMemo(() => generateBurstRays(22, 14, 110, false), []);
  const rightRays = useMemo(() => generateBurstRays(20, 14, 96, true), []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            '.intro-eyebrow',
            '.intro-script',
            '.intro-year',
            '.intro-year-rule',
            '.intro-reveal-badge',
            '.intro-subtitle',
            '.intro-cta',
          ],
          { opacity: 1, y: 0, scale: 1, scaleX: 1 }
        );
        gsap.set('.digit-six', { opacity: 0 });
        gsap.set('.digit-seven', { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' });
        onTransformedRef.current?.();
        return;
      }

      // Slow continuous starburst rotation
      gsap.to('.starburst-main', {
        rotation: 360,
        duration: 140,
        repeat: -1,
        ease: 'none',
        svgOrigin: '500 500',
      });
      gsap.to('.starburst-left', {
        rotation: -360,
        duration: 110,
        repeat: -1,
        ease: 'none',
        svgOrigin: '210 310',
      });
      gsap.to('.starburst-right', {
        rotation: 360,
        duration: 95,
        repeat: -1,
        ease: 'none',
        svgOrigin: '790 340',
      });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo('.intro-eyebrow', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7 })
        .fromTo(
          '.intro-script',
          { opacity: 0, y: 16, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.9 },
          '-=0.45'
        )
        .fromTo(
          '.intro-year',
          { opacity: 0, y: 18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.95 },
          '-=0.55'
        )
        .to({}, { duration: 0.55 })
        // Smooth 6 -> 7 typographic morph
        .to('.digit-six', {
          opacity: 0,
          y: -24,
          scale: 0.88,
          filter: 'blur(8px)',
          duration: 0.85,
          ease: 'power2.inOut',
        })
        .to(
          '.morph-spark',
          {
            opacity: 0.9,
            scale: 1.55,
            duration: 0.5,
            ease: 'power2.out',
          },
          '<'
        )
        .to(
          '.digit-seven',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 1.05,
            ease: 'power3.out',
            onStart: () => {
              onTransformedRef.current?.();
            },
          },
          '-=0.52'
        )
        .to(
          '.morph-spark',
          {
            opacity: 0,
            scale: 2.05,
            duration: 0.7,
            ease: 'power2.out',
          },
          '-=0.75'
        )
        .fromTo(
          '.starburst-main',
          { scale: 1 },
          {
            scale: 1.055,
            duration: 0.9,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut',
            svgOrigin: '500 500',
          },
          '-=0.95'
        )
        // Reveal editorial hairline, HAPPY NEW YEAR 2027 caption, subtitle, and letter button
        .fromTo(
          '.intro-year-rule',
          { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, duration: 0.75, ease: 'power2.out' },
          '-=0.7'
        )
        .fromTo(
          '.intro-reveal-badge',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.55'
        )
        .fromTo(
          '.intro-subtitle',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.45'
        )
        .fromTo(
          '.intro-cta',
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            onComplete: () => {
              gsap.to('.intro-year', {
                y: -4,
                duration: 3.4,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              });
            },
          },
          '-=0.45'
        );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleOpenClick = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !rootRef.current) {
      onOpenLetter();
      return;
    }

    const tl = gsap.timeline({ onComplete: onOpenLetter });
    tl.to(
      [
        '.intro-eyebrow',
        '.intro-script',
        '.intro-year',
        '.intro-year-rule',
        '.intro-reveal-badge',
        '.intro-subtitle',
        '.intro-cta',
      ],
      {
        opacity: 0,
        y: -18,
        scale: 0.98,
        duration: 0.48,
        stagger: 0.04,
        ease: 'power2.in',
      }
    ).to(
      rootRef.current,
      {
        opacity: 0,
        duration: 0.25,
        ease: 'power1.out',
      },
      '-=0.18'
    );
  };

  return (
    <section
      ref={rootRef}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-10 text-center"
      aria-label="New Year 2027 Introduction"
    >
      {/* Subtle dark starburst & firework SVG behind the year */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          className="h-[min(125vmax,1280px)] w-[min(125vmax,1280px)] opacity-95"
          viewBox="0 0 1000 1000"
          fill="none"
        >
          <defs>
            <radialGradient id="introCenterGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#262626" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#141414" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="introRedAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D92B2B" stopOpacity="0.14" />
              <stop offset="65%" stopColor="#D92B2B" stopOpacity="0.03" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="500" cy="500" r="390" fill="url(#introCenterGlow)" />
          <circle cx="500" cy="460" r="245" fill="url(#introRedAura)" />

          <g className="starburst-main" transform="translate(500 500)">
            <circle
              cx="0"
              cy="0"
              r="210"
              stroke="#3A3A3A"
              strokeWidth="0.8"
              strokeDasharray="2 7"
              opacity="0.32"
            />
            <circle cx="0" cy="0" r="115" stroke="#3A3A3A" strokeWidth="0.6" opacity="0.22" />
            {mainRays.map((ray, idx) => (
              <g key={idx}>
                <line
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke="#3A3A3A"
                  strokeWidth={ray.major ? '1.1' : '0.7'}
                  strokeLinecap="round"
                  opacity={ray.major ? 0.42 : 0.25}
                />
                {ray.redTip && (
                  <circle cx={ray.x2} cy={ray.y2} r="1.6" fill="#D92B2B" opacity="0.45" />
                )}
              </g>
            ))}
          </g>

          <g className="starburst-left" transform="translate(210 310)">
            {leftRays.map((ray, idx) => (
              <line
                key={idx}
                x1={ray.x1}
                y1={ray.y1}
                x2={ray.x2}
                y2={ray.y2}
                stroke="#2E2E2E"
                strokeWidth={ray.major ? '1' : '0.65'}
                strokeLinecap="round"
                opacity={ray.major ? 0.32 : 0.18}
              />
            ))}
          </g>

          <g className="starburst-right" transform="translate(790 340)">
            {rightRays.map((ray, idx) => (
              <g key={idx}>
                <line
                  x1={ray.x1}
                  y1={ray.y1}
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke="#2E2E2E"
                  strokeWidth={ray.major ? '1' : '0.65'}
                  strokeLinecap="round"
                  opacity={ray.major ? 0.3 : 0.18}
                />
                {ray.redTip && (
                  <circle cx={ray.x2} cy={ray.y2} r="1.4" fill="#D92B2B" opacity="0.38" />
                )}
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* Main Typographic Poster */}
      <div className="relative z-10 flex max-w-4xl flex-col items-center">
        <header className="mb-1 flex flex-col items-center">
          <p className="intro-eyebrow mb-1 text-[clamp(0.7rem,1.25vw,0.92rem)] font-medium tracking-[0.52em] text-white uppercase opacity-0 [text-indent:0.52em]">
            HAPPY
          </p>
          <h1
            className="intro-script font-script text-[clamp(3.4rem,8.5vw,6.4rem)] leading-[1.04] font-normal text-[#D92B2B] opacity-0 select-none"
            style={{ textShadow: '0 0 38px rgba(217, 43, 43, 0.25)' }}
          >
            New Year
          </h1>
        </header>

        <div
          className="intro-year relative my-2 inline-flex items-baseline justify-center text-[clamp(5.2rem,20vw,13.5rem)] leading-[0.88] font-black tracking-[-0.045em] tabular-nums opacity-0 select-none"
          style={{
            filter: 'drop-shadow(0 14px 42px rgba(255, 255, 255, 0.14))',
          }}
          aria-label="2027"
        >
          <span className="bg-gradient-to-b from-white via-[#f7f1e8] to-[#a99f94] bg-clip-text text-transparent">
            2
          </span>
          <span className="bg-gradient-to-b from-white via-[#f7f1e8] to-[#a99f94] bg-clip-text text-transparent">
            0
          </span>
          <span className="bg-gradient-to-b from-white via-[#f7f1e8] to-[#a99f94] bg-clip-text text-transparent">
            2
          </span>
          <span className="relative inline-flex min-w-[0.62em] items-center justify-center">
            <span className="digit-six inline-block bg-gradient-to-b from-white via-[#f7f1e8] to-[#a99f94] bg-clip-text text-transparent will-change-transform">
              6
            </span>
            <span
              className="digit-seven absolute top-0 left-0 inline-block bg-gradient-to-b from-[#fffaf2] via-[#f9e5cd] to-[#d98a7c] bg-clip-text text-transparent will-change-transform"
              style={{
                opacity: 0,
                transform: 'translateY(24px) scale(0.9)',
                filter: 'blur(8px) drop-shadow(0 0 28px rgba(217, 43, 43, 0.28))',
              }}
            >
              7
            </span>
            <span
              aria-hidden="true"
              className="morph-spark pointer-events-none absolute -z-10 h-[0.65em] w-[0.65em] rounded-full opacity-0"
              style={{
                background:
                  'radial-gradient(circle, rgba(217,43,43,0.58) 0%, rgba(247,227,189,0.24) 42%, transparent 72%)',
              }}
            />
          </span>
        </div>

        <div
          aria-hidden="true"
          className="intro-year-rule mt-3 mb-2 flex items-center justify-center gap-3 opacity-0"
        >
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-white/40 sm:w-20" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#D92B2B]" />
          <span className="h-px w-12 bg-gradient-to-l from-transparent to-white/40 sm:w-20" />
        </div>

        <p className="intro-reveal-badge mt-2 mb-3 text-[11px] font-medium tracking-[0.42em] text-red-400/90 uppercase opacity-0 [text-indent:0.42em]">
          HAPPY NEW YEAR 2027
        </p>

        <p className="intro-subtitle mb-8 max-w-[44ch] text-[clamp(0.92rem,1.45vw,1.1rem)] leading-relaxed font-light tracking-wide text-white/75 opacity-0">
          Brick by brick, dream by dream,
          <br />
          here’s to another year of becoming.
        </p>

        <button
          type="button"
          onClick={handleOpenClick}
          className="intro-cta group inline-flex cursor-pointer items-center gap-3 rounded-full border border-white/25 bg-transparent px-7 py-3.5 text-xs font-medium tracking-[0.18em] text-white uppercase opacity-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D92B2B]/80 hover:bg-[#D92B2B]/10 hover:shadow-[0_0_32px_rgba(217,43,43,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D92B2B] sm:text-[13px]"
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#D92B2B] transition-transform duration-300 group-hover:scale-125 group-hover:shadow-[0_0_10px_#D92B2B]"
          />
          <span>OPEN YOUR NEW YEAR&apos;S LETTER</span>
        </button>
      </div>
    </section>
  );
}
