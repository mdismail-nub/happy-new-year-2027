import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import type { LetterPageData } from '../types/letter';

interface ParchmentPageProps {
  page: LetterPageData;
  isActive: boolean;
  alreadyVisited: boolean;
  skipNonce: number;
  onWritingStateChange?: (isWriting: boolean) => void;
  onPageFinishedWriting?: (pageNumber: number) => void;
  onReplay?: () => void;
  onShare?: () => void;
  shareFeedback?: string;
}

/**
 * Renders the complete text in its final, natural layout first, then animates
 * word-by-word opacity without altering dimensions, wrapping, or line breaks.
 */
export function ParchmentPage({
  page,
  isActive,
  alreadyVisited,
  skipNonce,
  onWritingStateChange,
  onPageFinishedWriting,
  onReplay,
  onShare,
  shareFeedback,
}: ParchmentPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const onWritingRef = useRef(onWritingStateChange);
  const onFinishedRef = useRef(onPageFinishedWriting);
  onWritingRef.current = onWritingStateChange;
  onFinishedRef.current = onPageFinishedWriting;

  const paragraphWords = useMemo(
    () => page.paragraphs.map((p) => p.split(' ')),
    [page.paragraphs]
  );

  // Immediately complete handwriting animation when SKIP WRITING is clicked
  useEffect(() => {
    if (!isActive || skipNonce === 0) return;
    if (tlRef.current && tlRef.current.isActive()) {
      tlRef.current.progress(1);
    }
  }, [skipNonce, isActive]);

  useEffect(() => {
    if (!isActive || !pageRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const shouldSkipAnimation = alreadyVisited || prefersReducedMotion;

    const ctx = gsap.context(() => {
      const eyebrowEl = pageRef.current?.querySelector('.hw-eyebrow');
      const salutationEl = pageRef.current?.querySelector('.hw-salutation');
      const wordEls = gsap.utils.toArray<HTMLElement>('.hw-word', pageRef.current);
      const cueEl = pageRef.current?.querySelector('.hw-cue');
      const endingEls = gsap.utils.toArray<HTMLElement>('.hw-ending', pageRef.current);
      const sealEl = pageRef.current?.querySelector('.final-wax-emblem');

      if (shouldSkipAnimation) {
        if (eyebrowEl) gsap.set(eyebrowEl, { opacity: 1, y: 0 });
        if (salutationEl) gsap.set(salutationEl, { opacity: 1, y: 0 });
        gsap.set(wordEls, { opacity: 1 });
        if (cueEl) gsap.set(cueEl, { opacity: 1, y: 0 });
        gsap.set(endingEls, { opacity: 1, y: 0 });
        if (sealEl) gsap.set(sealEl, { opacity: 1, scale: 1 });
        onWritingRef.current?.(false);
        onFinishedRef.current?.(page.pageNumber);
        return;
      }

      onWritingRef.current?.(true);

      const tl = gsap.timeline({
        onComplete: () => {
          onWritingRef.current?.(false);
          onFinishedRef.current?.(page.pageNumber);
        },
      });
      tlRef.current = tl;

      if (eyebrowEl) {
        gsap.set(eyebrowEl, { opacity: 0, y: 6 });
        tl.to(eyebrowEl, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });
      }

      if (salutationEl) {
        gsap.set(salutationEl, { opacity: 0, y: 6 });
        tl.to(
          salutationEl,
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          eyebrowEl ? '-=0.25' : undefined
        );
      }

      gsap.set(wordEls, { opacity: 0 });

      // Stable word-by-word ink reveal with natural punctuation pauses
      let cursor = salutationEl ? 0.15 : 0.1;
      wordEls.forEach((wordEl) => {
        const text = wordEl.textContent?.trim() ?? '';
        const endsSentence = /[.!?]$/.test(text);
        const endsClause = /[,;:—–]$/.test(text);

        tl.to(
          wordEl,
          {
            opacity: 1,
            duration: 0.24,
            ease: 'power1.out',
          },
          cursor
        );

        cursor += endsSentence ? 0.16 : endsClause ? 0.095 : 0.048;
      });

      if (cueEl) {
        gsap.set(cueEl, { opacity: 0, y: 6 });
        tl.to(
          cueEl,
          { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' },
          cursor + 0.1
        );
      }

      if (page.isFinalPage) {
        if (sealEl) {
          gsap.set(sealEl, { opacity: 0, scale: 0.65 });
          tl.to(
            sealEl,
            {
              opacity: 1,
              scale: 1,
              duration: 0.55,
              ease: 'back.out(1.7)',
            },
            cursor + 0.08
          );
        }
        if (endingEls.length > 0) {
          gsap.set(endingEls, { opacity: 0, y: 8 });
          tl.to(
            endingEls,
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.12,
              ease: 'power2.out',
            },
            cursor + 0.22
          );
        }
      }
    }, pageRef);

    return () => {
      tlRef.current?.kill();
      tlRef.current = null;
      ctx.revert();
    };
  }, [isActive, alreadyVisited, page.pageNumber, page.isFinalPage]);

  return (
    <div
      ref={pageRef}
      className="parchment-page relative w-full overflow-hidden rounded-[6px] select-none"
    >
      {/* Safe central parchment writing area: clears top/bottom script borders and corner flowers */}
      <div
        className="absolute inset-0 flex flex-col pt-[19.5%] pr-[21%] pb-[19.5%] pl-[14.5%] text-[#3b2820]"
        style={{
          wordBreak: 'normal',
          overflowWrap: 'normal',
          whiteSpace: 'normal',
        }}
      >
        {page.isOpeningPage ? (
          /* PAGE 1: Redesigned Personal Handwritten Opening */
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex max-w-[29ch] flex-col items-center">
              {page.eyebrowHeading && (
                <p className="hw-eyebrow font-serif-editorial mb-3 text-[clamp(0.65rem,1.4vw,0.78rem)] font-semibold tracking-[0.34em] text-[#6d4c3d] uppercase [text-indent:0.34em]">
                  {page.eyebrowHeading}
                </p>
              )}

              <div className="mb-4 h-px w-10 bg-[#7a5846]/35" aria-hidden="true" />

              {page.salutation && (
                <h2 className="hw-salutation font-serif-editorial mb-4 text-[clamp(1.65rem,3.8vw,2.2rem)] leading-tight font-medium italic text-[#2f1f18]">
                  {page.salutation}
                </h2>
              )}

              <div className="flex flex-col gap-3.5">
                {paragraphWords.map((words, pIdx) => (
                  <p
                    key={pIdx}
                    className="font-handwriting text-[clamp(1.06rem,2.3vw,1.28rem)] leading-[1.52] font-medium text-[#3b2820]"
                    style={{ wordBreak: 'normal', overflowWrap: 'normal' }}
                  >
                    {words.map((word, wIdx) => (
                      <span key={wIdx}>
                        <span className="hw-word inline">{word}</span>
                        {wIdx < words.length - 1 ? ' ' : ''}
                      </span>
                    ))}
                  </p>
                ))}
              </div>

              {page.openingClosingCue && (
                <p className="hw-cue font-serif-editorial mt-6 text-[clamp(0.84rem,1.8vw,0.98rem)] tracking-[0.04em] italic text-[#6d4c3d]">
                  {page.openingClosingCue}
                </p>
              )}
            </div>
          </div>
        ) : (
          /* PAGES 2..N: Natural Body Pages & Final Page */
          <div className="flex h-full flex-col justify-between">
            <div className="mx-auto flex w-full max-w-[30ch] flex-col gap-3.5 pt-1">
              {paragraphWords.map((words, pIdx) => (
                <p
                  key={pIdx}
                  className="font-handwriting text-left text-[clamp(1.04rem,2.25vw,1.26rem)] leading-[1.5] font-medium text-[#3b2820]"
                  style={{ wordBreak: 'normal', overflowWrap: 'normal' }}
                >
                  {words.map((word, wIdx) => (
                    <span key={wIdx}>
                      <span className="hw-word inline">{word}</span>
                      {wIdx < words.length - 1 ? ' ' : ''}
                    </span>
                  ))}
                </p>
              ))}
            </div>

            {page.isFinalPage ? (
              <div className="mt-2 flex flex-col items-center border-t border-[#5a3e31]/20 pt-2.5 pl-[10%] text-center sm:pl-[12%]">
                <div className="hw-ending flex flex-col items-center">
                  <p className="font-handwriting text-[clamp(0.98rem,2vw,1.16rem)] text-[#5a3e31]">
                    {page.signatureLabel}
                  </p>
                  <p className="font-script mt-0.5 text-[clamp(1.5rem,3.3vw,2rem)] leading-none text-[#8c2323]">
                    {page.signatureName}
                  </p>
                </div>

                {/* Decorative Wax-Seal / Heart Emblem */}
                <div
                  aria-hidden="true"
                  className="final-wax-emblem my-1.5 flex h-8 w-8 items-center justify-center rounded-full shadow-md sm:h-9 sm:w-9"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #c12b2f 0%, #9b2226 60%, #6d1417 100%)',
                    border: '1.5px solid rgba(255, 226, 214, 0.35)',
                  }}
                >
                  <svg className="h-3.5 w-3.5 fill-[#f5e3d0]" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </div>

                <p className="hw-ending font-serif-editorial max-w-[28ch] text-[clamp(0.76rem,1.65vw,0.9rem)] font-medium italic text-[#4a3228]">
                  “{page.closingQuote}”
                </p>

                <div className="hw-ending mt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={onReplay}
                    className="cursor-pointer rounded-full border border-[#3b2820]/30 bg-[#f6ecd9]/85 px-3 py-1 text-[9.5px] font-semibold tracking-[0.15em] text-[#3b2820] uppercase transition hover:border-[#9b2226] hover:bg-[#9b2226]/10 focus-visible:outline-2 focus-visible:outline-[#9b2226] sm:px-3.5 sm:py-1.5 sm:text-[10.5px]"
                  >
                    REPLAY LETTER
                  </button>
                  <button
                    type="button"
                    onClick={onShare}
                    className="cursor-pointer rounded-full border border-[#9b2226] bg-[#9b2226] px-3 py-1 text-[9.5px] font-semibold tracking-[0.15em] text-[#fdf6eb] uppercase shadow-sm transition hover:bg-[#7d1a1d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b2226] sm:px-3.5 sm:py-1.5 sm:text-[10.5px]"
                  >
                    {shareFeedback || 'SHARE THIS WISH'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-end pt-2">
                <span className="font-serif-editorial text-xs tracking-[0.2em] text-[#5a3e31]/65 italic">
                  — {page.pageNumber} —
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
