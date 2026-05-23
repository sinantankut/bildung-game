import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../theme/gildedAge';

interface Props {
  date: string;
  gameSpeed: number;
  paused: boolean;
  connected: boolean;
  onPause: () => void;
  onResume: () => void;
  onSetSpeed: (speed: number) => void;
}

const SPEEDS = [1, 2, 4, 8];

export default function GameClock({ date, gameSpeed, paused, connected, onPause, onResume, onSetSpeed }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.leftGroup}>
        <View style={[styles.dot, { backgroundColor: connected ? colors.positive : colors.negative }]} />
        <Text style={styles.date}>{date}</Text>
      </View>

      <View style={styles.speedGroup}>
        {SPEEDS.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.speedBtn, gameSpeed === s && !paused && styles.speedBtnActive]}
            onPress={() => { onSetSpeed(s); if (paused) onResume(); }}
          >
            <Text style={[styles.speedText, gameSpeed === s && !paused && styles.speedTextActive]}>
              {s}x
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.pauseBtn, paused && styles.pauseBtnActive]}
        onPress={paused ? onResume : onPause}
      >
        <Text style={styles.pauseText}>{paused ? '▶' : '⏸'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  date: {
    ...typography.label,
    fontSize: 13,
    color: colors.text,
    letterSpacing: 1,
  },
  speedGroup: {
    flexDirection: 'row',
    gap: 3,
  },
  speedBtn: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  speedBtnActive: {
    borderColor: colors.gold,
    backgroundColor: colors.surfaceLight,
  },
  speedText: {
    fontFamily: 'Georgia, serif',
    fontSize: 11,
    color: colors.textMuted,
  },
  speedTextActive: {
    color: colors.gold,
  },
  pauseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: colors.border,
  },
  pauseBtnActive: {
    borderColor: colors.gold,
  },
  pauseText: {
    color: colors.gold,
    fontSize: 14,
  },
});
