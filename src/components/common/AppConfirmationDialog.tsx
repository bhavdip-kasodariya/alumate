import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { spacing } from '@/theme/spacing';
import { AppButton } from './AppButton';
import { AppModal } from './AppModal';
import { AppText } from './AppText';

export interface AppConfirmationDialogProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Styles the confirm button as destructive (delete, discard). */
  destructive?: boolean;
  loading?: boolean;
}

export function AppConfirmationDialog({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel,
  cancelLabel,
  destructive = false,
  loading = false,
}: AppConfirmationDialogProps) {
  const { t } = useTranslation();
  return (
    <AppModal
      visible={visible}
      onClose={onCancel}
      title={title}
      hideClose
      dismissOnBackdrop={!loading}
    >
      <AppText color="textSecondary">{message}</AppText>
      <View style={styles.actions}>
        <AppButton
          title={cancelLabel ?? t('common.cancel')}
          variant="outline"
          onPress={onCancel}
          disabled={loading}
          style={styles.action}
        />
        <AppButton
          title={confirmLabel ?? t('common.confirm')}
          variant={destructive ? 'danger' : 'primary'}
          onPress={onConfirm}
          loading={loading}
          style={styles.action}
        />
      </View>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
  action: { flex: 1 },
});
