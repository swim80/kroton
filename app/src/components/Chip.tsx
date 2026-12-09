import { StyleSheet, View } from 'react-native';

import { colors, radius, space, withAlpha } from '../theme';
import { Txt } from './Txt';

export type ChipTone = 'default' | 'accent' | 'muted';

export function Chip({ label, tone = 'default' }: { label: string; tone?: ChipTone }) {
  return (
    <View style={[styles.chip, tone === 'accent' && styles.accent, tone === 'muted' && styles.muted]}>
      <Txt
        variant="label"
        number
        color={tone === 'accent' ? colors.accent : tone === 'muted' ? colors.muted : colors.ink}
      >
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: space.s2,
    paddingVertical: space.s1 / 2,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.surface2,
  },
  accent: { backgroundColor: withAlpha(colors.accent, 0.14), borderColor: withAlpha(colors.accent, 0.45) },
  muted: { backgroundColor: 'transparent', borderColor: colors.line },
});
