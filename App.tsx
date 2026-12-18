import React from 'react';
import { AppProviders } from '@/app/providers/AppProviders';
import { Navigation } from '@/app/navigation/RootNavigator';

function App() {
  return (
    <AppProviders>
      <Navigation />
    </AppProviders>
  );
}

export default App;
