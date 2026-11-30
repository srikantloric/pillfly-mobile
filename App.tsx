import './global.css';
import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { FeedbackHost } from './src/components/feedback';
import { RootNavigator } from './src/navigation/RootNavigator';
import { navigationTheme } from './src/navigation/navigationTheme';

enableScreens();

// Default icon style for screens that don't set one (most screens have light
// backgrounds). Headers override it while focused via useStatusBarStyle.
StatusBar.setBarStyle('dark-content');

function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
      <FeedbackHost />
    </SafeAreaProvider>
  );
}

export default App;
