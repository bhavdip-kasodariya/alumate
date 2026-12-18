import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
import { AppErrorState, AppSkeleton } from '@/components/feedback';
import { DeleteIcon } from '@/components/icons';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import type { Quotation } from '@/core/quotation';
import { useLocalizedName } from '@/features/categories/hooks';
import { getSupabase } from '@/services/supabase/client';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import {
  formatCurrency,
  formatDate,
  formatInches,
  formatSqFt,
} from '@/utils/format';
import { deleteQuotation, getQuotation } from '../api';
import { restoreItems } from '../assemble';

type Props = StaticScreenProps<{ quotationId: string }>;

/** A saved quotation: read it, open the PDF, edit a draft, duplicate or delete it. */
export function QuotationDetailScreen({ route }: Props) {
  const { quotationId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const nameOf = useLocalizedName();
  const categories = useConfigStore(s => s.categories);

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const q = await getQuotation(getSupabase(), quotationId);
      setQuotation(q);
      setFailed(q === null);
    } catch {
      setFailed(true);
    }
  }, [quotationId]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const restored = quotation ? restoreItems(quotation, categories) : null;
  const canReopen = restored !== null && categories.length > 0;

  /** Load the saved items into the calculator and open the review screen. */
  const reopen = (keepIdentity: boolean) => {
    if (!quotation || !restored) {
      return;
    }
    useCalculatorStore.getState().replaceAll(restored);
    useQuotationDraftStore.getState().startFrom(quotation, keepIdentity);
    if (!keepIdentity) {
      setMessage(t('quotations.duplicated'));
    }
    navigation.navigate('QuotationForm');
  };

  const onDelete = async () => {
    setDeleting(true);
    try {
      await deleteQuotation(getSupabase(), quotationId);
      navigation.goBack();
    } catch {
      setMessage(t('quotations.deleteFailed'));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const header = (
    <AppHeader
      title={
        quotation?.number
          ? t('quotations.number', { number: quotation.number })
          : t('quotations.title')
      }
      onBack={() => navigation.goBack()}
      right={
        quotation ? (
          <AppIconButton
            icon={DeleteIcon}
            accessibilityLabel={t('quotations.delete')}
            onPress={() => setConfirmDelete(true)}
          />
        ) : undefined
      }
    />
  );

  if (failed) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('quotations.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (!quotation) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={120} />
      </AppScreen>
    );
  }

  const completed = quotation.status === 'completed';
  return (
    <AppScreen
      scroll
      header={header}
      footer={
        <View style={styles.footer}>
          <AppButton
            title={t('quotations.viewPdf')}
            onPress={() => navigation.navigate('PdfPreview', { quotationId })}
            fullWidth
          />
        </View>
      }
    >
      {message ? (
        <AppText variant="caption" color="warning" style={styles.note}>
          {message}
        </AppText>
      ) : null}
      <AppCard style={styles.card}>
        <View style={styles.row}>
          <AppText variant="sectionHeading">
            {quotation.customer.name || '—'}
          </AppText>
          <AppText
            variant="caption"
            weight="semibold"
            color={completed ? 'success' : 'warning'}
          >
            {completed
              ? t('quotations.statusCompleted')
              : t('quotations.statusDraft')}
          </AppText>
        </View>
        {quotation.customer.phone ? (
          <AppText variant="caption" color="textMuted">
            {quotation.customer.phone}
          </AppText>
        ) : null}
        <AppText variant="caption" color="textMuted">
          {formatDate(
            quotation.completedAt ?? quotation.createdAt ?? new Date(),
          )}
        </AppText>
      </AppCard>

      {quotation.groups.map(g => (
        <AppCard key={`${g.categoryKey}`} style={styles.card}>
          <AppText variant="cardTitle">
            {nameOf({ name: g.categoryName, nameGu: g.categoryNameGu })}
          </AppText>
          {g.items.map((item, i) => (
            <View key={i} style={styles.itemRow}>
              <WindowIllustration spec={item.illustration} width={56} />
              <View style={styles.itemText}>
                <AppText variant="body">
                  {nameOf({ name: item.designName, nameGu: item.designNameGu })}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {formatInches(item.length)} × {formatInches(item.height)}{' '}
                  {t('common.inches')} · {item.qty}
                </AppText>
              </View>
            </View>
          ))}
          <View style={styles.row}>
            <AppText variant="caption">{t('quotations.groupArea')}</AppText>
            <AppText variant="value">{formatSqFt(g.billingSqft)}</AppText>
          </View>
          <View style={styles.row}>
            <AppText variant="caption">{t('quotations.groupRate')}</AppText>
            <AppText variant="value">
              {g.rate === null ? '—' : formatCurrency(g.rate)}
            </AppText>
          </View>
          <View style={styles.row}>
            <AppText variant="bodyStrong">
              {t('quotations.groupAmount')}
            </AppText>
            <AppText variant="price" color="primary">
              {formatCurrency(g.amount)}
            </AppText>
          </View>
        </AppCard>
      ))}

      <View style={[styles.row, styles.total]}>
        <AppText variant="sectionHeading">{t('quotations.total')}</AppText>
        <AppText variant="price" color="primary">
          {formatCurrency(quotation.total)}
        </AppText>
      </View>

      {completed ? (
        <AppText variant="caption" color="textMuted" style={styles.note}>
          {t('quotations.lockedNotice')}
        </AppText>
      ) : null}
      {!canReopen ? (
        <AppText variant="caption" color="warning" style={styles.note}>
          {t('quotations.editMissingCategory')}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        {!completed ? (
          <AppButton
            title={t('quotations.edit')}
            variant="outline"
            onPress={() => reopen(true)}
            disabled={!canReopen}
            style={styles.action}
          />
        ) : null}
        <AppButton
          title={t('quotations.duplicate')}
          variant="outline"
          onPress={() => reopen(false)}
          disabled={!canReopen}
          style={styles.action}
        />
      </View>

      <AppConfirmationDialog
        visible={confirmDelete}
        title={t('quotations.deleteTitle')}
        message={t('quotations.deleteMessage')}
        confirmLabel={t('quotations.delete')}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleting}
        destructive
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row' },
  card: { marginBottom: spacing.md, gap: spacing.xs },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  itemText: { flex: 1 },
  total: { marginVertical: spacing.md },
  note: { marginBottom: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1 },
});
