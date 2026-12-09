import { StyleSheet, View } from 'react-native';

import { useLook } from '../lib/useLook';
import { colors, radius, space } from '../theme';
import { Txt } from './Txt';

export type ChipTone = 'default' | 'accent' | 'muted';

export function Chip({ label, tone = 'default' }: { label: string; tone?: ChipTone }) {
  const { earned } = useLook();
  return (
    <View
      style={[
        styles.chip,
        tone === 'accent' && { backgroundColor: earned.fill, borderColor: earned.border },
        tone === 'muted' && styles.muted,
      ]}
    >
      <Txt
        variant="label"
        number
        color={tone === 'accent' ? earned.text : tone === 'muted' ? colors.muted : colors.ink}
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
  muted: { backgroundColor: 'transparent', borderColor: colors.line },
});
