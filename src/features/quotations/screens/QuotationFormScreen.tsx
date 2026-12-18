import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppButton,
  AppCard,
  AppConfirmationDialog,
  AppHeader,
  AppScreen,
  AppText,
} from '@/components/common';
import { AppFormField, AppRadioButton, AppTextInput } from '@/components/forms';
import { ChevronDownIcon, ChevronRightIcon } from '@/components/icons';
import { canCompleteItems } from '@/core/calculation';
import { buildGroups, type PdfLanguage } from '@/core/quotation';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { getSupabase } from '@/services/supabase/client';
import { useCalculatorStore } from '@/store/calculatorStore';
import { useConfigStore } from '@/store/configStore';
import { useProfileStore } from '@/store/profileStore';
import { useQuotationDraftStore } from '@/store/quotationDraftStore';
import { spacing } from '@/theme/spacing';
import { formatCurrency } from '@/utils/format';
import { saveQuotation } from '../api';
import { assembleQuotation } from '../assemble';
import { saveCustomer } from '@/features/customers/api';

type Outcome = { kind: 'error'; key: ErrorKey };
type ErrorKey =
  | 'quotations.saveFailed'
  | 'quotations.missingItems'
  | 'quotations.notCalculated'
  | 'quotations.unavailable';

/**
 * Last step: who is it for, then "Save for later" or "Finish and get PDF". The customer can be typed
 * right here (it is also saved to the Customers list) or picked from the saved ones.
 */
