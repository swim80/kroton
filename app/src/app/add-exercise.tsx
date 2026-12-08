import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OptionChips } from '../components/OptionChips';
import { PrimaryButton } from '../components/PrimaryButton';
import { Txt } from '../components/Txt';
import { CATEGORIES, EQUIPMENT, type CategoryId } from '../data/catalog';
import { t } from '../i18n';
import { saved } from '../lib/haptics';
import type { Equipment } from '../progression';
import { useStore } from '../store/useStore';
import { colors, radius, size, space, type } from '../theme';

const MAX_NAME = 40;

export default function AddExercise() {
  const { category: param } = useLocalSearchParams<{ category: string }>();
  const category: CategoryId = CATEGORIES.includes(param as CategoryId) ? (param as CategoryId) : 'chest';
  const addExercise = useStore((s) => s.addExercise);
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [equipment, setEquipment] = useState<Equipment>('barbell');
  const valid = name.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    const e = addExercise(category, name, equipment);
    saved();
    router.dismiss();
    router.push({ pathname: '/exercise/[id]', params: { id: e.id } });
  };

  return (
    <View style={[styles.sheet, { paddingBottom: insets.bottom + space.s4 }]}>
      <Txt variant="heading">{t('add.title')}</Txt>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('add.placeholder')}
        placeholderTextColor={colors.muted}
        maxLength={MAX_NAME}
        autoFocus
        autoCapitalize="sentences"
        returnKeyType="done"
        onSubmitEditing={submit}
        style={styles.input}
        selectionColor={colors.accent}
      />
      <Txt variant="small" color={colors.muted}>
        {t('add.equipment')}
      </Txt>
      <OptionChips<Equipment>
        value={equipment}
        onChange={setEquipment}
        options={EQUIPMENT.map((e) => ({ value: e, label: t(`equipment.${e}`) }))}
      />
      <View style={styles.actions}>
        <PrimaryButton label={t('add.submit')} onPress={submit} disabled={!valid} />
        <Pressable accessibilityRole="button" onPress={() => router.dismiss()} style={styles.cancel}>
          <Txt variant="label" color={colors.muted}>
            {t('add.cancel')}
          </Txt>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { padding: space.s4, paddingTop: space.s5, gap: space.s3, backgroundColor: colors.surface1 },
  input: {
    ...type.body,
    color: colors.ink,
    minHeight: size.tapMin + space.s2,
    paddingHorizontal: space.s3,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bg,
  },
  actions: { gap: space.s1, marginTop: space.s2 },
  cancel: { minHeight: size.tapMin, alignItems: 'center', justifyContent: 'center' },
});
