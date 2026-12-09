import { Text, type TextProps } from 'react-native';

import { colors, type as typeStyles } from '../theme';

type Variant = keyof typeof typeStyles;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  /** Numbers never wrap. */
  number?: boolean;
}

export function Txt({ variant = 'body', color = colors.ink, number, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      numberOfLines={number ? 1 : rest.numberOfLines}
      style={[typeStyles[variant], { color }, style]}
    />
  );
}
