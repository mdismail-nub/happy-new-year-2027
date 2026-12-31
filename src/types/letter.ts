export type ExperienceScene = 'intro' | 'envelope' | 'letter';

export interface LetterPayload {
  recipientName: string;
  eyebrowHeading: string;
  salutation: string;
  openingParagraphs: string[];
  openingClosingCue: string;
  paragraphs: string[];
  closingQuote: string;
  signatureLabel: string;
  signatureName: string;
}

export interface LetterPageData {
  pageNumber: number;
  totalPages: number;
  isOpeningPage?: boolean;
  eyebrowHeading?: string;
  salutation?: string;
  paragraphs: string[];
  openingClosingCue?: string;
  isFinalPage: boolean;
  closingQuote?: string;
  signatureLabel?: string;
  signatureName?: string;
}
