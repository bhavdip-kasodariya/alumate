import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppHeader,
  AppIconButton,
  AppScreen,
  AppText,
} from '@/components/common';
import {
  AppEmptyState,
  AppErrorState,
  AppSkeleton,
} from '@/components/feedback';
import { ChevronDownIcon, ChevronUpIcon, WindowIcon } from '@/components/icons';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { getSupabase } from '@/services/supabase/client';
import { spacing } from '@/theme/spacing';
import { useLocalizedName } from '../hooks';
import {
  fetchManagedCategories,
  refreshConfig,
  saveCategoryOrder,
  type ManagedCategory,
} from '../manage/manageApi';
import { moveItem } from '../manage/manageLogic';

/** All categories (also the switched-off ones): open, reorder, add. */
export function ManageCategoriesScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const nameOf = useLocalizedName();
  const [items, setItems] = useState<ManagedCategory[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [orderFailed, setOrderFailed] = useState(false);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      setItems(await fetchManagedCategories(getSupabase()));
    } catch {
      setLoadFailed(true);
    }
  }, []);
  // Come back from the edit screen to fresh data.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const move = async (index: number, delta: -1 | 1) => {
    if (!items) {
      return;
    }
    const previous = items;
    const next = moveItem(items, index, delta);
    setItems(next);
    setOrderFailed(false);
    try {
      await saveCategoryOrder(
        getSupabase(),
        next.map(c => c.id),
      );
      await refreshConfig();
    } catch {
      setItems(previous);
      setOrderFailed(true);
    }
  };

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('manage.title')}
          subtitle={t('manage.hint')}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        <AppButton
          title={t('manage.add')}
          onPress={() => navigation.navigate('CategoryEdit', {})}
          fullWidth
        />
      }
    >
      {orderFailed ? (
        <FormMessage kind="error">{t('manage.orderFailed')}</FormMessage>
      ) : null}
      {loadFailed ? (
        <AppErrorState message={t('manage.loadFailed')} onRetry={load} />
      ) : !items ? (
        <AppSkeleton height={72} />
      ) : items.length === 0 ? (
        <AppEmptyState
          title={t('categories.empty')}
          message={t('categories.emptyHint')}
          icon={WindowIcon}
        />
      ) : (
        items.map((category, index) => (
          <AppCard
            key={category.id}
            onPress={() =>
              navigation.navigate('CategoryEdit', { categoryId: category.id })
            }
            accessibilityLabel={nameOf(category)}
            style={styles.card}
          >
            <View style={styles.row}>
              <View style={styles.text}>
                <AppText variant="cardTitle">{nameOf(category)}</AppText>
                <AppText
                  variant="caption"
                  color={category.isActive ? 'textMuted' : 'warning'}
                >
                  {category.isActive
                    ? `${t('categories.designs')}: ${category.designs.length}`
                    : t('manage.inactive')}
                </AppText>
              </View>
              <AppIconButton
                icon={ChevronUpIcon}
                accessibilityLabel={t('manage.moveUp')}
                onPress={() => move(index, -1)}
                disabled={index === 0}
              />
              <AppIconButton
                icon={ChevronDownIcon}
                accessibilityLabel={t('manage.moveDown')}
                onPress={() => move(index, 1)}
                disabled={index === items.length - 1}
              />
            </View>
          </AppCard>
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  text: { flex: 1 },
});
