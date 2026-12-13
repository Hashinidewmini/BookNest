import React from 'react';
import {
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import { Provider } from 'react-redux';

import { makeStore } from '../src/app/store';
import type { Book } from '../src/features/books/book';
import { BookCard } from '../src/features/books/components/BookCard';

const dune: Book = {
  id: 'OL893415W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverId: 11481354,
  firstPublishYear: 1965,
};

/** The card's heart reads the store, so every render needs a Provider. */
async function renderCard(book: Book, onPress = jest.fn()) {
  const store = makeStore();
  await render(
    <Provider store={store}>
      <BookCard book={book} onPress={onPress} />
    </Provider>,
  );
  return store;
}

test('shows title, author and year, and loads the medium cover', async () => {
  await renderCard(dune);

  expect(screen.getByText('Dune')).toBeOnTheScreen();
  expect(screen.getByText('Frank Herbert')).toBeOnTheScreen();
  expect(screen.getByText('1965')).toBeOnTheScreen();
  expect(screen.getByTestId('book-cover').props.source).toEqual({
    uri: 'https://covers.openlibrary.org/b/id/11481354-M.jpg',
  });
});

test('shows a placeholder when there is no cover, author or year', async () => {
  await renderCard({
    ...dune,
    authors: [],
    coverId: null,
    firstPublishYear: null,
  });

  expect(screen.getByTestId('book-cover-placeholder')).toBeOnTheScreen();
  expect(screen.queryByTestId('book-cover')).toBeNull();
  expect(screen.getByText('Unknown author')).toBeOnTheScreen();
  expect(screen.queryByText('1965')).toBeNull();
});

test('swaps to the placeholder when the cover fails to load', async () => {
  await renderCard(dune);

  await fireEvent(screen.getByTestId('book-cover'), 'error');

  expect(screen.getByTestId('book-cover-placeholder')).toBeOnTheScreen();
});

test('the card is one accessible button that calls onPress', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  await renderCard(dune, onPress);

  await user.press(
    screen.getByRole('button', { name: 'Dune by Frank Herbert, 1965' }),
  );

  expect(onPress).toHaveBeenCalledTimes(1);
});

test('the heart is a separate button that saves the book, not opens it', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  const store = await renderCard(dune, onPress);

  await user.press(screen.getByRole('button', { name: 'Add to favourites' }));

  expect(onPress).not.toHaveBeenCalled();
  expect(store.getState().favourites.items[dune.id]).toMatchObject(dune);
  expect(
    screen.getByRole('button', { name: 'Remove from favourites' }),
  ).toBeSelected();

  await user.press(
    screen.getByRole('button', { name: 'Remove from favourites' }),
  );

  expect(store.getState().favourites.items).toEqual({});
});
