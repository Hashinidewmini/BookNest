import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  DetailsScreen,
  detailsScreenOptions,
} from '../features/books/screens/DetailsScreen';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import type { FavouritesStackParamList } from './types';

const Stack = createNativeStackNavigator<FavouritesStackParamList>();

/**
 * The stack inside the Favourites tab. It has its own copy of Details, so
 * "back" from a book opened here returns to Favourites, not to Home.
 */
export function FavouritesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="FavouritesList"
        component={FavouritesScreen}
        options={{ title: 'Favourites' }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={detailsScreenOptions}
      />
    </Stack.Navigator>
  );
}
