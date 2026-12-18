import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppFab,
  AppHeader,
  AppScreen,
  AppSearchBar,
  AppText,
  FAB_CLEARANCE,
} from '@/components/common';
import { QuotationCard } from '@/components/domain';
import {
  AppEmptyState,
  AppErrorState,
  AppSkeleton,
} from '@/components/feedback';
import { AddIcon, QuotationIcon } from '@/components/icons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePagedList } from '@/hooks/usePagedList';
import { getSupabase } from '@/services/supabase/client';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import { listQuotations, type QuotationFilter } from '../api';
import { useStartQuotation } from '../hooks';

type StatusFilter = NonNullable<QuotationFilter['status']>;
const FILTERS: Array<{
  value: StatusFilter;
  label:
    | 'quotations.filterAll'
    | 'quotations.filterDraft'
    | 'quotations.filterCompleted';
}> = [
  { value: 'all', label: 'quotations.filterAll' },
  { value: 'draft', label: 'quotations.filterDraft' },
  { value: 'completed', label: 'quotations.filterCompleted' },
];

/** Quotations tab: search, filter by status, open one, start a new one. */
export function QuotationsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const startQuotation = useStartQuotation();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const debounced = useDebouncedValue(search.trim(), 300);

  const list = usePagedList(
    offset =>
      listQuotations(getSupabase(), { search: debounced, status, offset }),
    `${debounced}|${status}`,
  );
  const { refresh } = list;
  useFocusEffect(useCallback(() => refresh(), [refresh]));

  return (
    <AppScreen
      edges={['top', 'left', 'right']}
      header={<AppHeader title={t('quotations.title')} />}
    >
      <AppSearchBar
        value={search}
        onChangeText={setSearch}
        placeholder={t('quotations.searchPlaceholder')}
      />
      <View style={styles.filters}>
        {FILTERS.map(f => (
          <Pressable
            key={f.value}
            onPress={() => setStatus(f.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: status === f.value }}
            style={[styles.chip, status === f.value && styles.chipActive]}
          >
            <AppText
              variant="caption"
              weight="semibold"
              color={status === f.value ? 'textOnPrimary' : 'textSecondary'}
            >
              {t(f.label)}
            </AppText>
          </Pressable>
        ))}
      </View>

      {list.status === 'error' ? (
        <AppErrorState message={t('quotations.loadFailed')} onRetry={refresh} />
      ) : list.status === 'loading' && list.items.length === 0 ? (
        <View style={styles.skeletons}>
          {[0, 1, 2].map(i => (
            <AppSkeleton key={i} height={92} />
          ))}
        </View>
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={q => q.id}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <QuotationCard
                number={item.number}
                customerName={item.customerName || '—'}
                date={item.updatedAt}
                total={item.total}
                status={item.status}
                statusLabel={
                  item.status === 'draft'
                    ? t('quotations.statusDraft')
                    : t('quotations.statusCompleted')
                }
                onPress={() =>
                  navigation.navigate('QuotationDetail', {
                    quotationId: item.id,
                  })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <AppEmptyState
              icon={QuotationIcon}
              title={
                debounced || status !== 'all'
                  ? t('quotations.noResults')
                  : t('quotations.empty')
              }
              message={
                debounced || status !== 'all'
                  ? undefined
                  : t('quotations.emptyHint')
              }
            />
          }
          ListFooterComponent={
            list.loadMoreFailed ? (
              <AppButton
                title={t('quotations.loadMore')}
                variant="outline"
                onPress={list.loadMore}
              />
            ) : list.loadingMore ? (
              <AppSkeleton height={92} />
            ) : undefined
          }
        />
      )}
      <AppFab
        label={t('quotations.new')}
        icon={AddIcon}
        onPress={() => startQuotation()}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.primary },
  content: { paddingBottom: FAB_CLEARANCE, flexGrow: 1 },
  skeletons: { gap: spacing.md },
  card: { marginBottom: spacing.md },
});
