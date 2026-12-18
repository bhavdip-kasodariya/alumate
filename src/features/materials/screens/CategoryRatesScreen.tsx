import React, { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import {
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen, AppText } from '@/components/common';
import { AppFormField, AppTextInput } from '@/components/forms';
import { ConfigState } from '@/features/categories/components/ConfigState';
import { useCategory, useLocalizedName } from '@/features/categories/hooks';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { useConfigStore } from '@/store/configStore';
import { spacing } from '@/theme/spacing';
import { collectRateChanges, type RateDrafts } from '../ratesForm';

type Props = StaticScreenProps<{ categoryKey: string }>;

/** Edit the user's rates for one category. Saved per rate; old quotations are never touched. */
export function CategoryRatesScreen({ route }: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const category = useCategory(route.params.categoryKey);
  const saveRate = useConfigStore(s => s.saveRate);
  const nameOf = useLocalizedName();

  const [drafts, setDrafts] = useState<RateDrafts>({});
  const [invalid, setInvalid] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'saved' | 'failed' | 'unchanged' | null>(
    null,
  );

  const valueText = (cell: string) =>
    drafts[cell] ?? String(category?.rates[cell] ?? '');

  const onSave = async () => {
    if (!category) {
      return;
    }
    const merged: RateDrafts = {};
    for (const p of category.rule.parameters) {
      merged[p.cell] = valueText(p.cell);
    }
    const { changes, invalid: bad } = collectRateChanges(
      category.rates,
      merged,
    );
    setInvalid(bad);
    setResult(null);
    if (bad.length > 0) {
      return;
    }
    if (changes.length === 0) {
      setResult('unchanged');
      return;
    }
    setBusy(true);
    let allOk = true;
    for (const change of changes) {
      // Sequential: stop at the first failure so the screen reports exactly what was saved.
      const ok = await saveRate(category.id, change.cell, change.value);
      if (!ok) {
        allOk = false;
        break;
      }
    }
    setBusy(false);
    if (allOk) {
      setDrafts({});
    }
    setResult(allOk ? 'saved' : 'failed');
  };

  const parameters = useMemo(() => category?.rule.parameters ?? [], [category]);

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={t('rates.editRates')}
          subtitle={category ? nameOf(category) : undefined}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        <AppButton
          title={t('common.save')}
          onPress={onSave}
          loading={busy}
          fullWidth
        />
      }
    >
      <ConfigState>
        <AppText variant="caption" color="textMuted" style={styles.note}>
          {t('rates.note')}
        </AppText>
        {result === 'saved' ? (
          <FormMessage kind="success">{t('rates.saved')}</FormMessage>
        ) : null}
        {result === 'failed' ? (
          <FormMessage kind="error">{t('rates.saveFailed')}</FormMessage>
        ) : null}
        {result === 'unchanged' ? (
          <FormMessage kind="success">{t('rates.unchanged')}</FormMessage>
        ) : null}
        {parameters.map(p => (
          <AppFormField
            key={p.cell}
            label={p.label || p.cell}
            hint={t('rates.rateCell', { cell: p.cell })}
            error={invalid.includes(p.cell) ? t('rates.invalid') : undefined}
          >
            <AppTextInput
              value={valueText(p.cell)}
              onChangeText={text => {
                setDrafts(prev => ({ ...prev, [p.cell]: text }));
                setInvalid(prev => prev.filter(c => c !== p.cell));
                setResult(null);
              }}
              keyboardType="decimal-pad"
              hasError={invalid.includes(p.cell)}
              editable={!busy}
              accessibilityLabel={`${p.label || p.cell} (${p.cell})`}
            />
          </AppFormField>
        ))}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  note: { marginBottom: spacing.lg },
});
