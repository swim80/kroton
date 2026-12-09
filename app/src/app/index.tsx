import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components/PrimaryButton';
import { Txt } from '../components/Txt';
import { CATEGORIES, type CategoryId } from '../data/catalog';
import { t, tn } from '../i18n';
import { tick } from '../lib/haptics';
import { useLook } from '../lib/useLook';
import { localDay } from '../logic/dates';
import { useStore } from '../store/useStore';
import { colors, plateColors, radius, space } from '../theme';

// The K mark + KROTON wordmark lockup, trimmed, 466×120 px, transparent = @3x for the 155×40 pt it is shown at (brand/logo).
const logo = require('../../../brand/logo/kroton-logo-header.png');
const LOGO_HEIGHT = 40;
const LOGO_WIDTH = Math.round((LOGO_HEIGHT * 466) / 120);
const GLOW_HEIGHT = 260;

const PLATE = 104;

function CategoryCard({
  id,
  count,
  trained,
}: {
  id: CategoryId;
  count: number;
  trained: boolean;
}) {
  const plate = plateColors[id];
  const look = useLook();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/category/[id]', params: { id } })}
      style={({ pressed }) => [styles.card, { borderColor: look.cardBorder }, pressed && styles.pressed]}
    >
      <View style={[styles.stripe, { backgroundColor: plate }]} />
      <View style={styles.cardText}>
        <Txt variant="title">{t(`category.${id}`)}</Txt>
        <Txt variant="small" color={trained ? plate : colors.muted}>
          {trained ? t('home.trainedToday') : tn('home.exercises', count)}
        </Txt>
      </View>
      <View style={[styles.plate, { borderColor: plate }]}>
        <View style={styles.plateHole} />
      </View>
    </Pressable>
  );
}

export default function Home() {
  const exercises = useStore((s) => s.exercises);
  const sets = useStore((s) => s.sets);
  const today = localDay();
  const look = useLook();
  const toggleLook = useStore((s) => s.toggleLook);

  const { counts, trained, todaySets } = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    const catOf = new Map<string, CategoryId>();
    for (const e of exercises) {
      counts.set(e.category, (counts.get(e.category) ?? 0) + 1);
      catOf.set(e.id, e.category);
    }
    const todays = sets.filter((s) => s.date === today);
    const trained = new Set<CategoryId>();
    for (const s of todays) {
      const c = catOf.get(s.exerciseId);
      if (c) trained.add(c);
    }
    return { counts, trained, todaySets: todays.length };
  }, [exercises, sets, today]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <LinearGradient colors={look.headerGlow} style={styles.glow} pointerEvents="none" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable
          accessibilityRole="header"
          accessibilityLabel={t('app.name')}
          accessibilityHint={t('home.lookHint', { look: look.id })}
          delayLongPress={600}
          onLongPress={() => {
            tick();
            toggleLook();
          }}
          style={styles.brand}
          testID="home-logo"
        >
          <Image source={logo} style={styles.logo} contentFit="contain" accessibilityIgnoresInvertColors />
          <Txt variant="small" color={colors.muted} style={styles.tagline}>
            {t('app.tagline')}
          </Txt>
          <Txt variant="small" color={colors.muted} style={styles.lookHint}>
            {t('home.lookHint', { look: look.id })}
          </Txt>
        </Pressable>

        <View style={styles.cards}>
          {CATEGORIES.map((id) => (
            <CategoryCard key={id} id={id} count={counts.get(id) ?? 0} trained={trained.has(id)} />
          ))}
        </View>

        {todaySets > 0 && (
          <View style={styles.today}>
            <Txt variant="label" color={colors.muted} style={styles.todayText}>
              {tn('home.todaySets', todaySets)}
            </Txt>
            <PrimaryButton label={t('home.finish')} onPress={() => router.push('/summary')} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.s4, gap: space.s5 },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: GLOW_HEIGHT },
  brand: { gap: space.s1, paddingTop: space.s3 },
  logo: { width: LOGO_WIDTH, height: LOGO_HEIGHT },
  tagline: { letterSpacing: 2, textTransform: 'uppercase' },
  lookHint: { opacity: 0.6 },
  cards: { gap: space.s2 },
  card: {
    minHeight: PLATE,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface1,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  pressed: { transform: [{ scale: 0.98 }] },
  stripe: { width: space.s1, alignSelf: 'stretch' },
  cardText: { flex: 1, paddingHorizontal: space.s4, gap: space.s1 / 2 },
  plate: {
    width: PLATE,
    height: PLATE,
    borderRadius: PLATE / 2,
    borderWidth: PLATE * 0.15,
    marginRight: -PLATE * 0.3,
    opacity: 0.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plateHole: {
    width: PLATE * 0.22,
    height: PLATE * 0.22,
    borderRadius: PLATE * 0.11,
    backgroundColor: colors.bg,
  },
  today: { gap: space.s2 },
  todayText: { textAlign: 'center' },
});
