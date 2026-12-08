import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { colors, type } from '../theme';
import { Txt } from './Txt';

export interface FeedbackMessage {
  id: number;
  text: string;
  tone: 'accent' | 'ink';
}

const SHOW_MS = 2200;

/** A brief, subtle line under the Save button. Fades out by itself; never a modal. */
export function Feedback({ message }: { message: FeedbackMessage | null }) {
  const [hiddenId, setHiddenId] = useState<number | null>(null);
  const visible = message && message.id !== hiddenId ? message : null;

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setHiddenId(message.id), SHOW_MS);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <View style={styles.slot} accessibilityLiveRegion="polite">
      {visible && (
        <Animated.View key={visible.id} entering={FadeIn.duration(160)} exiting={FadeOut.duration(400)}>
          <Txt variant="label" color={visible.tone === 'accent' ? colors.accent : colors.ink} style={styles.text}>
            {visible.text}
          </Txt>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { height: type.label.lineHeight, justifyContent: 'center' },
  text: { textAlign: 'center' },
});
