import type { LetterPageData, LetterPayload } from '../types/letter';

interface PaginateOptions {
  /** Max approximate character weight per standard page */
  maxCharsPerPage?: number;
  /** Max paragraphs per standard page */
  maxParagraphsPerPage?: number;
}

/**
 * Dynamically distributes published letter content across pages:
 * - Page 1: Dedicated personal opening page (eyebrow, greeting, opening message, closing cue)
 * - Pages 2..N: Body paragraphs distributed cleanly within parchment capacity
 * - Final Page: Balanced to leave room for signature, wax-seal heart, quote, and actions
 */
export function paginateLetter(
  payload: LetterPayload,
  options: PaginateOptions = {}
): LetterPageData[] {
  const maxCharsPerPage = options.maxCharsPerPage ?? 335;
  const maxParagraphsPerPage = options.maxParagraphsPerPage ?? 2;

  const rawBodyPages: Array<{ paragraphs: string[] }> = [];
  let currentParagraphs: string[] = [];
  let currentChars = 0;

  payload.paragraphs.forEach((paragraph, index) => {
    const projectedChars = currentChars + paragraph.length;
    const exceedsCapacity =
      currentParagraphs.length > 0 &&
      (projectedChars > maxCharsPerPage || currentParagraphs.length >= maxParagraphsPerPage);

    if (exceedsCapacity) {
      rawBodyPages.push({ paragraphs: currentParagraphs });
      currentParagraphs = [paragraph];
      currentChars = paragraph.length;
    } else {
      currentParagraphs.push(paragraph);
      currentChars = projectedChars;
    }

    if (index === payload.paragraphs.length - 1 && currentParagraphs.length > 0) {
      rawBodyPages.push({ paragraphs: currentParagraphs });
    }
  });

  // Ensure the final page has plenty of room for signature, wax seal, quote, and buttons
  const lastRaw = rawBodyPages[rawBodyPages.length - 1];
  if (lastRaw && lastRaw.paragraphs.length > 1) {
    const lastWeight = lastRaw.paragraphs.reduce((sum, p) => sum + p.length, 0);
    if (lastWeight > 180) {
      const movedParagraph = lastRaw.paragraphs.pop()!;
      rawBodyPages.push({ paragraphs: [movedParagraph] });
    }
  }

  const totalPages = 1 + rawBodyPages.length;

  const openingPage: LetterPageData = {
    pageNumber: 1,
    totalPages,
    isOpeningPage: true,
    eyebrowHeading: payload.eyebrowHeading,
    salutation: payload.salutation,
    paragraphs: payload.openingParagraphs,
    openingClosingCue: payload.openingClosingCue,
    isFinalPage: totalPages === 1,
  };

  const bodyPages: LetterPageData[] = rawBodyPages.map((page, idx) => {
    const pageNumber = idx + 2;
    const isFinalPage = pageNumber === totalPages;
    return {
      pageNumber,
      totalPages,
      paragraphs: page.paragraphs,
      isFinalPage,
      closingQuote: isFinalPage ? payload.closingQuote : undefined,
      signatureLabel: isFinalPage ? payload.signatureLabel : undefined,
      signatureName: isFinalPage ? payload.signatureName : undefined,
    };
  });

  return [openingPage, ...bodyPages];
}
