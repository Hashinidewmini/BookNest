import {
  cleanAuthorName,
  cleanTitle,
  formatAuthors,
  getCoverUrl,
  toBook,
} from '../src/features/books/book';

describe('toBook', () => {
  test('maps every field and strips "/works/" from the key', () => {
    expect(
      toBook({
        key: '/works/OL27448W',
        title: 'The Lord of the Rings',
        author_name: ['J.R.R. Tolkien'],
        cover_i: 14625765,
        first_publish_year: 1954,
      }),
    ).toEqual({
      id: 'OL27448W',
      title: 'The Lord of the Rings',
      authors: ['J.R.R. Tolkien'],
      coverId: 14625765,
      firstPublishYear: 1954,
    });
  });

  test('uses the English edition title instead of the original title', () => {
    const book = toBook({
      key: '/works/OL498556W',
      title: 'Die Verwandlung',
      author_name: ['Franz Kafka'],
      editions: { docs: [{ title: 'Metamorphosis' }] },
    });
    expect(book.title).toBe('Metamorphosis');
  });

  test('falls back to the work title when there is no edition title', () => {
    const book = toBook({
      key: '/works/OL1W',
      title: 'Dune',
      editions: { docs: [] },
    });
    expect(book.title).toBe('Dune');
  });

  test('cleans author names', () => {
    const book = toBook({
      key: '/works/OL244537W',
      title: 'The Art of War',
      author_name: ['孙武 (Sun Tzu)', '  '],
    });
    expect(book.authors).toEqual(['Sun Tzu']);
  });

  test('gives safe defaults when fields are missing', () => {
    expect(toBook({ key: '/works/OL1W', title: '  ' })).toEqual({
      id: 'OL1W',
      title: 'Untitled',
      authors: [],
      coverId: null,
      firstPublishYear: null,
    });
  });
});

test('cleanTitle removes stray punctuation at the end', () => {
  expect(cleanTitle('Lord of the flies;')).toBe('Lord of the flies');
  expect(cleanTitle('  Emma / ')).toBe('Emma');
  expect(cleanTitle('Dr. No')).toBe('Dr. No');
  expect(cleanTitle(undefined)).toBe('');
});

test('cleanAuthorName keeps the English name in brackets only for non-Latin names', () => {
  expect(cleanAuthorName('孙武 (Sun Tzu)')).toBe('Sun Tzu');
  expect(cleanAuthorName('Jane Austen')).toBe('Jane Austen');
  // Already Latin outside the brackets, so the brackets are kept.
  expect(cleanAuthorName('Homer (poet)')).toBe('Homer (poet)');
});

test('getCoverUrl builds the Open Library covers URL (medium by default)', () => {
  expect(getCoverUrl(123)).toBe('https://covers.openlibrary.org/b/id/123-M.jpg');
  expect(getCoverUrl(123, 'L')).toBe(
    'https://covers.openlibrary.org/b/id/123-L.jpg',
  );
});

test('formatAuthors shows the first author plus how many others', () => {
  expect(formatAuthors([])).toBe('Unknown author');
  expect(formatAuthors(['Jane Austen'])).toBe('Jane Austen');
  expect(formatAuthors(['Will Durant', '讀書新聞社'])).toBe('Will Durant +1 more');
  expect(
    formatAuthors(['Alan Moore', 'Dave Gibbons', 'John Higgins', 'DC Comics']),
  ).toBe('Alan Moore +3 more');
});
