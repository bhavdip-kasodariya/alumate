import React from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme/spacing';
import { AppText } from '@/components/common/AppText';

export interface AppFormFieldProps {
  label: string;
  children: React.ReactNode;
  error?: string;
  hint?: string;
  required?: boolean;
}

/**
 * Give a lone input child the field's label as its accessibility label, so a screen reader announces
 * "Email, text field" instead of an unnamed box. An explicit accessibilityLabel on the child wins.
 */
function labelled(children: React.ReactNode, label: string) {
  if (!React.isValidElement<{ accessibilityLabel?: string }>(children)) {
    return children;
  }
  return children.props.accessibilityLabel
    ? children
    : React.cloneElement(children, { accessibilityLabel: label });
}

/** Label + control + hint/error. Wrap any input (text, dropdown, measurement). */
export function AppFormField({
  label,
  children,
  error,
  hint,
  required,
}: AppFormFieldProps) {
  return (
    <View style={styles.container}>
      <AppText variant="label" color="textSecondary" style={styles.label}>
        {label}
        {required ? (
          <AppText variant="label" color="danger">
            {' '}
            *
          </AppText>
        ) : null}
      </AppText>
      {labelled(children, label)}
      {error ? (
        <AppText
          variant="error"
          color="danger"
          style={styles.message}
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color="textMuted" style={styles.message}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { marginBottom: spacing.xs },
  message: { marginTop: spacing.xs },
});
