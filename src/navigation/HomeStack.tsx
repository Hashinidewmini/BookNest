import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAppSelector } from '../app/hooks';
import { selectUser } from '../features/auth/authSlice';
import {
  DetailsScreen,
  detailsScreenOptions,
} from '../features/books/screens/DetailsScreen';
import { HomeScreen } from '../features/books/screens/HomeScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStack() {
  const user = useAppSelector(selectUser);

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        // Greets the logged-in user by first name in the header.
        options={{ title: user ? `Hi, ${user.firstName}` : 'BookNest' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        // Title plus the favourite heart in the header (see DetailsScreen.tsx).
        options={detailsScreenOptions}
      />
    </Stack.Navigator>
  );
}
