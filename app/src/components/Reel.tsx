import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type ScrollViewInstance,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { tick } from '../lib/haptics';
import { colors, radius, reelInactive, size, type, withAlpha } from '../theme';
import { Txt } from './Txt';

const ROW = size.reelRow;
const VISIBLE = 5;
const PAD = ROW * Math.floor(VISIBLE / 2);
/** Commit the value once scrolling has been still for this long. */
const SETTLE_MS = 90;

interface Props {
  values: readonly number[];
  value: number;
  onChange(value: number): void;
  format(value: number): string;
  label: string;
  accessibilityLabel: string;
}

export function nearestIndex(values: readonly number[], value: number): number {
  let best = 0;
  for (let i = 1; i < values.length; i++) {
    if (Math.abs(values[i] - value) < Math.abs(values[best] - value)) best = i;
  }
  return best;
}

const Row = memo(function Row({
  text,
  distance,
  onPress,
}: {
  text: string;
  distance: number;
  onPress(): void;
}) {
  const active = distance === 0;
  return (
    <Pressable onPress={onPress} style={styles.row} accessible={false}>
      <Txt
        number
        variant={active ? 'reelActive' : 'stat'}
        color={active ? colors.ink : colors.muted}
        style={[active ? null : reelInactive, { opacity: active ? 1 : distance === 1 ? 0.75 : 0.35 }]}
      >
        {text}
      </Txt>
    </Pressable>
  );
});

/** A slot-machine drum: scroll or tap to pick a number. Ticks with a haptic on every row. */
export function Reel({ values, value, onChange, format, label, accessibilityLabel }: Props) {
  const reduceMotion = useReducedMotion();
  const index = nearestIndex(values, value);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const activeRef = useRef(index);
  const [active, setActive] = useState(index);
  const dragging = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Follow value changes from outside (target prefill, editing a set).
  useEffect(() => {
    if (dragging.current || index === activeRef.current) return;
    activeRef.current = index;
    setActive(index);
    scrollRef.current?.scrollTo({ y: index * ROW, animated: !reduceMotion });
  }, [index, reduceMotion]);

  useEffect(
    () => () => {
      if (settleTimer.current) clearTimeout(settleTimer.current);
    },
    [],
  );

  const commit = useCallback(() => {
    const v = values[activeRef.current];
    if (v !== undefined && v !== value) onChange(v);
  }, [values, value, onChange]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.max(0, Math.min(values.length - 1, Math.round(e.nativeEvent.contentOffset.y / ROW)));
    if (i !== activeRef.current) {
      activeRef.current = i;
      setActive(i);
      tick();
    }
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      if (!dragging.current) commit();
    }, SETTLE_MS);
  };

  const select = (i: number) => {
    activeRef.current = i;
    setActive(i);
    tick();
    scrollRef.current?.scrollTo({ y: i * ROW, animated: !reduceMotion });
    onChange(values[i]);
  };

  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    const step = e.nativeEvent.actionName === 'increment' ? 1 : e.nativeEvent.actionName === 'decrement' ? -1 : 0;
    const i = activeRef.current + step;
    if (step !== 0 && i >= 0 && i < values.length) select(i);
  };

  return (
    <View style={styles.box}>
      <Txt variant="small" color={colors.muted} style={styles.label}>
        {label}
      </Txt>
      <View
        style={styles.window}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: format(values[active]) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAccessibilityAction}
      >
        <View pointerEvents="none" style={styles.band} />
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ROW}
          decelerationRate="fast"
          contentOffset={{ x: 0, y: index * ROW }}
          onLayout={() => scrollRef.current?.scrollTo({ y: activeRef.current * ROW, animated: false })}
          contentContainerStyle={styles.content}
          scrollEventThrottle={16}
          onScroll={onScroll}
          onScrollBeginDrag={() => {
            dragging.current = true;
          }}
          onScrollEndDrag={() => {
            dragging.current = false;
          }}
          onMomentumScrollEnd={commit}
        >
          {values.map((v, i) => (
            <Row key={v} text={format(v)} distance={Math.abs(i - active)} onPress={() => select(i)} />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1 },
  label: { textAlign: 'center', height: type.small.lineHeight },
  window: { height: ROW * VISIBLE, overflow: 'hidden' },
  content: { paddingVertical: PAD },
  row: { height: ROW, alignItems: 'center', justifyContent: 'center' },
  band: {
    position: 'absolute',
    left: 4,
    right: 4,
    top: PAD,
    height: ROW,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: withAlpha(colors.accent, 0.7),
    backgroundColor: withAlpha(colors.accent, 0.09),
  },
});
