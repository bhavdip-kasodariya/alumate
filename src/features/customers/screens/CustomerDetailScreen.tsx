import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppConfirmationDialog,
  AppHeader,
  AppIconButton,
  AppScreen,
  AppText,
} from '@/components/common';
import { QuotationCard } from '@/components/domain';
import {
  AppEmptyState,
  AppErrorState,
  AppSkeleton,
} from '@/components/feedback';
import { DeleteIcon, EditIcon, QuotationIcon } from '@/components/icons';
import { usePagedList } from '@/hooks/usePagedList';
import { listQuotations } from '@/features/quotations/api';
import { useStartQuotation } from '@/features/quotations/hooks';
import { getSupabase } from '@/services/supabase/client';
import { spacing } from '@/theme/spacing';
import { deleteCustomer, getCustomer, type Customer } from '../api';

type Props = StaticScreenProps<{ customerId: string }>;

/** One customer: details, their quotations, and a shortcut to start a quotation for them. */
export function CustomerDetailScreen({ route }: Props) {
  const { customerId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const startQuotation = useStartQuotation();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const quotations = usePagedList(
    offset => listQuotations(getSupabase(), { customerId, offset }),
    customerId,
  );
  const { refresh } = quotations;

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const c = await getCustomer(getSupabase(), customerId);
      setCustomer(c);
      setFailed(c === null);
    } catch {
      setFailed(true);
    }
  }, [customerId]);
  useFocusEffect(
    useCallback(() => {
      load();
      refresh();
    }, [load, refresh]),
  );

  const onDelete = async () => {
    setDeleting(true);
    try {
      await deleteCustomer(getSupabase(), customerId);
      navigation.goBack();
    } catch {
      setDeleteFailed(true);
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const header = (
    <AppHeader
      title={customer?.name ?? t('customers.title')}
      onBack={() => navigation.goBack()}
      right={
        customer ? (
          <View style={styles.actions}>
            <AppIconButton
              icon={EditIcon}
              accessibilityLabel={t('customers.edit')}
              onPress={() =>
                navigation.navigate('CustomerForm', { customerId })
              }
            />
            <AppIconButton
              icon={DeleteIcon}
              accessibilityLabel={t('common.delete')}
              onPress={() => setConfirmDelete(true)}
            />
          </View>
        ) : undefined
      }
    />
  );

  if (failed) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('customers.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (!customer) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={96} />
      </AppScreen>
    );
  }

  return (
    <AppScreen
      header={header}
      footer={
        <AppButton
          title={t('customers.createQuotation')}
          onPress={() => startQuotation(customer)}
          fullWidth
        />
      }
    >
      <FlatList
        data={quotations.items}
        keyExtractor={q => q.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            {deleteFailed ? (
              <AppText variant="error" color="danger">
                {t('customers.deleteFailed')}
              </AppText>
            ) : null}
            <AppCard style={styles.info}>
              {[
                customer.phone,
                customer.email,
                customer.address,
                customer.notes,
              ]
                .filter(Boolean)
                .map(line => (
                  <AppText key={line} variant="body">
                    {line}
                  </AppText>
                ))}
            </AppCard>
            <AppText variant="sectionHeading" style={styles.heading}>
              {t('customers.quotations')}
            </AppText>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <QuotationCard
              number={item.number}
              customerName={item.customerName}
              date={item.updatedAt}
              total={item.total}
              status={item.status}
              statusLabel={
                item.status === 'draft'
                  ? t('quotations.statusDraft')
                  : t('quotations.statusCompleted')
              }
              onPress={() =>
                navigation.navigate('QuotationDetail', { quotationId: item.id })
              }
            />
          </View>
        )}
        onEndReached={quotations.loadMore}
        ListEmptyComponent={
          quotations.status === 'loading' ? (
            <AppSkeleton height={72} />
          ) : (
            <AppEmptyState
              icon={QuotationIcon}
              title={t('customers.noQuotations')}
            />
          )
        }
      />
      <AppConfirmationDialog
        visible={confirmDelete}
        title={t('customers.deleteTitle')}
        message={t('customers.deleteMessage')}
        confirmLabel={t('common.delete')}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleting}
        destructive
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
  content: { paddingBottom: spacing.xl },
  info: { gap: spacing.xs, marginBottom: spacing.sm },
  heading: { marginTop: spacing.lg, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
});
