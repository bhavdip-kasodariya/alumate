import React from 'react';
import { KeyboardAvoidingView, StyleProp, ViewStyle } from 'react-native';

export interface AppKeyboardAvoiderProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Lifts its content above the keyboard on both platforms. It uses "padding" on Android too:
 * the app draws edge to edge, so Android no longer resizes the window for the keyboard and
 * the screen would otherwise sit under it. Used by screens, dialogs and bottom sheets.
 */
export function AppKeyboardAvoider({
  children,
  style,
}: AppKeyboardAvoiderProps) {
  return (
    <KeyboardAvoidingView behavior="padding" style={style}>
      {children}
    </KeyboardAvoidingView>
  );
}
