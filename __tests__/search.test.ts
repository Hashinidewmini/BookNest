import { DEFAULT_SEARCH } from '../src/features/books/booksApi';
import { buildSearchArgs, noResultsTitle } from '../src/features/books/search';

describe('buildSearchArgs', () => {
  test('skips text shorter than 2 letters (with or without a subject)', () => {
    expect(buildSearchArgs('d', null)).toBeNull();
    expect(buildSearchArgs(' d ', 'fantasy')).toBeNull();
  });

  test('no text and no subject gives the default classics list', () => {
    expect(buildSearchArgs('', null)).toEqual(DEFAULT_SEARCH);
    expect(buildSearchArgs('   ', null)).toEqual(DEFAULT_SEARCH);
  });

  test('a subject alone gives the most-read books in that subject', () => {
    expect(buildSearchArgs('', 'fantasy')).toEqual({
      query: 'subject:fantasy',
      sort: 'readinglog',
    });
  });

  test('text alone is searched by best match (no sort)', () => {
    expect(buildSearchArgs('  dragon ', null)).toEqual({ query: 'dragon' });
  });

  test('text and a subject are combined into one query', () => {
    expect(buildSearchArgs('dragon', 'fantasy')).toEqual({
      query: 'dragon subject:fantasy',
    });
  });
});

test('noResultsTitle names the text and subject', () => {
  expect(noResultsTitle('dragon', 'Fantasy')).toBe(
    'No books match "dragon" in Fantasy',
  );
  expect(noResultsTitle(' dragon ')).toBe('No books match "dragon"');
  expect(noResultsTitle('', 'Fantasy')).toBe('No Fantasy books found');
  expect(noResultsTitle('')).toBe('No books found');
});
