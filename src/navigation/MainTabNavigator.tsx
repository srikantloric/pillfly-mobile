import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator, type BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { Archive, House, LayoutGrid, User, type LucideIcon } from 'lucide-react-native';

import { Text } from '@/components/ui/Text';
import { CategoryScreen } from '@/features/category';
import { HomeScreen } from '@/features/home';
import type { MainTabParamList } from '../types/navigation.types';
import { OrdersStackNavigator } from './stacks/OrdersStackNavigator';
import { ProfileStackNavigator } from './stacks/ProfileStackNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string; size: number; focused: boolean };
type TabLabelProps = { focused: boolean; color: string; children: string };

// Penpot "Bottom Nav".
const ACTIVE = '#1F4E96';
const INACTIVE = '#6E7F8D';
const INDICATOR_COLORS = ['#1F4E96', '#57B3A0'];

const TAB_BAR_CONTENT_HEIGHT = 64;
const TAB_BAR_BOTTOM_PADDING = 8;

function createTabIcon(Icon: LucideIcon) {
  return function TabIcon({ color }: TabIconProps) {
    return <Icon color={color} size={24} strokeWidth={1.8} />;
  };
}

const TabHomeIcon = createTabIcon(House);
const TabCategoriesIcon = createTabIcon(LayoutGrid);
const TabOrdersIcon = createTabIcon(Archive);
const TabProfileIcon = createTabIcon(User);

/** Label plus the gradient pill that marks the active tab. */
function TabLabel({ focused, color, children }: TabLabelProps) {
  return (
    <View style={styles.labelWrap}>
      <Text style={[styles.tabLabel, focused ? styles.tabLabelActive : null, { color }]}>
        {children}
      </Text>
      {focused ? (
        <LinearGradient
          colors={INDICATOR_COLORS}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.indicator}
        />
      ) : (
        <View style={styles.indicatorSpacer} />
      )}
    </View>
  );
}

/** Stock tab button without the Android ripple; the active colour is the only feedback. */
function TabBarButton(props: BottomTabBarButtonProps) {
  return <PlatformPressable {...props} pressColor="transparent" />;
}

export function MainTabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabel: TabLabel,
        tabBarStyle: [
          styles.tabBar,
          {
            // Docked bar: the white surface runs to the screen edge, behind the
            // system navigation buttons / gesture handle, while the tab items
            // stay above them (the app draws edge-to-edge).
            height: TAB_BAR_CONTENT_HEIGHT + TAB_BAR_BOTTOM_PADDING + insets.bottom,
            paddingBottom: TAB_BAR_BOTTOM_PADDING + insets.bottom,
          },
        ],
        tabBarItemStyle: styles.tabItem,
        tabBarButton: TabBarButton,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', tabBarIcon: TabHomeIcon }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoryScreen}
        options={{ title: 'Categories', tabBarIcon: TabCategoriesIcon }}
      />
      <Tab.Screen
        name="Orders"
        component={OrdersStackNavigator}
        options={{ title: 'My Orders', tabBarIcon: TabOrdersIcon }}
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
        options={{ title: 'Account', tabBarIcon: TabProfileIcon }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    // Full width: react-navigation pins the bar with start/end: 0.
    position: 'absolute',
    bottom: 0,
    borderTopWidth: 0,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px -6px 24px rgba(31, 78, 150, 0.1)',
    paddingTop: 8,
  },
  tabItem: {
    paddingTop: 4,
  },
  labelWrap: {
    alignItems: 'center',
  },
  tabLabel: {
    marginTop: 2,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  indicator: {
    marginTop: 4,
    width: 18,
    height: 3,
    borderRadius: 2,
  },
  indicatorSpacer: {
    marginTop: 4,
    height: 3,
  },
});
