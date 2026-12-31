import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AtmosphereCanvas } from './components/AtmosphereCanvas';
import { EnvelopeScene } from './components/EnvelopeScene';
import { IntroScene } from './components/IntroScene';
import { LetterBook } from './components/LetterBook';
import { createLetterPayload, getRecipientFromUrl } from './data/letterContent';
import type { ExperienceScene } from './types/letter';
import { paginateLetter } from './utils/paginateLetter';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/admin';
}

export function App() {
  const [scene, setScene] = useState<ExperienceScene>('intro');
  const [celebrateBurst, setCelebrateBurst] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [letterVersion, setLetterVersion] = useState(0);
  const [isAdminPage, setIsAdminPage] = useState<boolean>(isAdminRoute);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminPage(isAdminRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const recipientName = useMemo(() => getRecipientFromUrl(), []);
  const letterPayload = useMemo(
    () => createLetterPayload(recipientName),
    [recipientName, letterVersion]
  );
  const pages = useMemo(() => paginateLetter(letterPayload), [letterPayload]);

  const handleOpenLetter = useCallback(() => {
    setScene('envelope');
  }, []);

  const handleEnvelopeComplete = useCallback(() => {
    setScene('letter');
  }, []);

  const handleReplay = useCallback(() => {
    setCelebrateBurst(false);
    setSessionKey((k) => k + 1);
    setScene('intro');
  }, []);

  const handleCloseAdmin = useCallback(() => {
    window.history.pushState(null, '', '/');
    setIsAdminPage(false);
  }, []);

  if (isAdminPage) {
    return (
      <main className="min-h-[100dvh] w-full bg-[#090807] text-white">
        <AdminDashboard
          onClose={handleCloseAdmin}
          onContentUpdated={() => setLetterVersion((v) => v + 1)}
        />
      </main>
    );
  }

  const isVintageMood = scene === 'envelope' || scene === 'letter';

  return (
    <main
      className="relative min-h-[100dvh] w-full overflow-x-hidden transition-colors duration-1000"
      style={{
        backgroundColor: isVintageMood ? '#160f0b' : '#000000',
      }}
    >
      {/* Stylish welcoming ambient backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ${
          isVintageMood ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(217, 43, 43, 0.08) 0%, rgba(160, 110, 60, 0.04) 28%, rgba(0, 0, 0, 0) 64%)',
        }}
      />

      {/* Warm candlelit evening atmosphere during vintage envelope & letter scenes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ${
          isVintageMood ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: [
            'radial-gradient(circle at 50% 42%, rgba(232, 180, 118, 0.22) 0%, rgba(155, 96, 52, 0.11) 34%, rgba(22, 15, 11, 0) 68%)',
            'radial-gradient(circle at 18% 20%, rgba(217, 130, 82, 0.12) 0%, transparent 45%)',
            'radial-gradient(circle at 82% 78%, rgba(185, 72, 62, 0.11) 0%, transparent 48%)',
            'radial-gradient(ellipse at 50% 50%, transparent 42%, rgba(8, 5, 4, 0.88) 100%)',
          ].join(', '),
        }}
      />

      {/* Subtle warm editorial corner glow accent in vintage scenes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-4 z-0 rounded-2xl border transition-opacity duration-1000 sm:inset-6 ${
          isVintageMood ? 'border-[#e6c79c]/10 opacity-100' : 'border-transparent opacity-0'
        }`}
      />

      {/* Lightweight Three.js atmospheric particles */}
      <AtmosphereCanvas sceneMode={scene} celebrateBurst={celebrateBurst} />

      {scene === 'intro' && (
        <IntroScene
          key={`intro-${sessionKey}`}
          onOpenLetter={handleOpenLetter}
          onYearTransformed={() => setCelebrateBurst(true)}
        />
      )}

      {scene === 'envelope' && (
        <EnvelopeScene
          key={`envelope-${sessionKey}`}
          recipientName={letterPayload.recipientName}
          onComplete={handleEnvelopeComplete}
        />
      )}

      {scene === 'letter' && (
        <LetterBook
          key={`letter-${sessionKey}-${letterVersion}`}
          pages={pages}
          recipientName={letterPayload.recipientName}
          onReplay={handleReplay}
        />
      )}
    </main>
  );
}

export default App;
