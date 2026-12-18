import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  AppBottomSheet,
  AppButton,
  AppCard,
  AppConfirmationDialog,
  AppDivider,
  AppHeader,
  AppModal,
  AppScreen,
  AppSearchBar,
  AppText,
} from '@/components/common';
import {
  MaterialCostItem,
  QuotationCard,
  WindowDesignCard,
} from '@/components/domain';
import {
  AppEmptyState,
  AppErrorState,
  AppLoader,
  AppSkeleton,
} from '@/components/feedback';
import {
  AppCheckbox,
  AppDropdown,
  AppFormField,
  AppRadioButton,
  AppTextInput,
  MeasurementInput,
} from '@/components/forms';
import { icons, WindowIcon } from '@/components/icons';
import { colors } from '@/theme/colors';
import { radius, spacing } from '@/theme/spacing';
import type { TextVariant } from '@/theme/typography';

const TEXT_VARIANTS: TextVariant[] = [
  'screenTitle',
  'sectionHeading',
  'cardTitle',
  'body',
  'bodyStrong',
  'label',
  'button',
  'caption',
  'error',
  'value',
  'price',
];

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="sectionHeading" style={styles.sectionTitle}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** Development-only gallery used to review the design system on device. */
export function ComponentShowcaseScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [width, setWidth] = useState('48.5');
  const [track, setTrack] = useState<'2' | '3' | '4' | null>(null);
  const [net, setNet] = useState(true);
  const [kind, setKind] = useState<'sliding' | 'openable'>('sliding');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState(true);

  return (
    <AppScreen
      scroll
      header={
        <AppHeader title={t('showcase.title')} onBack={navigation.goBack} />
      }
    >
      <Section title={t('showcase.typography')}>
        {TEXT_VARIANTS.map(variant => (
          <AppText
            key={variant}
            variant={variant}
            color={variant === 'error' ? 'danger' : 'text'}
          >
            {variant} · {t('showcase.sampleText')}
          </AppText>
        ))}
      </Section>

      <Section title={t('showcase.buttons')}>
        <View style={styles.stack}>
          <AppButton
            title={t('showcase.primary')}
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('showcase.secondary')}
            variant="secondary"
            leftIcon={icons.AddIcon}
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('showcase.outline')}
            variant="outline"
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('showcase.danger')}
            variant="danger"
            leftIcon={icons.DeleteIcon}
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('showcase.disabled')}
            disabled
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('showcase.loadingState')}
            loading
            onPress={() => undefined}
            fullWidth
          />
          <AppButton
            title={t('common.save')}
            size="sm"
            onPress={() => undefined}
          />
        </View>
      </Section>

      <Section title={t('showcase.inputs')}>
        <AppFormField
          label={t('showcase.name')}
          required
          error={name === '' ? t('validation.required') : undefined}
        >
          <AppTextInput
            value={name}
            onChangeText={setName}
            placeholder={t('showcase.namePlaceholder')}
            hasError={name === ''}
          />
        </AppFormField>
        <MeasurementInput
          label={t('showcase.width')}
          unit={t('common.inches')}
          value={width}
          onChangeValue={text => setWidth(text)}
        />
        <AppDropdown
          label={t('showcase.dropdown')}
          value={track}
          onChange={setTrack}
          options={[
            { value: '2', label: t('showcase.twoTrack') },
            { value: '3', label: t('showcase.threeTrack') },
            { value: '4', label: t('showcase.fourTrack') },
          ]}
        />
        <AppCheckbox
          label={t('showcase.checkbox')}
          checked={net}
          onChange={setNet}
        />
        <AppRadioButton
          label={t('showcase.radioA')}
          selected={kind === 'sliding'}
          onSelect={() => setKind('sliding')}
        />
        <AppRadioButton
          label={t('showcase.radioB')}
          selected={kind === 'openable'}
          onSelect={() => setKind('openable')}
        />
        <View style={styles.gap}>
          <AppSearchBar value={query} onChangeText={setQuery} />
        </View>
      </Section>

      <Section title={t('showcase.cards')}>
        <View style={styles.stack}>
          <WindowDesignCard
            title={t('showcase.sampleDesign')}
            subtitle={t('showcase.sampleDesignSubtitle')}
            illustration={<WindowIcon size={64} color={colors.primary} />}
            selected={selectedDesign}
            onPress={() => setSelectedDesign(v => !v)}
          />
          <QuotationCard
            number="Q-2026-0001"
            customerName={t('showcase.sampleCustomer')}
            date="2026-12-18T10:00:00Z"
            total={123456.5}
            status="draft"
            statusLabel={t('showcase.draft')}
            onPress={() => undefined}
          />
          <AppCard>
            <MaterialCostItem
              name={t('showcase.sampleMaterial')}
              detail="12.50 kg × ₹460.00"
              amount={5750}
            />
            <MaterialCostItem
              name={t('showcase.sampleQuotation')}
              amount={1234567.891}
            />
          </AppCard>
        </View>
      </Section>

      <Section title={t('showcase.feedback')}>
        <AppLoader />
        <View style={styles.stack}>
          <AppSkeleton height={20} width="60%" />
          <AppSkeleton height={72} borderRadius={radius.lg} />
        </View>
        <AppEmptyState
          icon={icons.CustomerIcon}
          title={t('showcase.emptyTitle')}
          message={t('showcase.emptyMessage')}
          actionLabel={t('common.retry')}
          onAction={() => undefined}
        />
        <AppErrorState
          title={t('showcase.errorTitle')}
          onRetry={() => undefined}
        />
        <AppDivider />
        <View style={[styles.stack, styles.gap]}>
          <AppButton
            title={t('showcase.openModal')}
            variant="outline"
            onPress={() => setModal(true)}
            fullWidth
          />
          <AppButton
            title={t('showcase.openSheet')}
            variant="outline"
            onPress={() => setSheet(true)}
            fullWidth
          />
          <AppButton
            title={t('showcase.openConfirm')}
            variant="outline"
            onPress={() => setConfirm(true)}
            fullWidth
          />
        </View>
      </Section>

      <Section title={t('showcase.icons')}>
        <View style={styles.iconGrid}>
          {Object.entries(icons).map(([iconName, Icon]) => (
            <View key={iconName} style={styles.iconCell}>
              <Icon size={24} color={colors.primary} />
            </View>
          ))}
        </View>
      </Section>

      <AppModal
        visible={modal}
        onClose={() => setModal(false)}
        title={t('showcase.modalTitle')}
      >
        <AppText>{t('showcase.modalBody')}</AppText>
      </AppModal>
      <AppBottomSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        title={t('showcase.sheetTitle')}
      >
        <AppText>{t('showcase.modalBody')}</AppText>
      </AppBottomSheet>
      <AppConfirmationDialog
        visible={confirm}
        title={t('showcase.confirmTitle')}
        message={t('showcase.confirmMessage')}
        destructive
        confirmLabel={t('common.delete')}
        onCancel={() => setConfirm(false)}
        onConfirm={() => setConfirm(false)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.xl },
  sectionTitle: { marginBottom: spacing.md },
  stack: { gap: spacing.md },
  gap: { marginTop: spacing.md },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  iconCell: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
