import type { BookSearchDoc, WorkResponse } from './booksApi';

/**
 * A book the way the app uses it: clean names, no Open Library quirks.
 * Screens and components only ever see this type, never the raw API data.
 */
export type Book = {
  /** Open Library work ID, e.g. "OL27448W". This is what Details needs. */
  id: string;
  title: string;
  /** Empty when Open Library doesn't know the author. */
  authors: string[];
  /** Used to build the cover image URL. `null` when there is no cover. */
  coverId: number | null;
  firstPublishYear: number | null;
};

/** Everything the Details screen shows about one book. */
export type BookDetails = {
  id: string;
  title: string;
  /** `null` when Open Library has no description. */
  description: string | null;
  coverId: number | null;
  /** Cleaned and shortened list (see `cleanSubjects`). */
  subjects: string[];
  /** Free text such as "1954" or "October 1, 1954". */
  firstPublishDate: string | null;
  /** Open Library author IDs, e.g. ["OL26320A"]. Names need another request. */
  authorIds: string[];
};

export type CoverSize = 'S' | 'M' | 'L';

/** At most this many subject chips on the Details screen. */
export const MAX_SUBJECTS = 10;

/** Turns the raw work JSON into `BookDetails`. Missing fields get safe defaults. */
export function toBookDetails(work: WorkResponse, id: string): BookDetails {
  return {
    id,
    title: cleanTitle(work.title) || 'Untitled',
    description: getDescriptionText(work.description),
    // Open Library sometimes lists -1 for "no cover", so take the first real ID.
    coverId: work.covers?.find(coverId => coverId > 0) ?? null,
    subjects: cleanSubjects(work.subjects ?? []),
    firstPublishDate: work.first_publish_date?.trim() || null,
    // "/authors/OL26320A" → "OL26320A"; entries without a key are skipped.
    authorIds: (work.authors ?? [])
      .map(entry => entry.author?.key?.replace('/authors/', '') ?? '')
      .filter(Boolean),
  };
}

/** The first 4-digit year in a date text: "October 1, 1954" → 1954. */
export function toYear(date: string | null | undefined): number | null {
  const match = date ? /\d{4}/.exec(date) : null;
  return match ? Number(match[0]) : null;
}

/**
 * Open Library sends the description either as plain text,
 * or as an object like `{ type: '/type/text', value: '...' }`.
 * This returns the text in both cases, or `null` if there isn't any.
 */
export function getDescriptionText(
  description: WorkResponse['description'],
): string | null {
  const text =
    typeof description === 'string' ? description : description?.value;
  return text?.trim() || null;
}

/**
 * Subjects are long and messy (up to 100+, mixed languages, tags such as
 * "series:Harry_Potter"). Keep real subjects only, drop duplicates that differ
 * only in upper/lower case, and keep the first `MAX_SUBJECTS`.
 */
export function cleanSubjects(subjects: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of subjects) {
    const subject = raw.trim();
    const key = subject.toLowerCase();
    if (!subject || subject.includes(':') || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(subject);
    if (result.length === MAX_SUBJECTS) {
      break;
    }
  }
  return result;
}

/** Turns one raw search result into a `Book`. Missing fields get safe defaults. */
export function toBook(doc: BookSearchDoc): Book {
  // Prefer the English edition's title ("Metamorphosis") over the work's
  // original title ("Die Verwandlung"). Fall back to the work title if needed.
  const editionTitle = doc.editions?.docs?.[0]?.title;

  return {
    // "/works/OL27448W" → "OL27448W"
    id: doc.key.replace('/works/', ''),
    title: cleanTitle(editionTitle) || cleanTitle(doc.title) || 'Untitled',
    authors: (doc.author_name ?? []).map(cleanAuthorName).filter(Boolean),
    coverId: doc.cover_i ?? null,
    firstPublishYear: doc.first_publish_year ?? null,
  };
}

/** Trims spaces and stray library punctuation at the end ("Lord of the flies;" → "Lord of the flies"). */
export function cleanTitle(title: string | undefined): string {
  return (title ?? '').trim().replace(/[\s;:/,]+$/, '');
}

/**
 * Some names come in their own script with an English name in brackets,
 * e.g. "孙武 (Sun Tzu)". In that case we show only "Sun Tzu".
 * Names already in Latin letters ("Jane Austen") stay as they are.
 */
export function cleanAuthorName(name: string): string {
  const trimmed = name.trim();
  const match = /^([^(]*)\(([^)]*)\)$/.exec(trimmed);
  if (match) {
    const outside = match[1] ?? '';
    const inside = match[2] ?? '';
    const hasLatin = (text: string) => /[A-Za-z]/.test(text);
    if (!hasLatin(outside) && hasLatin(inside)) {
      return inside.trim();
    }
  }
  return trimmed;
}

/** The image URL for a cover. M (medium) fits a list card. */
export function getCoverUrl(coverId: number, size: CoverSize = 'M'): string {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

/**
 * The main author, plus how many others: "Alan Moore +3 more".
 * Open Library's later names are often illustrators, translators or even
 * publishers, so only the first one is shown by name.
 */
export function formatAuthors(authors: string[]): string {
  const [first, ...others] = authors;
  if (!first) {
    return 'Unknown author';
  }
  return others.length > 0 ? `${first} +${others.length} more` : first;
}
