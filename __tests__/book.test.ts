import {
  cleanAuthorName,
  cleanSubjects,
  cleanTitle,
  formatAuthors,
  getCoverUrl,
  getDescriptionText,
  MAX_SUBJECTS,
  toBook,
  toBookDetails,
  toYear,
} from '../src/features/books/book';

describe('toBookDetails', () => {
  test('maps a full work (description as plain text)', () => {
    expect(
      toBookDetails(
        {
          title: 'The Lord of the Rings',
          description: '  An epic.  ',
          covers: [14625765, 11658206],
          subjects: ['Fiction', 'Fantasy fiction'],
          first_publish_date: '1954',
          authors: [
            { author: { key: '/authors/OL26320A' } },
            { author: {} },
          ],
        },
        'OL27448W',
      ),
    ).toEqual({
      id: 'OL27448W',
      title: 'The Lord of the Rings',
      description: 'An epic.',
      coverId: 14625765,
      subjects: ['Fiction', 'Fantasy fiction'],
      firstPublishDate: '1954',
      // "/authors/OL26320A" becomes just the ID; the entry without a key is skipped.
      authorIds: ['OL26320A'],
    });
  });

  test('reads a description sent as an object', () => {
    const details = toBookDetails(
      {
        title: 'Pride and Prejudice',
        description: { type: '/type/text', value: 'A novel of manners.' },
      },
      'OL66554W',
    );
    expect(details.description).toBe('A novel of manners.');
  });

  test('gives safe defaults when data is missing', () => {
    expect(toBookDetails({}, 'OL1W')).toEqual({
      id: 'OL1W',
      title: 'Untitled',
      description: null,
      coverId: null,
      subjects: [],
      firstPublishDate: null,
      authorIds: [],
    });
  });

  test('skips -1 ("no cover") and uses the first real cover', () => {
    expect(toBookDetails({ covers: [-1, 42] }, 'OL1W').coverId).toBe(42);
    expect(toBookDetails({ covers: [-1] }, 'OL1W').coverId).toBeNull();
  });
});

describe('toYear', () => {
  test('finds the year in date text', () => {
    expect(toYear('1954')).toBe(1954);
    expect(toYear('October 1, 1954')).toBe(1954);
  });

  test('gives null when there is no year', () => {
    expect(toYear('Unknown')).toBeNull();
    expect(toYear(null)).toBeNull();
    expect(toYear(undefined)).toBeNull();
  });
});

test('getDescriptionText handles text, objects, blanks and missing', () => {
  expect(getDescriptionText('Hello')).toBe('Hello');
  expect(getDescriptionText({ value: ' Hi ' })).toBe('Hi');
  expect(getDescriptionText({ type: '/type/text' })).toBeNull();
  expect(getDescriptionText('   ')).toBeNull();
  expect(getDescriptionText(undefined)).toBeNull();
});

test('cleanSubjects drops tags and duplicates, and keeps at most 10', () => {
  expect(
    cleanSubjects([
      'series:Harry_Potter',
      'Magic',
      'magic',
      ' Wizards ',
      '',
      'nyt:bestseller',
    ]),
  ).toEqual(['Magic', 'Wizards']);

  const many = Array.from({ length: 25 }, (_, i) => `Subject ${i}`);
  expect(cleanSubjects(many)).toHaveLength(MAX_SUBJECTS);
});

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
