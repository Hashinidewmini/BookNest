import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from './store';

/**
 * Use these in screens instead of plain `useDispatch` and `useSelector`.
 * They already know the store's types, so TypeScript can check and
 * autocomplete the state without extra type annotations in every screen.
 */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
