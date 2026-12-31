import type { LetterPayload } from '../types/letter';

export const LETTER_STORAGE_KEY = 'hny2027_letter_content_v1';

export type EditableLetterContent = Omit<LetterPayload, 'recipientName'>;

export const DEFAULT_LETTER_CONTENT: EditableLetterContent = {
  eyebrowHeading: 'A LETTER FOR YOU',
  salutation: 'Dear You,',
  openingParagraphs: [
    'Before another chapter begins, I wanted to leave you a little something...',
    'Not a grand promise, nor a perfect collection of words. Just a little reminder that you deserve beautiful days, genuine smiles, and moments that make your heart feel at home.',
  ],
  openingClosingCue: "Turn the page, there's more...",
  paragraphs: [
    'Look at how far you have come. Every small step, every quiet act of resilience, and every late night brought you here—brick by brick, dream by dream.',
    'In 2027, I wish you unhurried mornings filled with peace, bold beginnings that excite your spirit, and the courage to chase the dreams you keep close to your heart.',
    'May your work feel meaningful, your efforts bear generous fruit, and your days be brightened by laughter, kindness, and unforgettable memories with the people who matter most.',
    'Even when the road ahead feels uncertain, remember how much strength you already carry. You do not have to rush—every chapter unfolds in its own good time.',
    'Here is to fresh starts, gentle grace, and a year that surprises you with quiet joy and lasting fulfillment.',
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
