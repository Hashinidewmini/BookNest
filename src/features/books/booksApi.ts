import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { type Book, type BookDetails, toBook, toBookDetails } from './book';

/**
 * One book in Open Library's search results.
 * Open Library leaves out fields it doesn't know, so most are optional.
 */
export type BookSearchDoc = {
  key: string; // e.g. "/works/OL45804W"
  /** The work's original title, which may not be English (e.g. "Die Verwandlung"). */
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  /** The best-matching edition for `lang` (e.g. the English "Metamorphosis"). */
  editions?: { docs?: { title?: string }[] };
};

export type BookSearchResponse = {
  numFound: number;
  docs: BookSearchDoc[];
};

/**
 * One work from https://openlibrary.org/works/{id}.json (only the fields we use).
 * `description` is sometimes plain text and sometimes an object with the text
 * in `value`, so both shapes are allowed here.
 */
export type WorkResponse = {
  title?: string;
  description?: string | { type?: string; value?: string };
  /** Cover IDs. Open Library sometimes includes -1 for "no cover". */
  covers?: number[];
  subjects?: string[];
  /** Free text, e.g. "1954" or "October 1, 1954". */
  first_publish_date?: string;
  /** Links to the authors, e.g. `[{ author: { key: '/authors/OL26320A' } }]`. */
  authors?: { author?: { key?: string } }[];
};

/** One author from https://openlibrary.org/authors/{id}.json (only `name`). */
export type AuthorResponse = {
  name?: string;
};

/** Orders Open Library can sort by. `readinglog` = most read by its users. */
export type SearchSort = 'readinglog' | 'rating' | 'new';

/** What `searchBooks` needs. Without `sort`, results come by relevance. */
export type SearchArgs = {
  query: string;
  sort?: SearchSort;
};

// Only ask for the fields we show, so the response stays small.
// `editions.title` gives the English edition's title (see `lang` below).
const SEARCH_FIELDS =
  'key,title,author_name,cover_i,first_publish_year,editions,editions.title';
const SEARCH_LIMIT = '20';
// Prefer English editions, so titles show in English where one exists.
const SEARCH_LANGUAGE = 'en';

/**
 * What Home shows before the user searches: the most-read classics.
 * Sorting by reading log gives famous books (1984, Pride and Prejudice)
 * instead of the odd results that relevance order gave.
 */
export const DEFAULT_SEARCH: SearchArgs = {
  query: 'subject:classics',
  sort: 'readinglog',
};

/**
 * All calls to the Open Library API (https://openlibrary.org).
 */
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: builder => ({
    // A "query" reads data. It runs as soon as a screen uses the hook, and the
    // result is cached: searching the same text again doesn't refetch.
    // `transformResponse` reshapes the raw reply once, here in the API layer,
    // so screens get clean `Book` objects and never see Open Library's format.
    searchBooks: builder.query<Book[], SearchArgs>({
      query: ({ query, sort }) => {
        const params = new URLSearchParams({
          q: query,
          fields: SEARCH_FIELDS,
          limit: SEARCH_LIMIT,
          lang: SEARCH_LANGUAGE,
        });
        if (sort) {
          params.set('sort', sort);
        }
        return `/search.json?${params.toString()}`;
      },
      transformResponse: (response: BookSearchResponse) =>
        response.docs.map(toBook),
    }),
    // One book's full details. The argument is the work ID, e.g. "OL27448W".
    // `transformResponse` also receives that argument (3rd parameter),
    // so the clean `BookDetails` can carry its own ID.
    getWork: builder.query<BookDetails, string>({
      query: workId => `/works/${encodeURIComponent(workId)}.json`,
      transformResponse: (work: WorkResponse, _meta, workId) =>
        toBookDetails(work, workId),
    }),
    // An author's name. A work only links to its authors by ID, so the
    // Details screen asks for the name separately. `null` if it's missing.
    getAuthor: builder.query<string | null, string>({
      query: authorId => `/authors/${encodeURIComponent(authorId)}.json`,
      transformResponse: (author: AuthorResponse) =>
        author.name?.trim() || null,
    }),
  }),
});

export const { useSearchBooksQuery, useGetWorkQuery, useGetAuthorQuery } =
  booksApi;
