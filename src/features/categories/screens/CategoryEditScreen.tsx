import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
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
import {
  AppCheckbox,
  AppDropdown,
  AppFormField,
  AppTextInput,
} from '@/components/forms';
import { ChevronDownIcon, ChevronUpIcon } from '@/components/icons';
import { FormMessage } from '@/features/auth/components/FormMessage';
import { getSupabase } from '@/services/supabase/client';
import { spacing } from '@/theme/spacing';
import {
  deleteCategory,
  duplicateCategory,
  fetchManagedCategories,
  refreshConfig,
  saveCategory,
  type ManagedCategory,
} from '../manage/manageApi';
import {
  moveItem,
  NAME_MAX,
  validateName,
  withDisplayOrder,
  type NameError,
} from '../manage/manageLogic';

type Props = StaticScreenProps<{ categoryId?: string }>;

/**
 * Edit one category (names, shown/hidden, its designs) or, without a categoryId, add a new one by
 * copying an existing category. Formulas are never edited here.
 */
export function CategoryEditScreen({ route }: Props) {
  const { categoryId } = route.params;
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [all, setAll] = useState<ManagedCategory[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [category, setCategory] = useState<ManagedCategory | null>(null);
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameGu, setNameGu] = useState('');
  const [errors, setErrors] = useState<Record<string, NameError>>({});
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      const list = await fetchManagedCategories(getSupabase());
      setAll(list);
      const found = list.find(c => c.id === categoryId) ?? null;
      if (categoryId && !found) {
        setLoadFailed(true);
        return;
      }
      setCategory(found);
    } catch {
      setLoadFailed(true);
    }
  }, [categoryId]);
  useEffect(() => {
    load();
  }, [load]);

  const errorText = (error: NameError | undefined) =>
    error === 'tooLong'
      ? t('manage.nameTooLong', { max: NAME_MAX })
      : error
      ? t('validation.required')
      : undefined;

  const done = async () => {
    await refreshConfig();
    navigation.goBack();
  };

  const onCopy = async () => {
    const problems: Record<string, NameError> = {};
    const nameProblem = validateName(name);
    if (nameProblem) {
      problems.name = nameProblem;
    }
    if (!sourceId) {
      problems.source = 'required';
    }
    setErrors(problems);
    if (Object.keys(problems).length > 0 || !sourceId) {
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await duplicateCategory(getSupabase(), sourceId, name, nameGu);
      await done();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const onSave = async () => {
    if (!category) {
      return;
    }
    const problems: Record<string, NameError> = {};
    const own = validateName(category.name);
    if (own) {
      problems.name = own;
    }
    category.designs.forEach(d => {
      const problem = validateName(d.name);
      if (problem) {
        problems[d.id] = problem;
      }
    });
    setErrors(problems);
    if (Object.keys(problems).length > 0) {
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      await saveCategory(getSupabase(), category);
      await done();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  const onDelete = async () => {
    if (!category) {
      return;
    }
    setBusy(true);
    try {
      await deleteCategory(getSupabase(), category.id);
      setConfirmDelete(false);
      await done();
    } catch {
      setConfirmDelete(false);
      setFailed(true);
      setBusy(false);
    }
  };

  const patch = (changes: Partial<ManagedCategory>) =>
    setCategory(prev => (prev ? { ...prev, ...changes } : prev));
  const patchDesign = (
    id: string,
    changes: Partial<ManagedCategory['designs'][number]>,
  ) =>
    setCategory(prev =>
      prev
        ? {
            ...prev,
            designs: prev.designs.map(d =>
              d.id === id ? { ...d, ...changes } : d,
            ),
          }
        : prev,
    );
  const moveDesign = (index: number, delta: -1 | 1) =>
    setCategory(prev =>
      prev
        ? {
            ...prev,
            designs: withDisplayOrder(moveItem(prev.designs, index, delta)),
          }
        : prev,
    );

  const header = (
    <AppHeader
      title={categoryId ? t('manage.editTitle') : t('manage.newTitle')}
      onBack={() => navigation.goBack()}
    />
  );
  if (loadFailed) {
    return (
      <AppScreen header={header}>
        <AppErrorState message={t('manage.loadFailed')} onRetry={load} />
      </AppScreen>
    );
  }
  if (!all) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={56} />
      </AppScreen>
    );
  }

  // ------------------------------------------------------------ add: copy an existing category
  if (!categoryId) {
    return (
      <AppScreen
        scroll
        header={header}
        footer={
          <AppButton
            title={t('manage.createCopy')}
            onPress={onCopy}
            loading={busy}
            fullWidth
          />
        }
      >
        {failed ? (
          <FormMessage kind="error">{t('manage.saveFailed')}</FormMessage>
        ) : null}
        <AppText variant="caption" color="textMuted" style={styles.hint}>
          {t('manage.copyHint')}
        </AppText>
        <AppDropdown
          label={t('manage.copyFrom')}
          required
          options={all.map(c => ({ value: c.id, label: c.name }))}
          value={sourceId}
          onChange={setSourceId}
          error={errors.source ? t('validation.required') : undefined}
        />
        <AppFormField
          label={t('manage.name')}
          required
          error={errorText(errors.name)}
        >
          <AppTextInput
            value={name}
            onChangeText={text => {
              setName(text);
              setErrors({});
            }}
            hasError={Boolean(errors.name)}
          />
        </AppFormField>
        <AppFormField label={t('manage.nameGu')}>
          <AppTextInput value={nameGu} onChangeText={setNameGu} />
        </AppFormField>
      </AppScreen>
    );
  }

  // ------------------------------------------------------------ edit
  if (!category) {
    return (
      <AppScreen header={header}>
        <AppSkeleton height={56} />
      </AppScreen>
    );
  }
  return (
    <AppScreen
      scroll
      header={header}
      footer={
        <AppButton
          title={t('common.save')}
          onPress={onSave}
          loading={busy}
          fullWidth
        />
      }
    >
      {failed ? (
        <FormMessage kind="error">{t('manage.saveFailed')}</FormMessage>
      ) : null}
      <AppFormField
        label={t('manage.name')}
        required
        error={errorText(errors.name)}
      >
        <AppTextInput
          value={category.name}
          onChangeText={text => patch({ name: text })}
          hasError={Boolean(errors.name)}
        />
      </AppFormField>
      <AppFormField label={t('manage.nameGu')}>
        <AppTextInput
          value={category.nameGu ?? ''}
          onChangeText={text => patch({ nameGu: text })}
        />
      </AppFormField>
      <AppCheckbox
        label={t('manage.active')}
        checked={category.isActive}
        onChange={isActive => patch({ isActive })}
      />

      <AppText variant="sectionHeading" style={styles.section}>
        {t('categories.designs')}
      </AppText>
      {category.designs.map((design, index) => (
        <AppCard key={design.id} style={styles.card}>
          <View style={styles.designHeader}>
            <AppText variant="caption" color="textMuted" style={styles.flex}>
              {design.key}
            </AppText>
            <AppIconButton
              icon={ChevronUpIcon}
              accessibilityLabel={t('manage.moveUp')}
              onPress={() => moveDesign(index, -1)}
              disabled={index === 0}
            />
            <AppIconButton
              icon={ChevronDownIcon}
              accessibilityLabel={t('manage.moveDown')}
              onPress={() => moveDesign(index, 1)}
              disabled={index === category.designs.length - 1}
            />
          </View>
          <AppFormField
            label={t('manage.name')}
            required
            error={errorText(errors[design.id])}
          >
            <AppTextInput
              value={design.name}
              onChangeText={text => patchDesign(design.id, { name: text })}
              hasError={Boolean(errors[design.id])}
            />
          </AppFormField>
          <AppFormField label={t('manage.nameGu')}>
            <AppTextInput
              value={design.nameGu ?? ''}
              onChangeText={text => patchDesign(design.id, { nameGu: text })}
            />
          </AppFormField>
          <AppCheckbox
            label={t('manage.active')}
            checked={design.isActive}
            onChange={isActive => patchDesign(design.id, { isActive })}
          />
        </AppCard>
      ))}

      <AppButton
        title={t('manage.delete')}
        variant="danger"
        onPress={() => setConfirmDelete(true)}
        fullWidth
        style={styles.delete}
      />
      <AppConfirmationDialog
        visible={confirmDelete}
        title={t('manage.deleteTitle')}
        message={t('manage.deleteMessage')}
        confirmLabel={t('common.delete')}
        destructive
        loading={busy}
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hint: { marginBottom: spacing.md },
  section: { marginTop: spacing.xl, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  designHeader: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  delete: { marginTop: spacing.xl },
});
