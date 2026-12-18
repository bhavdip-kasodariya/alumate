import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  StackActions,
  useNavigation,
  type StaticScreenProps,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { AppButton, AppHeader, AppScreen, AppText } from '@/components/common';
import { MeasurementInput, QuantityStepper } from '@/components/forms';
import { WindowIllustration } from '@/components/illustrations/WindowIllustration';
import { canAddItem } from '@/core/calculation';
import { ConfigState } from '@/features/categories/components/ConfigState';
import { MEASUREMENT_LIMITS } from '@/constants/measurement';
import { useCategory, useLocalizedName } from '@/features/categories/hooks';
import { NO_ITEMS, useCalculatorStore } from '@/store/calculatorStore';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import {
  validateMeasurements,
  type FieldError,
  type MeasurementErrors,
} from '../measurementValidation';

/** `itemId` is set when an item already in the quotation is being edited. */
type Props = StaticScreenProps<{
  categoryKey: string;
  designKey: string;
  itemId?: string;
}>;

interface FormState {
  length: { text: string; value: number | null };
  height: { text: string; value: number | null };
  qty: { text: string; value: number | null };
}

const asField = (n: number) => ({ text: String(n), value: n });
// A new item starts with quantity 1 (the most common case) and empty sizes.
const NEW_ITEM: FormState = {
  length: { text: '', value: null },
  height: { text: '', value: null },
  qty: asField(1),
};

/** Enter the size and quantity of one window or door. Adding it opens "Your quotation". */
export function MeasurementsScreen({ route }: Props) {
  const { categoryKey, designKey, itemId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const category = useCategory(categoryKey);
  const nameOf = useLocalizedName();
  const items = useCalculatorStore(
    s => s.itemsByCategory[categoryKey] ?? NO_ITEMS,
  );
  const addItem = useCalculatorStore(s => s.addItem);
  const updateItem = useCalculatorStore(s => s.updateItem);

  const editing = itemId ? items.find(i => i.id === itemId) : undefined;
  const [form, setForm] = useState<FormState>(() =>
    editing
      ? {
          length: asField(editing.length),
          height: asField(editing.height),
          qty: asField(editing.qty),
        }
      : NEW_ITEM,
  );
  const [errors, setErrors] = useState<MeasurementErrors>({});

  const design = category?.designs.find(d => d.key === designKey);
  // One plain sentence with the allowed range, whatever the mistake was.
  const { sizeMin, sizeMax, qtyMin, qtyMax } = MEASUREMENT_LIMITS;
  const message = (e?: FieldError, isQty = false) =>
    e
      ? isQty
        ? t('calculator.qtyError', { min: qtyMin, max: qtyMax })
        : t('calculator.sizeError', { min: sizeMin, max: sizeMax })
      : undefined;

  // The block of the sheet this design fills has a fixed number of rows (data: rule.blocks[].maxItems).
  const check =
    category && design && !editing
      ? canAddItem(category.rule, items, design.blockIndex)
      : null;
  const full = check ? !check.ok : false;

  const setField =
    (field: keyof FormState) => (text: string, value: number | null) => {
      setForm(prev => ({ ...prev, [field]: { text, value } }));
      setErrors(prev => ({ ...prev, [field]: undefined }));
    };

  const onSubmit = () => {
    if (!category || !design || full) {
      return;
    }
    const found = validateMeasurements({
      length: form.length.value,
      height: form.height.value,
      qty: form.qty.value,
    });
    if (Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }
    const values = {
      length: form.length.value as number,
      height: form.height.value as number,
      qty: form.qty.value as number,
    };
    if (editing) {
      updateItem(categoryKey, editing.id, values);
      navigation.goBack();
      return;
    }
    if (addItem(category, design.key, values).ok) {
      // Replace this screen so "back" from the quotation returns to the design list.
      navigation.dispatch(StackActions.replace('YourQuotation'));
    }
  };

  return (
    <AppScreen
      scroll
      header={
        <AppHeader
          title={design ? nameOf(design) : t('calculator.measurements')}
          subtitle={category ? nameOf(category) : undefined}
          onBack={() => navigation.goBack()}
        />
      }
      footer={
        <AppButton
          title={
            editing
              ? t('calculator.saveChanges')
              : t('calculator.addToQuotation')
          }
          onPress={onSubmit}
          disabled={full}
          fullWidth
        />
      }
    >
      <ConfigState>
        {!category || !design ? null : (
          <>
            <View style={styles.preview}>
              <WindowIllustration spec={design.illustration} width={220} />
            </View>
            <AppText variant="caption" color="textMuted" style={styles.intro}>
              {t('calculator.sizeHint')}
            </AppText>

            <MeasurementInput
              label={t('calculator.length')}
              unit={t('common.inches')}
              value={form.length.text}
              onChangeValue={setField('length')}
              error={message(errors.length)}
              placeholder={t('calculator.widthExample')}
              required
            />
            <MeasurementInput
              label={t('calculator.height')}
              unit={t('common.inches')}
              value={form.height.text}
              onChangeValue={setField('height')}
              error={message(errors.height)}
              placeholder={t('calculator.heightExample')}
              required
            />
            <QuantityStepper
              label={t('calculator.qty')}
              value={form.qty.text}
              onChangeValue={setField('qty')}
              error={message(errors.qty, true)}
              minusLabel={t('calculator.fewer')}
              plusLabel={t('calculator.more')}
            />

            {check && !check.ok ? (
              <View style={styles.limitBox} accessibilityRole="alert">
                <AppText variant="caption" color="danger">
                  {t('validation.blockLimitReached', {
                    limit: check.limit,
                    block: nameOf(design),
                  })}
                </AppText>
              </View>
            ) : null}
          </>
        )}
      </ConfigState>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  preview: { alignItems: 'center', marginBottom: spacing.md },
  intro: { marginBottom: spacing.lg, textAlign: 'center' },
  limitBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
});
