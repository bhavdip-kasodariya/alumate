import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CloseIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import { AppIconButton } from './AppIconButton';
import { AppKeyboardAvoider } from './AppKeyboardAvoider';
import { KeyboardAwareScrollView } from './KeyboardAwareScrollView';
import { AppText } from './AppText';

export interface AppBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

/** Slide-up panel for pickers and secondary actions. Content scrolls if long. */
export function AppBottomSheet({
  visible,
  onClose,
  title,
  children,
}: AppBottomSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <AppKeyboardAvoider style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View
          style={[styles.sheet, { paddingBottom: spacing.lg + insets.bottom }]}
          accessibilityViewIsModal
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <AppText
              variant="sectionHeading"
              style={styles.title}
              accessibilityRole="header"
            >
              {title}
            </AppText>
            <AppIconButton
              icon={CloseIcon}
              onPress={onClose}
              accessibilityLabel={t('common.close')}
            />
          </View>
          <KeyboardAwareScrollView bounces={false}>
            {children}
          </KeyboardAwareScrollView>
        </View>
      </AppKeyboardAvoider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
    marginBottom: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
});
