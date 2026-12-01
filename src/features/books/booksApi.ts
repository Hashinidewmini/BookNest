import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

/**
 * One book in Open Library's search results.
 * Open Library leaves out fields it doesn't know, so most are optional.
 */
export type BookSearchDoc = {
  key: string; // e.g. "/works/OL45804W"
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
};

export type BookSearchResponse = {
  numFound: number;
  docs: BookSearchDoc[];
};

// Only ask for the fields we show, so the response stays small.
const SEARCH_FIELDS = 'key,title,author_name,cover_i,first_publish_year';
const SEARCH_LIMIT = '20';

/**
 * All calls to the Open Library API (https://openlibrary.org).
 */
export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org' }),
  endpoints: builder => ({
    // A "query" reads data. It runs as soon as a screen uses the hook, and the
    // result is cached: searching the same text again doesn't refetch.
    searchBooks: builder.query<BookSearchResponse, string>({
      query: text => {
        const params = new URLSearchParams({
          q: text,
          fields: SEARCH_FIELDS,
          limit: SEARCH_LIMIT,
        });
        return `/search.json?${params.toString()}`;
      },
    }),
  }),
});

export const { useSearchBooksQuery } = booksApi;
