import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { AppText } from '@/components/common';
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { useConfigStore } from '@/store/configStore';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';

/**
 * Loading and error states for any screen that needs the user's category data.
 * Renders `children` only when the data is ready.
 */
export function ConfigState({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const status = useConfigStore(s => s.status);
  const load = useConfigStore(s => s.load);

  if (status === 'error') {
    return <AppErrorState message={t('errors.loadFailed')} onRetry={load} />;
  }
  if (status !== 'ready') {
    return (
      <View style={styles.skeletons} accessibilityLabel={t('common.loading')}>
        {[0, 1, 2, 3].map(i => (
          <AppSkeleton key={i} height={64} borderRadius={radius.lg} />
        ))}
      </View>
    );
  }
  return <>{children}</>;
}

/** Notes shown above category lists: offline copy in use, or categories hidden by a bad config. */
export function ConfigNotices() {
  const { t } = useTranslation();
  const fromCache = useConfigStore(s => s.fromCache);
  const invalid = useConfigStore(s => s.invalid);
  return (
    <>
      {fromCache ? (
        <View style={styles.notice}>
          <AppText variant="caption" color="textSecondary">
            {t('categories.offlineCopy')}
          </AppText>
        </View>
      ) : null}
      {invalid.length > 0 ? (
        <View style={styles.notice}>
          <AppText variant="bodyStrong" color="warning">
            {t('categories.unavailableTitle', { count: invalid.length })}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {t('categories.unavailableMessage', {
              names: invalid.map(i => i.key).join(', '),
            })}
          </AppText>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  skeletons: { gap: spacing.md },
  notice: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
});
