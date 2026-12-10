import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet } from 'react-native';

import { useLook } from '../lib/useLook';
import { colors, radius, size } from '../theme';
import { Txt } from './Txt';

interface Props {
  label: string;
  onPress(): void;
  disabled?: boolean;
}

/** The one accent action on a screen. Look B fills it with the logo's teal → blue. */
export function PrimaryButton({ label, onPress, disabled }: Props) {
  const { action } = useLook();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: action[0] },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {action.length > 1 && (
        <LinearGradient
          colors={action as unknown as [string, string, ...string[]]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      )}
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
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  disabled: { opacity: 0.4 },
});
