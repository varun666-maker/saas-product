import React from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';

// Custom theme based on the web app's UI
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#1D4ED8',     // Blue 700
    secondary: '#3B82F6',   // Blue 500
    background: '#F9FAFB',  // Gray 50
    surface: '#FFFFFF',
    text: '#111827',        // Gray 900
    error: '#EF4444',       // Red 500
  },
};

export default function App() {
  return (
    <ReduxProvider store={store}>
      <PaperProvider theme={theme}>
        <AppNavigator />
      </PaperProvider>
    </ReduxProvider>
  );
}
