import type { LetterPayload } from '../types/letter';

export const LETTER_STORAGE_KEY = 'hny2027_letter_content_v2';

export type EditableLetterContent = Omit<LetterPayload, 'recipientName'>;

export const DEFAULT_LETTER_CONTENT: EditableLetterContent = {
  eyebrowHeading: 'A LETTER FOR YOU',
  salutation: 'Dear Maria,',
  openingParagraphs: [
    'Before another chapter begins, I wanted to leave you a little something...',
    'You are amazing and such a kind soul. I am truly happy and lucky to have met someone like you—and I just wanted to remind you how deeply appreciated you are.',
  ],
  openingClosingCue: "Turn the page, there's more...",
  paragraphs: [
    'Meeting you has been one of the brightest parts of my year. Your warmth, gentleness, and the quiet kindness you carry make every moment around you feel lighter and more meaningful.',
    'In 2027, I wish you unhurried mornings filled with peace, genuine smiles that stay with you all day, and every happiness your heart has been hoping for.',
    'May your dreams unfold effortlessly, may your kindness return to you tenfold, and may this new year bring you unforgettable memories and people who cherish you just as you are.',
    'Never forget how rare and wonderful your spirit is. Here is to fresh starts, gentle grace, and a 2027 that treats you as wonderfully as you deserve.',
  ],
  closingQuote: 'May your 2027 be a beautiful story worth remembering.',
  signatureLabel: 'With warmth & gratitude,',
  signatureName: 'Happy New Year 2027',
};

export function loadSavedLetterContent(): EditableLetterContent {
  if (typeof window === 'undefined') return DEFAULT_LETTER_CONTENT;
  try {
    const raw = window.localStorage.getItem(LETTER_STORAGE_KEY);
    if (!raw) return DEFAULT_LETTER_CONTENT;
    const parsed = JSON.parse(raw) as Partial<EditableLetterContent>;
    return {
      eyebrowHeading: parsed.eyebrowHeading?.trim() || DEFAULT_LETTER_CONTENT.eyebrowHeading,
      salutation: parsed.salutation?.trim() || DEFAULT_LETTER_CONTENT.salutation,
      openingParagraphs:
        Array.isArray(parsed.openingParagraphs) && parsed.openingParagraphs.length > 0
          ? parsed.openingParagraphs
          : DEFAULT_LETTER_CONTENT.openingParagraphs,
      openingClosingCue:
        parsed.openingClosingCue?.trim() || DEFAULT_LETTER_CONTENT.openingClosingCue,
      paragraphs:
        Array.isArray(parsed.paragraphs) && parsed.paragraphs.length > 0
          ? parsed.paragraphs
          : DEFAULT_LETTER_CONTENT.paragraphs,
      closingQuote: parsed.closingQuote?.trim() || DEFAULT_LETTER_CONTENT.closingQuote,
      signatureLabel: parsed.signatureLabel?.trim() || DEFAULT_LETTER_CONTENT.signatureLabel,
      signatureName: parsed.signatureName?.trim() || DEFAULT_LETTER_CONTENT.signatureName,
    };
  } catch {
    return DEFAULT_LETTER_CONTENT;
  }
}

export function saveLetterContent(content: EditableLetterContent): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LETTER_STORAGE_KEY, JSON.stringify(content));
}

export function resetSavedLetterContent(): EditableLetterContent {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(LETTER_STORAGE_KEY);
  }
  return DEFAULT_LETTER_CONTENT;
}

export function getRecipientFromUrl(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('to')?.trim() ?? '';
  return raw.slice(0, 40);
}

export function createLetterPayload(recipientName?: string): LetterPayload {
  const saved = loadSavedLetterContent();
  const cleanName = recipientName?.trim();
  const salutation = cleanName ? `Dear ${cleanName},` : saved.salutation;

  return {
    recipientName: cleanName || '',
    ...saved,
    salutation,
  };
}
