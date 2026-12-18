import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppSearchBar,
  AppText,
  FAB_CLEARANCE,
} from '@/components/common';
import {
  AppEmptyState,
  AppErrorState,
  AppSkeleton,
} from '@/components/feedback';
import { ChevronRightIcon, CustomerIcon } from '@/components/icons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { usePagedList } from '@/hooks/usePagedList';
import { getSupabase } from '@/services/supabase/client';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { listCustomers, type Customer } from '../api';

interface Props {
  onSelect: (customer: Customer) => void;
  /** Leave room at the bottom for a floating button. */
  withFab?: boolean;
}

/** Searchable, paged list of the user's customers. Used by the Customers tab and the picker. */
export function CustomerList({ onSelect, withFab = false }: Props) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search.trim(), 300);

  const list = usePagedList(
    offset => listCustomers(getSupabase(), { search: debounced, offset }),
    debounced,
  );
  const { refresh } = list;
  // Come back from add/edit screens to fresh data.
  useFocusEffect(useCallback(() => refresh(), [refresh]));

  const renderItem = ({ item }: { item: Customer }) => (
    <AppCard
      onPress={() => onSelect(item)}
      accessibilityLabel={`${item.name} ${item.phone}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <CustomerIcon size={22} color={colors.secondary} />
        <View style={styles.text}>
          <AppText variant="cardTitle" numberOfLines={1}>
            {item.name}
          </AppText>
          {item.phone ? (
            <AppText variant="caption" color="textMuted">
              {item.phone}
            </AppText>
          ) : null}
        </View>
        <ChevronRightIcon size={20} color={colors.textMuted} />
      </View>
    </AppCard>
  );

  return (
    <View style={styles.flex}>
      <AppSearchBar
        value={search}
        onChangeText={setSearch}
        placeholder={t('customers.searchPlaceholder')}
      />
      {list.status === 'error' ? (
        <AppErrorState message={t('customers.loadFailed')} onRetry={refresh} />
      ) : list.status === 'loading' && list.items.length === 0 ? (
        <View style={styles.skeletons}>
          {[0, 1, 2].map(i => (
            <AppSkeleton key={i} height={64} />
          ))}
        </View>
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={c => c.id}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.content,
            withFab && { paddingBottom: FAB_CLEARANCE },
          ]}
          keyboardShouldPersistTaps="handled"
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <AppEmptyState
              icon={CustomerIcon}
              title={
                debounced ? t('customers.noResults') : t('customers.empty')
              }
              message={debounced ? undefined : t('customers.emptyHint')}
            />
          }
          ListFooterComponent={
            list.loadMoreFailed ? (
              <AppButton
                title={t('customers.loadMore')}
                variant="outline"
                onPress={list.loadMore}
              />
            ) : list.loadingMore ? (
              <AppSkeleton height={64} />
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
  skeletons: { gap: spacing.md, paddingTop: spacing.md },
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