export function QuotationFormScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const categories = useConfigStore(s => s.categories);
  const itemsByCategory = useCalculatorStore(s => s.itemsByCategory);
  const profile = useProfileStore(s => s.profile);
  const draft = useQuotationDraftStore();

  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [customerMissing, setCustomerMissing] = useState(false);
  const [moreOptions, setMoreOptions] = useState(false);

  const built = useMemo(
    () => buildGroups(categories, itemsByCategory),
    [categories, itemsByCategory],
  );

  const save = async (status: 'draft' | 'completed') => {
    if (busy) {
      return; // a second tap while saving must never send a second request
    }
    const assembled = assembleQuotation(
      categories,
      itemsByCategory,
      draft,
      profile,
    );
    if (!assembled.ok) {
      setOutcome({
        kind: 'error',
        key:
          assembled.reason === 'empty'
            ? 'quotations.missingItems'
            : assembled.reason === 'unavailable' ||
              assembled.reason === 'unknownDesign'
            ? 'quotations.unavailable'
            : 'quotations.notCalculated',
      });
      return;
    }
    if (status === 'completed') {
      const overflow = categories.some(
        c => !canCompleteItems(c.rule, itemsByCategory[c.key] ?? []).ok,
      );
      if (overflow) {
        setOutcome({ kind: 'error', key: 'quotations.notCalculated' });
        return;
      }
      if (!draft.customer.name.trim()) {
        setCustomerMissing(true);
        return;
      }
    }
    setBusy(true);
    setOutcome(null);
    try {
      const client = getSupabase();
      // A customer typed on this screen becomes a saved customer first, so it appears in the
      // Customers list and the quotation is linked to it. Done once: the id is kept for retries.
      let quotation = assembled.quotation;
      if (!draft.customerId && draft.customer.name.trim()) {
        const created = await saveCustomer(client, {
          name: draft.customer.name,
          phone: draft.customer.phone,
          email: draft.customer.email,
          address: draft.customer.address,
          notes: '',
        });
        draft.setCustomer(created.id, draft.customer);
        quotation = { ...quotation, customerId: created.id };
      }
      let result = await saveQuotation(
        client,
        quotation,
        status,
        draft.clientRequestId,
      );
      // A retry of an earlier "draft" request can come back as the saved draft: finish the job.
      if (status === 'completed' && result.status !== 'completed') {
        result = await saveQuotation(
          client,
          { ...quotation, id: result.id },
          'completed',
          draft.clientRequestId,
        );
      }
      const total = built.ok ? built.total : 0;
      const customerName = draft.customer.name.trim();
      // Everything is saved: clear the working items, so the next quotation starts clean.
      useCalculatorStore.getState().reset();
      useQuotationDraftStore.getState().reset();
      navigation.dispatch(
        StackActions.replace('QuotationDone', {
          quotationId: result.id,
          number: result.number,
          total,
          customerName,
          final: status === 'completed',
        }),
      );
    } catch {
      setOutcome({ kind: 'error', key: 'quotations.saveFailed' });
    } finally {
      setBusy(false);
    }
  };

  const languages: Array<{ value: PdfLanguage; label: string }> = [
    { value: 'en', label: t('settings.languageEnglish') },
    { value: 'gu', label: t('settings.languageGujarati') },
  ];
  const itemCount = Object.values(itemsByCategory).reduce(
    (n, list) => n + list.length,
    0,
  );
  const hasSavedCustomer = Boolean(draft.customerId);
  const setTyped = (field: 'name' | 'phone') => (text: string) => {
    draft.setCustomer(null, { ...draft.customer, [field]: text });
    if (field === 'name') {
      setCustomerMissing(false);
    }
  };

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('quotations.review')}
          subtitle={draft.number ?? undefined}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        <View style={styles.footer}>
          <AppButton
            title={t('quotations.saveDraft')}
            variant="outline"
            onPress={() => save('draft')}
            disabled={busy || !built.ok}
            style={styles.footerButton}
          />
          <AppButton
            title={t('quotations.complete')}
            onPress={() => {
              if (!draft.customer.name.trim()) {
                setCustomerMissing(true);
                return;
              }
              setConfirming(true);
            }}
            disabled={busy || !built.ok}
            loading={busy}
            style={styles.footerButton}
          />
        </View>
      }
    >
      {outcome ? (
        <FormMessage kind="error">{t(outcome.key)}</FormMessage>
      ) : null}
      {!profile?.businessName ? (
        <AppText variant="caption" color="warning" style={styles.note}>
          {t('quotations.businessHint')}
        </AppText>
      ) : null}

      <AppCard elevated style={styles.card}>
        <AppText variant="caption" color="textMuted">
          {t('quotations.total')}
        </AppText>
        <AppText variant="price" color="primary">
          {built.ok ? formatCurrency(built.total) : '—'}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {t('quotations.itemsCount', { count: itemCount })}
        </AppText>
        {!built.ok ? (
          <AppText variant="caption" color="danger">
            {built.reason === 'unavailable' || built.reason === 'unknownDesign'
              ? t('quotations.unavailable')
              : built.reason === 'empty'
              ? t('quotations.missingItems')
              : t('quotations.notCalculated')}
          </AppText>
        ) : null}
      </AppCard>

      <AppText variant="sectionHeading" style={styles.heading}>
        {t('quotations.customer')}
      </AppText>
      {hasSavedCustomer ? (
        <AppCard style={styles.card}>
          <AppText variant="cardTitle">{draft.customer.name}</AppText>
          {draft.customer.phone ? (
            <AppText variant="caption" color="textMuted">
              {draft.customer.phone}
            </AppText>
          ) : null}
          <AppButton
            title={t('quotations.changeCustomer')}
            variant="outline"
            onPress={() => navigation.navigate('CustomerPicker')}
            style={styles.line}
          />
        </AppCard>
      ) : (
        <>
          <AppFormField
            label={t('quotations.customerName')}
            required
            error={
              customerMissing ? t('quotations.customerRequired') : undefined
            }
          >
            <AppTextInput
              value={draft.customer.name}
              onChangeText={setTyped('name')}
              autoCapitalize="words"
              placeholder={t('quotations.customerNameExample')}
              hasError={customerMissing}
            />
          </AppFormField>
          <AppFormField label={t('quotations.customerPhone')}>
            <AppTextInput
              value={draft.customer.phone}
              onChangeText={setTyped('phone')}
              keyboardType="phone-pad"
            />
          </AppFormField>
          <AppButton
            title={t('quotations.pickSaved')}
            variant="outline"
            onPress={() => navigation.navigate('CustomerPicker')}
            fullWidth
          />
        </>
      )}

      <AppButton
        title={
          moreOptions
            ? t('quotations.fewerOptions')
            : t('quotations.moreOptions')
        }
        variant="ghost"
        leftIcon={moreOptions ? ChevronDownIcon : ChevronRightIcon}
        onPress={() => setMoreOptions(v => !v)}
        fullWidth
        style={styles.more}
      />
      {moreOptions ? (
        <>
          <AppFormField label={t('quotations.notes')}>
            <AppTextInput
              value={draft.notes}
              onChangeText={draft.setNotes}
              multiline
            />
          </AppFormField>
          <AppFormField label={t('quotations.terms')}>
            <AppTextInput
              value={draft.terms}
              onChangeText={draft.setTerms}
              multiline
            />
          </AppFormField>
          <AppFormField label={t('quotations.pdfLanguage')}>
            <View>
              {languages.map(l => (
                <AppRadioButton
                  key={l.value}
                  label={l.label}
                  selected={draft.pdfLanguage === l.value}
                  onSelect={() => draft.setPdfLanguage(l.value)}
                />
              ))}
            </View>
          </AppFormField>
        </>
      ) : null}

      <AppConfirmationDialog
        visible={confirming}
        title={t('quotations.completeTitle')}
        message={t('quotations.completeMessage')}
        confirmLabel={t('quotations.complete')}
        onConfirm={() => {
          setConfirming(false);
          save('completed');
        }}
        onCancel={() => setConfirming(false)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', gap: spacing.md },
  footerButton: { flex: 1 },
  card: { marginBottom: spacing.md, gap: spacing.xs },
  line: { marginTop: spacing.sm },
  heading: { marginTop: spacing.md, marginBottom: spacing.md },
  note: { marginBottom: spacing.lg },
  more: { marginTop: spacing.md },
});
