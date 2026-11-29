import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { CategoryScreen } from '@/features/category';
import { HomeScreen } from '@/features/home';
import type { MainTabParamList } from '../types/navigation.types';
import { OrdersStackNavigator } from './stacks/OrdersStackNavigator';
import { ProfileStackNavigator } from './stacks/ProfileStackNavigator';
import { PillflyTabBar } from './tabBar/PillflyTabBar';
import {
  AccountTabIcon,
  CategoriesTabIcon,
  HomeTabIcon,
  OrdersTabIcon,
} from './tabBar/TabBarIcons';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { focused: boolean };

const renderHomeIcon = ({ focused }: TabIconProps) => <HomeTabIcon focused={focused} />;
const renderCategoriesIcon = ({ focused }: TabIconProps) => (
  <CategoriesTabIcon focused={focused} />
);
const renderOrdersIcon = ({ focused }: TabIconProps) => <OrdersTabIcon focused={focused} />;
const renderAccountIcon = ({ focused }: TabIconProps) => <AccountTabIcon focused={focused} />;

const renderTabBar = (props: React.ComponentProps<typeof PillflyTabBar>) => (
  <PillflyTabBar {...props} />
);

export function MainTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', tabBarIcon: renderHomeIcon }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoryScreen}
        options={{ title: 'Categories', tabBarIcon: renderCategoriesIcon }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersStackNavigator}
        options={{ title: 'My Orders', tabBarIcon: renderOrdersIcon }}
        listeners={({ navigation }) => ({
          tabPress: (event) => {
            event.preventDefault();
            navigation.navigate('Orders', {
              state: {
                routes: [{ name: 'OrdersList' }],
                index: 0,
              },
            });
          },
        })}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{ title: 'Account', tabBarIcon: renderAccountIcon }}
      />
    </Tab.Navigator>
  );
}
