import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { CloseIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { shadows } from '@/theme/shadows';
import { radius, spacing } from '@/theme/spacing';
import { AppIconButton } from './AppIconButton';
import { AppKeyboardAvoider } from './AppKeyboardAvoider';
import { AppText } from './AppText';

export interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Tapping the dimmed backdrop closes the modal. Default true. */
  dismissOnBackdrop?: boolean;
  /** Hide the close (X) button, e.g. for forced confirmations. */
  hideClose?: boolean;
}

/** Centered dialog. For action lists and pickers use AppBottomSheet. */
export function AppModal({
  visible,
  onClose,
  title,
  children,
  dismissOnBackdrop = true,
  hideClose = false,
}: AppModalProps) {
  const { t } = useTranslation();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <AppKeyboardAvoider style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={dismissOnBackdrop ? onClose : undefined}
          accessibilityLabel={t('common.close')}
          accessibilityRole="button"
          accessible={dismissOnBackdrop}
        />
        <View style={styles.card} accessibilityViewIsModal>
          {title || !hideClose ? (
            <View style={styles.header}>
              <AppText
                variant="sectionHeading"
                style={styles.title}
                accessibilityRole="header"
              >
                {title}
              </AppText>
              {!hideClose ? (
                <AppIconButton
                  icon={CloseIcon}
                  onPress={onClose}
                  accessibilityLabel={t('common.close')}
                />
              ) : null}
            </View>
          ) : null}
          {children}
        </View>
      </AppKeyboardAvoider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: { flex: 1 },
});
