import React from 'react';
import {
  StatusBar,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { AppKeyboardAvoider } from './AppKeyboardAvoider';
import { KeyboardAwareScrollView } from './KeyboardAwareScrollView';

export interface AppScreenProps {
  children: React.ReactNode;
  /** Wrap content in a ScrollView (forms, long lists of fields). */
  scroll?: boolean;
  /** Fixed header rendered above the content (usually <AppHeader />). */
  header?: React.ReactNode;
  /** Sticky bottom actions that stay above the keyboard. */
  footer?: React.ReactNode;
  /** Horizontal/vertical padding around content. Default true. */
  padded?: boolean;
  /** Safe-area edges to respect. Tab screens pass without 'bottom'. */
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Standard screen shell: safe areas, background, optional scrolling,
 * keyboard avoidance and a sticky footer for primary actions.
 */
export function AppScreen({
  children,
  scroll = false,
  header,
  footer,
  padded = true,
  edges = ['top', 'bottom', 'left', 'right'],
  contentStyle,
}: AppScreenProps) {
  const body = scroll ? (
    <KeyboardAwareScrollView
      contentContainerStyle={[
        padded && styles.padded,
        styles.grow,
        contentStyle,
      ]}
    >
      {children}
    </KeyboardAwareScrollView>
  ) : (
    <View style={[styles.flex, padded && styles.padded, contentStyle]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.flex} edges={edges}>
      <StatusBar barStyle="dark-content" />
      {header}
      <AppKeyboardAvoider style={styles.flex}>
        {body}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </AppKeyboardAvoider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  grow: { flexGrow: 1 },
  padded: { padding: spacing.lg },
  footer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
