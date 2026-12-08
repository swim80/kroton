import { Pressable, StyleSheet } from 'react-native';

import { colors, radius, size } from '../theme';
import { Txt } from './Txt';

interface Props {
  label: string;
  onPress(): void;
  disabled?: boolean;
}

/** The one accent action on a screen. */
export function PrimaryButton({ label, onPress, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Txt variant="button" color={colors.accentInk} number>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: size.saveHeight,
    borderRadius: radius.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  disabled: { opacity: 0.4 },
});
