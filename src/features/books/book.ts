import type { BookSearchDoc } from './booksApi';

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

export type CoverSize = 'S' | 'M' | 'L';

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
