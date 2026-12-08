import { Pressable, StyleSheet, View } from 'react-native';

import { tap } from '../lib/haptics';
import { colors, radius, size, space } from '../theme';
import { Txt } from './Txt';

interface Props<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}

/** A row of selectable pills (segmented control). The selected one is chalk-white. */
export function OptionChips<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              onChange(o.value);
            }}
            style={[styles.chip, on && styles.on]}
          >
            <Txt variant="label" color={on ? colors.bg : colors.muted} number>
              {o.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s1 },
  chip: {
    minHeight: size.tapMin,
    paddingHorizontal: space.s3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface1,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: 'center',
  },
  on: { backgroundColor: colors.ink, borderColor: colors.ink },
});
