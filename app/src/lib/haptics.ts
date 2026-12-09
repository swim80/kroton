import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const enabled = Platform.OS === 'ios' || Platform.OS === 'android';

/** A light tick as a reel passes each number. */
export function tick() {
  if (enabled) void Haptics.selectionAsync();
}

/** Saved a set. */
export function saved() {
  if (enabled) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

/** A tap on a button. */
export function tap() {
  if (enabled) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}
