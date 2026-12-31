import { useState } from 'react';
import {
  DEFAULT_LETTER_CONTENT,
  loadSavedLetterContent,
  resetSavedLetterContent,
  saveLetterContent,
  type EditableLetterContent,
} from '../data/letterContent';

interface AdminDashboardProps {
  onClose: () => void;
  onContentUpdated: () => void;
}

const ADMIN_USER = 'admin';
const ADMIN_PASS = '1243';

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function AdminDashboard({ onClose, onContentUpdated }: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const initial = loadSavedLetterContent();
  const [eyebrowHeading, setEyebrowHeading] = useState(initial.eyebrowHeading);
  const [salutation, setSalutation] = useState(initial.salutation);
  const [openingText, setOpeningText] = useState(initial.openingParagraphs.join('\n\n'));
  const [openingClosingCue, setOpeningClosingCue] = useState(initial.openingClosingCue);
  const [bodyText, setBodyText] = useState(initial.paragraphs.join('\n\n'));
  const [closingQuote, setClosingQuote] = useState(initial.closingQuote);
  const [signatureLabel, setSignatureLabel] = useState(initial.signatureLabel);
  const [signatureName, setSignatureName] = useState(initial.signatureName);
  const [saveMessage, setSaveMessage] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === ADMIN_USER && password === ADMIN_PASS) {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Invalid username or password.');
    }
  };

  const applyContentToForm = (content: EditableLetterContent) => {
    setEyebrowHeading(content.eyebrowHeading);
    setSalutation(content.salutation);
    setOpeningText(content.openingParagraphs.join('\n\n'));
    setOpeningClosingCue(content.openingClosingCue);
    setBodyText(content.paragraphs.join('\n\n'));
    setClosingQuote(content.closingQuote);
    setSignatureLabel(content.signatureLabel);
    setSignatureName(content.signatureName);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const openingParagraphs = splitParagraphs(openingText);
    const paragraphs = splitParagraphs(bodyText);

    const updated: EditableLetterContent = {
      eyebrowHeading: eyebrowHeading.trim() || DEFAULT_LETTER_CONTENT.eyebrowHeading,
      salutation: salutation.trim() || DEFAULT_LETTER_CONTENT.salutation,
      openingParagraphs:
        openingParagraphs.length > 0 ? openingParagraphs : DEFAULT_LETTER_CONTENT.openingParagraphs,
      openingClosingCue:
        openingClosingCue.trim() || DEFAULT_LETTER_CONTENT.openingClosingCue,
      paragraphs: paragraphs.length > 0 ? paragraphs : DEFAULT_LETTER_CONTENT.paragraphs,
      closingQuote: closingQuote.trim() || DEFAULT_LETTER_CONTENT.closingQuote,
      signatureLabel: signatureLabel.trim() || DEFAULT_LETTER_CONTENT.signatureLabel,
      signatureName: signatureName.trim() || DEFAULT_LETTER_CONTENT.signatureName,
    };

    saveLetterContent(updated);
    onContentUpdated();
    setSaveMessage('Letter text saved.');
    window.setTimeout(() => setSaveMessage(''), 2500);
  };

  const handleReset = () => {
    const defaults = resetSavedLetterContent();
    applyContentToForm(defaults);
    onContentUpdated();
    setSaveMessage('Reset to default letter.');
    window.setTimeout(() => setSaveMessage(''), 2500);
  };

  return (
    <div
      className="flex min-h-[100dvh] w-full items-center justify-center p-4 sm:p-6"
      role="region"
      aria-label="Letter Admin Dashboard"
    >
      <div className="w-full max-w-xl rounded-xl border border-white/15 bg-[#110e0c] p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[10px] tracking-[0.28em] text-[#D92B2B] uppercase">Admin</p>
            <h2 className="font-serif-editorial text-2xl font-medium text-white">
              {isAuthenticated ? 'Edit Letter Text' : 'Admin Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-white/20 px-3 py-1 text-xs tracking-wider text-white/75 uppercase transition hover:border-white/50 hover:text-white"
          >
            View Letter
          </button>
        </div>

        {!isAuthenticated ? (
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="admin-username"
                className="mb-1.5 block text-xs tracking-wider text-white/70 uppercase"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D92B2B]"
                placeholder="admin"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs tracking-wider text-white/70 uppercase"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#D92B2B]"
                placeholder="••••"
              />
            </div>

            {authError && (
              <p role="alert" className="text-xs text-red-400">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 cursor-pointer rounded-full bg-[#D92B2B] px-5 py-2.5 text-xs font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-[#b82222]"
            >
              Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                  Page 1 Heading
                </label>
                <input
                  type="text"
                  value={eyebrowHeading}
                  onChange={(e) => setEyebrowHeading(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                  Page 1 Greeting
                </label>
                <input
                  type="text"
                  value={salutation}
                  onChange={(e) => setSalutation(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                Page 1 Opening Message (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={4}
                value={openingText}
                onChange={(e) => setOpeningText(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm leading-relaxed text-white outline-none focus:border-[#D92B2B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                Page 1 Closing Cue
              </label>
              <input
                type="text"
                value={openingClosingCue}
                onChange={(e) => setOpeningClosingCue(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                Main Letter Pages (separate paragraphs with a blank line)
              </label>
              <textarea
                rows={7}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm leading-relaxed text-white outline-none focus:border-[#D92B2B]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                Final Page Quote
              </label>
              <input
                type="text"
                value={closingQuote}
                onChange={(e) => setClosingQuote(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                  Signature Label
                </label>
                <input
                  type="text"
                  value={signatureLabel}
                  onChange={(e) => setSignatureLabel(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] tracking-wider text-white/65 uppercase">
                  Signature Name
                </label>
                <input
                  type="text"
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-[#D92B2B]"
                />
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="cursor-pointer rounded-full border border-white/20 px-4 py-2 text-[11px] tracking-[0.14em] text-white/75 uppercase transition hover:border-white/50 hover:text-white"
                >
                  Reset Default
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAuthenticated(false);
                    setPassword('');
                  }}
                  className="cursor-pointer rounded-full border border-white/15 px-4 py-2 text-[11px] tracking-[0.14em] text-white/55 uppercase transition hover:text-white"
                >
                  Log Out
                </button>
              </div>

              <div className="flex items-center gap-3">
                {saveMessage && <span className="text-xs text-emerald-400">{saveMessage}</span>}
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#D92B2B] px-5 py-2 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#b82222]"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
