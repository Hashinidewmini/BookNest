import { DEFAULT_SEARCH, type SearchArgs } from './booksApi';

/** The subject filter chips. `value` is Open Library's subject name. */
export const SUBJECTS = [
  { label: 'Fiction', value: 'fiction' },
  { label: 'Fantasy', value: 'fantasy' },
  { label: 'Science', value: 'science' },
  { label: 'History', value: 'history' },
  { label: 'Romance', value: 'romance' },
  { label: 'Biography', value: 'biography' },
] as const;

export type Subject = (typeof SUBJECTS)[number]['value'];

/** Shorter queries aren't sent: one letter matches far too much to be useful. */
export const MIN_QUERY_LENGTH = 2;

/** How long the user must pause typing before we search. */
export const SEARCH_DEBOUNCE_MS = 400;

/**
 * Combines the typed text and the chosen subject into one search.
 * Returns `null` when nothing should be sent (text too short).
 *
 * - no text, no subject   → the default most-read classics
 * - no text, subject      → most-read books in that subject
 * - text (± subject)      → best matches for the text (inside that subject)
 */
export function buildSearchArgs(
  text: string,
  subject: Subject | null,
): SearchArgs | null {
  const query = text.trim();

  if (query.length > 0 && query.length < MIN_QUERY_LENGTH) {
    return null;
  }

  if (query.length === 0) {
    return subject
      ? { query: `subject:${subject}`, sort: 'readinglog' }
      : DEFAULT_SEARCH;
  }

  return { query: subject ? `${query} subject:${subject}` : query };
}

/** The title of the "no results" state, e.g. `No books match "dragon" in Fantasy`. */
export function noResultsTitle(text: string, subjectLabel?: string): string {
  const query = text.trim();
  if (!query) {
    return subjectLabel ? `No ${subjectLabel} books found` : 'No books found';
  }
  const inSubject = subjectLabel ? ` in ${subjectLabel}` : '';
  return `No books match "${query}"${inSubject}`;
}
