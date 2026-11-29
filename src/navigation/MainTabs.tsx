import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { Icon, type IconName } from '../components';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { colors } from '../theme';
import { HomeStack } from './HomeStack';
import type { MainTabsParamList } from './types';

const Tab = createBottomTabNavigator<MainTabsParamList>();

type TabIconProps = { color: string; size: number };

/**
 * Makes the icon function for one tab. It's created once, outside any
 * component, so React doesn't rebuild the icon on every render.
 */
function makeTabIcon(name: IconName) {
  return ({ color, size }: TabIconProps) => (
    <Icon name={name} color={color} size={size} />
  );
}

const HomeTabIcon = makeTabIcon('home');
const FavouritesTabIcon = makeTabIcon('heart');
const ProfileTabIcon = makeTabIcon('user');

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      {/* HomeStack draws its own header, so the tab's header is hidden. */}
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{
          title: 'Home',
          headerShown: false,
          tabBarIcon: HomeTabIcon,
        }}
      />
      <Tab.Screen
        name="Favourites"
        component={FavouritesScreen}
        options={{ tabBarIcon: FavouritesTabIcon }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarIcon: ProfileTabIcon }}
      />
    </Tab.Navigator>
  );
}
