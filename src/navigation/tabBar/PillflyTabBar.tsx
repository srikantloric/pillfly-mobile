import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';

import { Text } from '@/components/ui/Text';

import { TAB_ICON_COLORS } from './TabBarIcons';

/** Height of the tab row above the system navigation area. */
export const TAB_BAR_HEIGHT = 64;

const INDICATOR_COLORS = [TAB_ICON_COLORS.active, TAB_ICON_COLORS.accent];
const SPOTLIGHT_COLORS = ['rgba(86, 176, 162, 0.22)', 'rgba(86, 176, 162, 0)'];

/**
 * Penpot "Bottom Nav / N2 Spotlight": white bar; the active tab gets a gradient
 * line on the top edge with a soft teal glow fading down behind its icon.
 */
export function PillflyTabBar({
  state,
  descriptors,
  navigation,
  insets,
}: BottomTabBarProps) {
  return (
    <View
      style={[
        styles.bar,
        {
          height: TAB_BAR_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({ type: 'tabLongPress', target: route.key });
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tab}
          >
            {focused ? (
              <>
                <LinearGradient
                  colors={SPOTLIGHT_COLORS}
                  style={styles.spotlight}
                />
                <LinearGradient
                  colors={INDICATOR_COLORS}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.indicator}
                />
              </>
            ) : null}
            <View style={styles.icon}>
              {options.tabBarIcon?.({
                focused,
                color: focused
                  ? TAB_ICON_COLORS.active
                  : TAB_ICON_COLORS.inactive,
                size: 24,
              })}
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                focused ? styles.labelActive : styles.labelInactive,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Design (390 × 64): icons at y 11, labels at y 37, spotlight 64 × 46, line 40 × 3.
const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    boxShadow: '0px -4px 16px rgba(11, 36, 66, 0.06)',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
  },
  spotlight: {
    position: 'absolute',
    top: 0,
    width: 64,
    height: 46,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    width: 40,
    height: 3,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  icon: {
    marginTop: 11,
    width: 24,
    height: 24,
  },
  label: {
    marginTop: 2,
    fontSize: 10.5,
    lineHeight: 13,
  },
  labelActive: {
    color: TAB_ICON_COLORS.active,
    fontWeight: '800',
  },
  labelInactive: {
    color: TAB_ICON_COLORS.inactive,
    fontWeight: '600',
  },
});
