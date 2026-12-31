import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface EnvelopeSceneProps {
  recipientName?: string;
  onComplete: () => void;
}

/**
 * Animated vintage sealed envelope transition:
 * - Fades into warm antique atmosphere
 * - Breaks crimson 2027 wax seal
 * - Opens 3D envelope flap
 * - Slides out the parchment letter before transitioning to the open book
 */
export function EnvelopeScene({ recipientName, onComplete }: EnvelopeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      const timer = window.setTimeout(() => onCompleteRef.current(), 450);
      return () => window.clearTimeout(timer);
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onCompleteRef.current();
        },
      });

      tl.fromTo(
        '.envelope-stage',
        { opacity: 0, y: 32, scale: 0.92, rotateX: 8 },
        { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.9, ease: 'power3.out' }
      )
        .fromTo(
          '.envelope-caption',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          '-=0.45'
        )
        // Gentle anticipation & tactile wax-seal press before unsealing
        .to('.envelope-stage', {
          y: -4,
          duration: 0.42,
          ease: 'sine.inOut',
        })
        .to('.wax-seal', {
          scale: 0.9,
          duration: 0.14,
          ease: 'power2.out',
        })
        .to('.wax-seal', {
          scale: 1.28,
          opacity: 0,
          y: -12,
          duration: 0.42,
          ease: 'power2.in',
        })
        // Top flap rotates open in 3D
        .to(
          '.envelope-flap',
          {
            rotateX: 174,
            duration: 0.88,
            ease: 'power2.inOut',
          },
          '-=0.18'
        )
        // Ensure flap sits behind the emerging letter once opened
        .set('.envelope-flap', { zIndex: 1 })
        // Letter emerges smoothly with subtle organic lift
        .to('.emerging-letter', {
          y: -132,
          scale: 1.045,
          rotateZ: -0.6,
          duration: 0.95,
          ease: 'power3.out',
        })
        // Fade smoothly into the vintage book reading view
        .to(
          containerRef.current,
          {
            opacity: 0,
            y: -12,
            scale: 1.03,
            duration: 0.55,
            ease: 'power2.inOut',
          },
          '+=0.25'
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 py-8"
      aria-label="Opening your New Year's envelope"
    >
      <div className="envelope-stage book-perspective relative flex flex-col items-center opacity-0">
        {/* Envelope Wrapper */}
        <div className="relative h-[220px] w-[320px] sm:h-[260px] sm:w-[390px]">
          {/* Envelope Back Interior */}
          <div
            className="absolute inset-0 rounded-md border border-[#b79f7d]/40 shadow-[0_28px_70px_rgba(0,0,0,0.75)]"
            style={{
              background: 'linear-gradient(180deg, #d7c5a7 0%, #c9b38f 100%)',
            }}
          />

          {/* Emerging Parchment Letter */}
          <div
            className="emerging-letter absolute top-3 right-4 left-4 z-[2] h-[195px] rounded-sm border border-[#cbb799] shadow-md sm:h-[230px]"
            style={{
              backgroundImage: "url('/assets/vintage-parchment.jpg')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="font-handwriting text-xl text-[#2b1f1a]/85 sm:text-2xl">
                {recipientName ? `For ${recipientName}` : 'A Letter For You'}
              </p>
              <span className="mt-1.5 h-px w-10 bg-[#9b2226]/55" />
            </div>
          </div>

          {/* Envelope Front Pocket (Left, Right, Bottom Triangles) */}
          <svg
            className="pointer-events-none absolute inset-0 z-[3] h-full w-full rounded-md"
            viewBox="0 0 390 260"
            preserveAspectRatio="none"
          >
            {/* Left fold */}
            <polygon points="0,0 195,142 0,260" fill="#e5d6bd" stroke="#cdb898" strokeWidth="1" />
            {/* Right fold */}
            <polygon
              points="390,0 195,142 390,260"
              fill="#dfd0b6"
              stroke="#cdb898"
              strokeWidth="1"
            />
            {/* Bottom fold */}
            <polygon
              points="0,260 195,124 390,260"
              fill="#eadcc5"
              stroke="#c9b493"
              strokeWidth="1"
            />
          </svg>

          {/* Top 3D Animated Flap */}
          <div
            className="envelope-flap preserve-3d absolute top-0 right-0 left-0 z-[4] h-[56%] origin-top"
            style={{ transformOrigin: 'top center' }}
          >
            <svg
              className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.18)]"
              viewBox="0 0 390 146"
              preserveAspectRatio="none"
            >
              <polygon
                points="0,0 390,0 195,146"
                fill="#efe2cd"
                stroke="#cbb796"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          {/* Crimson 2027 Wax Seal */}
          <div
            className="wax-seal absolute top-[46%] left-1/2 z-[5] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(0,0,0,0.45)] sm:h-16 sm:w-16"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #c12b2f 0%, #9b2226 55%, #6d1417 100%)',
              border: '2px solid rgba(255,220,210,0.22)',
            }}
          >
            <span className="font-serif-editorial text-xs font-semibold tracking-[0.14em] text-[#f5e3d0] sm:text-sm">
              2027
            </span>
          </div>
        </div>

        <p className="envelope-caption font-serif-editorial mt-7 text-sm tracking-[0.22em] text-[#e5d5bc]/80 uppercase opacity-0 sm:text-base">
          Unsealing your New Year&apos;s wish…
        </p>
      </div>
    </section>
  );
}
