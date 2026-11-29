import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AddressFormScreen } from '@/features/address';
import { UploadPrescriptionScreen } from '@/features/prescription';
import { CategoryProductsScreen, ProductDetailScreen, StoreProductsScreen } from '@/features/product';
import type { AppStackParamList } from '../types/navigation.types';
import { MainTabNavigator } from './MainTabNavigator';
import { CartStackNavigator } from './stacks/CartStackNavigator';
import { SearchStackNavigator } from './stacks/SearchStackNavigator';

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Search" component={SearchStackNavigator} />
      <Stack.Screen name="Cart" component={CartStackNavigator} />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ animation: 'fade', animationDuration: 250 }}
      />
      <Stack.Screen name="Store" component={StoreProductsScreen} />
      <Stack.Screen name="CategoryProducts" component={CategoryProductsScreen} />
      <Stack.Screen name="AddressForm" component={AddressFormScreen} />
      <Stack.Screen name="UploadPrescription" component={UploadPrescriptionScreen} />
    </Stack.Navigator>
  );
}
