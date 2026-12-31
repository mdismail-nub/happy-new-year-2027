import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { LetterPageData } from '../types/letter';
import { ParchmentPage } from './ParchmentPage';

interface LetterBookProps {
  pages: LetterPageData[];
  recipientName?: string;
  onReplay: () => void;
}

/**
 * Vintage 3D Multi-Page Book with:
 * - GSAP + CSS 3D page-turn animation (Next & Previous)
 * - Turn-lock to prevent animation conflicts
 * - Handwriting animation + Skip Writing + Visited-page memory
 * - Keyboard ArrowLeft / ArrowRight & mobile touch swipe navigation
 */
export function LetterBook({ pages, recipientName, onReplay }: LetterBookProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [turningInfo, setTurningInfo] = useState<{
    fromIndex: number;
    toIndex: number;
    direction: 'next' | 'prev';
  } | null>(null);
  const [visitedPages, setVisitedPages] = useState<Set<number>>(() => new Set());
  const [isWriting, setIsWriting] = useState(false);
  const [skipNonce, setSkipNonce] = useState(0);
  const [shareFeedback, setShareFeedback] = useState('');

  const bookWrapRef = useRef<HTMLDivElement>(null);
  const turningLeafRef = useRef<HTMLDivElement>(null);
  const turningShadowRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isTurning = turningInfo !== null;
  const totalPages = pages.length;

  // Entrance fade-in for the vintage book
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !bookWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bookWrapRef.current,
        { opacity: 0, y: 26, scale: 0.95, rotateX: 5 },
        { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 0.88, ease: 'power3.out' }
      );
    }, bookWrapRef);

    return () => ctx.revert();
  }, []);

  const handlePageFinishedWriting = useCallback((pageNumber: number) => {
    setVisitedPages((prev) => {
      if (prev.has(pageNumber)) return prev;
      const next = new Set(prev);
      next.add(pageNumber);
      return next;
    });
  }, []);

  const turnPage = useCallback(
    (direction: 'next' | 'prev') => {
      if (isTurning) return;
      const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
      if (targetIndex < 0 || targetIndex >= totalPages) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setCurrentIndex(targetIndex);
        return;
      }

      setTurningInfo({ fromIndex: currentIndex, toIndex: targetIndex, direction });
    },
    [currentIndex, isTurning, totalPages]
  );

  // Execute realistic 3D GSAP page-turn when turningInfo is set
  useEffect(() => {
    if (!turningInfo || !turningLeafRef.current) return;

    const leaf = turningLeafRef.current;
    const shadow = turningShadowRef.current;
    const isNext = turningInfo.direction === 'next';

    const ctx = gsap.context(() => {
      if (isNext) {
        // Turn current page from 0deg -> -168deg around left spine with natural paper flex
        gsap.set(leaf, {
          transformOrigin: 'left center',
          rotateY: 0,
          rotateX: 0,
          skewY: 0,
          scaleX: 1,
          opacity: 1,
        });
        if (shadow) gsap.set(shadow, { opacity: 0 });

        const tl = gsap.timeline({
          onComplete: () => {
            setCurrentIndex(turningInfo.toIndex);
            setTurningInfo(null);
          },
        });

        tl.to(leaf, {
          rotateY: -88,
          rotateX: 1.8,
          skewY: -2.4,
          scaleX: 0.96,
          duration: 0.42,
          ease: 'power2.in',
        })
          .to(leaf, {
            rotateY: -168,
            rotateX: 0,
            skewY: -1.4,
            scaleX: 1,
            opacity: 0,
            duration: 0.44,
            ease: 'power2.out',
          });

        if (bookWrapRef.current) {
          tl.to(
            bookWrapRef.current,
            {
              scale: 1.012,
              duration: 0.42,
              yoyo: true,
              repeat: 1,
              ease: 'sine.inOut',
            },
            0
          );
        }

        if (shadow) {
          tl.to(
            shadow,
            {
              opacity: 0.52,
              duration: 0.42,
              yoyo: true,
              repeat: 1,
              ease: 'sine.inOut',
            },
            0
          );
        }
      } else {
        // Reverse page-turn: bring previous page back from -168deg -> 0deg with paper flex
        gsap.set(leaf, {
          transformOrigin: 'left center',
          rotateY: -168,
          rotateX: 0,
          skewY: -1.4,
          scaleX: 1,
          opacity: 0.15,
        });
        if (shadow) gsap.set(shadow, { opacity: 0.45 });

        const tl = gsap.timeline({
          onComplete: () => {
            setCurrentIndex(turningInfo.toIndex);
            setTurningInfo(null);
          },
        });

        tl.to(leaf, {
          rotateY: -82,
          rotateX: 1.8,
          skewY: -2.2,
          scaleX: 0.96,
          opacity: 0.85,
          duration: 0.42,
          ease: 'power2.in',
        }).to(leaf, {
          rotateY: 0,
          rotateX: 0,
          skewY: 0,
          scaleX: 1,
          opacity: 1,
          duration: 0.44,
          ease: 'power2.out',
        });

        if (bookWrapRef.current) {
          tl.to(
            bookWrapRef.current,
            {
              scale: 1.012,
              duration: 0.42,
              yoyo: true,
              repeat: 1,
              ease: 'sine.inOut',
            },
            0
          );
        }

        if (shadow) {
          tl.to(
            shadow,
            {
              opacity: 0,
              duration: 0.82,
              ease: 'power2.out',
            },
            0
          );
        }
      }
    });

    return () => ctx.revert();
  }, [turningInfo]);

  // Keyboard ArrowLeft / ArrowRight navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnPage('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnPage('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [turnPage]);

  // Mobile Touch / Swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) turnPage('next');
      else turnPage('prev');
    }
  };

  const handleShare = async () => {
    const url = new URL(window.location.href);
    if (recipientName) {
      url.searchParams.set('to', recipientName);
    }
    const shareUrl = url.toString();
    const shareData = {
      title: 'Happy New Year 2027 — A Letter For You',
      text: 'May your 2027 be a beautiful story worth remembering.',
      url: shareUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareFeedback('SHARED!');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback('LINK COPIED!');
      } else {
        setShareFeedback('READY TO SHARE');
      }
    } catch {
      // User cancelled native share or clipboard unavailable; try clipboard fallback
      try {
        await navigator.clipboard.writeText(shareUrl);
        setShareFeedback('LINK COPIED!');
      } catch {
        setShareFeedback('COPIED URL');
      }
    }

    window.setTimeout(() => setShareFeedback(''), 2600);
  };

  // Underlying page is the destination when turning forward, or current when turning backward
  const basePageIndex =
    turningInfo?.direction === 'next' ? turningInfo.toIndex : currentIndex;
  const basePage = pages[basePageIndex];

  const leafPage =
    turningInfo !== null
      ? turningInfo.direction === 'next'
        ? pages[turningInfo.fromIndex]
        : pages[turningInfo.toIndex]
      : null;

  return (
    <section
      ref={bookWrapRef}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-5"
      aria-label="Vintage New Year Letter"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Subtle Book Spine & 3D Stage */}
      <div className="book-perspective relative w-full max-w-[390px] sm:max-w-[430px]">
        {/* Decorative Vintage Book Backing / Cover Edge */}
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-[10px] border border-[#5a4232]/40 bg-gradient-to-br from-[#2a1d15] via-[#1c130e] to-[#120c08] shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:-inset-3"
        />

        {/* Subtle Left Book Spine Shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-[15] w-4 rounded-l-[6px] bg-gradient-to-r from-black/30 to-transparent"
        />

        {/* Base Visible Page */}
        <div className="relative z-[5]">
          <ParchmentPage
            key={`base-${basePage.pageNumber}`}
            page={basePage}
            isActive={!isTurning}
            alreadyVisited={visitedPages.has(basePage.pageNumber)}
            skipNonce={skipNonce}
            onWritingStateChange={setIsWriting}
            onPageFinishedWriting={handlePageFinishedWriting}
            onReplay={onReplay}
            onShare={handleShare}
            shareFeedback={shareFeedback}
          />
        </div>

        {/* 3D Turning Page Overlay */}
        {turningInfo && leafPage && (
          <div
            ref={turningLeafRef}
            aria-hidden="true"
            className="preserve-3d pointer-events-none absolute inset-0 z-[20]"
          >
            <ParchmentPage
              page={leafPage}
              isActive={false}
              alreadyVisited={true}
              skipNonce={0}
            />
            <div
              ref={turningShadowRef}
              className="pointer-events-none absolute inset-0 rounded-[6px] bg-gradient-to-l from-black/45 via-black/15 to-transparent opacity-0"
            />
          </div>
        )}
      </div>

      {/* Navigation & Writing Controls */}
      <nav
        aria-label="Letter page navigation"
        className="relative z-20 mt-4 flex w-full max-w-[430px] flex-col items-center gap-2.5"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => turnPage('prev')}
            disabled={currentIndex === 0 || isTurning}
            className="inline-flex min-w-[104px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e5d5bc]/25 bg-black/35 px-4 py-2 text-xs font-medium tracking-[0.14em] text-[#f2e6d3] uppercase backdrop-blur-sm transition hover:border-[#e5d5bc]/60 hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-[#D92B2B] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span aria-hidden="true">←</span>
            <span>Previous</span>
          </button>

          <span
            className="font-serif-editorial text-sm tracking-[0.22em] text-[#e5d5bc]/85"
            aria-live="polite"
          >
            {currentIndex + 1} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => turnPage('next')}
            disabled={currentIndex >= totalPages - 1 || isTurning}
            className="inline-flex min-w-[104px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#e5d5bc]/25 bg-black/35 px-4 py-2 text-xs font-medium tracking-[0.14em] text-[#f2e6d3] uppercase backdrop-blur-sm transition hover:border-[#e5d5bc]/60 hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-[#D92B2B] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <span>Next</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Skip Writing + Subtle Hint */}
        <div className="flex min-h-[28px] items-center justify-center">
          {isWriting && !isTurning ? (
            <button
              type="button"
              onClick={() => setSkipNonce((n) => n + 1)}
              className="cursor-pointer rounded-full border border-[#e5d5bc]/20 px-3.5 py-1 text-[10px] font-medium tracking-[0.2em] text-[#e5d5bc]/75 uppercase transition hover:border-[#e5d5bc]/50 hover:text-white focus-visible:outline-2 focus-visible:outline-[#D92B2B]"
            >
              SKIP WRITING
            </button>
          ) : (
            <p className="text-[11px] tracking-[0.12em] text-[#e5d5bc]/45">
              Use arrow keys or swipe to turn pages
            </p>
          )}
        </div>
      </nav>
    </section>
  );
}
