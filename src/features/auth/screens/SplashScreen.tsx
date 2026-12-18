import React from 'react';
import { AppScreen } from '@/components/common';
import { AppLoader } from '@/components/feedback';

/** Shown while the saved session is restored at launch. */
export function SplashScreen() {
  return (
    <AppScreen padded={false}>
      <AppLoader fullScreen />
    </AppScreen>
  );
}
