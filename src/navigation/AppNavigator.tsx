import React, { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { Loader } from '../components';
import {
  restoreSession,
  selectAuthStatus,
  selectIsLoggedIn,
} from '../features/auth/authSlice';
import { RootNavigator } from './RootNavigator';

/**
 * Connects navigation to the login state in Redux.
 * On start it checks Keychain for a saved token (`restoreSession`) and shows a
 * loader until that's done, so the Login screen doesn't flash for a moment
 * before the user is restored.
 */
export function AppNavigator() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectAuthStatus);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  // Runs once, when the app opens.
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'restoring') {
    return <Loader message="Opening BookNest…" />;
  }
  return <RootNavigator isLoggedIn={isLoggedIn} />;
}
